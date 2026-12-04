import { createServerFn } from "@tanstack/react-start";
import { asRecord, normalizeFit, normalizeProfile, normalizeStatus, str, strList } from "@/lib/job-search/shape";
import type { Fit, Profile } from "@/lib/job-search/types";

const RULES = `You are the drafting and evaluation engine for a personal job-search desk.
Hard rules:
- Never invent employers, titles, dates, degrees, tools, metrics, or languages that are not in the profile.
- A keyword the profile does not support is a gap. Never stuff it into a CV or letter.
- If the posting requires a language that is not declared at all, languageGate is "reject".
- If it only asks for a higher level than declared, languageGate is "flag", not reject.
- Cover letters are forward-looking and grounded in real evidence.
- CV lines stay in the past and specific.
- Do not invent company funding, headcount, or mission. If you are unsure, say so.
- Compensation notes may quote numbers that appear in the posting or the profile. Do not present a guessed market rate as fact.
- Return JSON only. No markdown fences.`;

type GrokResult = { ok: true; text: string } | { ok: false; error: string };

function clip(value: string, max: number): string {
  return value.length > max ? value.slice(0, max) : value;
}

async function callChat(system: string, user: string, maxTokens: number): Promise<GrokResult> {
  const apiKey = process.env.XAI_API_KEY;
  if (!apiKey) return { ok: false, error: "AI is not available in this environment." };
  const res = await fetch("https://api.x.ai/v1/chat/completions", {
    method: "POST",
    signal: AbortSignal.timeout(70000),
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: "grok-4.5",
      temperature: 0.2,
      max_tokens: maxTokens,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
    }),
  });
  if (!res.ok) return { ok: false, error: `The model returned ${res.status}. Try again once.` };
  const body = (await res.json()) as {
    choices?: { message?: { content?: string } }[];
  };
  const text = body.choices?.[0]?.message?.content ?? "";
  if (!text.trim()) return { ok: false, error: "The model returned an empty response." };
  return { ok: true, text };
}

function textFromUnknown(body: unknown): string {
  const rec = asRecord(body);
  if (typeof rec.output_text === "string") return rec.output_text;
  const choices = rec.choices;
  if (Array.isArray(choices)) {
    const content = asRecord(asRecord(choices[0]).message).content;
    if (typeof content === "string") return content;
  }
  if (!Array.isArray(rec.output)) return "";
  const chunks: string[] = [];
  for (const item of rec.output) {
    const row = asRecord(item);
    if (!Array.isArray(row.content)) continue;
    for (const part of row.content) {
      const text = asRecord(part).text;
      if (typeof text === "string") chunks.push(text);
    }
  }
  return chunks.join("\n");
}

async function callSearch(prompt: string, maxTokens: number): Promise<GrokResult> {
  const apiKey = process.env.XAI_API_KEY;
  if (!apiKey) return { ok: false, error: "AI is not available in this environment." };
  const res = await fetch("https://api.x.ai/v1/responses", {
    method: "POST",
    signal: AbortSignal.timeout(90000),
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: "grok-4.5",
      max_output_tokens: maxTokens,
      tools: [{ type: "web_search" }],
      input: [
        {
          role: "user",
          content: prompt,
        },
      ],
    }),
  });
  if (!res.ok) return { ok: false, error: `Search returned ${res.status}.` };
  const text = textFromUnknown(await res.json());
  if (!text.trim()) return { ok: false, error: "Search returned no text." };
  return { ok: true, text };
}

function parseJson(text: string): unknown {
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  const raw = fenced ? fenced[1] : text;
  const start = raw.indexOf("{");
  const end = raw.lastIndexOf("}");
  if (start < 0 || end <= start) throw new Error("The model did not return JSON.");
  return JSON.parse(raw.slice(start, end + 1));
}

async function jsonCall(system: string, user: string, maxTokens: number): Promise<
  { ok: true; data: unknown } | { ok: false; error: string }
> {
  const first = await callChat(system, user, maxTokens);
  if (!first.ok) return first;
  try {
    return { ok: true, data: parseJson(first.text) };
  } catch {
    const second = await callChat(
      system,
      `${user}\n\nYour previous reply was not valid JSON. Return one JSON object only.`,
      maxTokens,
    );
    if (!second.ok) return second;
    try {
      return { ok: true, data: parseJson(second.text) };
    } catch {
      return { ok: false, error: "The model did not return usable JSON." };
    }
  }
}

function requireString(value: unknown, label: string, min: number, max: number): string {
  if (typeof value !== "string" || value.trim().length < min) {
    throw new Error(`${label} is too short.`);
  }
  return clip(value.trim(), max);
}

export const structureProfile = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    const raw = asRecord(input);
    return {
      notes: requireString(raw.notes, "Notes", 40, 20000),
      existing: clip(str(raw.existing), 8000),
    };
  })
  .handler(async ({ data }) => {
    const result = await jsonCall(
      `${RULES}
Turn the notes into a profile JSON object with keys:
fullName, headline, email, phone, location, links[{label,url}], summary,
targetRoles[], workModes[] (remote|hybrid|onsite), locations[], salaryNote,
languages[{name,level}] where level is native|fluent|professional|conversational|basic,
skills[{name,evidence}], experience[{company,title,location,start,end,bullets[]}],
education[{school,credential,year,notes}], dealBreakers[].
Omit anything the notes do not support. Do not polish metrics upward.`,
      `Notes:\n${data.notes}\n\nExisting profile, if any:\n${data.existing || "(none)"}`,
      2200,
    );
    if (!result.ok) return result;
    const profile = normalizeProfile(result.data);
    return { ok: true as const, profile };
  });

export const evaluatePosting = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    const raw = asRecord(input);
    return {
      profile: requireString(raw.profile, "Profile", 20, 16000),
      posting: requireString(raw.posting, "Posting", 40, 14000),
      known: clip(str(raw.known), 1500),
    };
  })
  .handler(async ({ data }): Promise<{ ok: true; fit: Fit; meta: Record<string, string> } | { ok: false; error: string }> => {
    const result = await jsonCall(
      `${RULES}
Score the posting against the profile. Return JSON:
{
  "title": "", "company": "", "location": "", "workMode": "", "salary": "",
  "fit": {
    "score": 0,
    "languageGate": "pass"|"flag"|"reject",
    "languageNote": "",
    "summary": "",
    "strengths": [],
    "gaps": [{"keyword":"","supported":false,"note":""}],
    "dimensions": [
      {"key":"skills","score":0,"note":""},
      {"key":"experience","score":0,"note":""},
      {"key":"culture","score":0,"note":""},
      {"key":"location","score":0,"note":""},
      {"key":"career","score":0,"note":""},
      {"key":"compensation","score":0,"note":""}
    ]
  }
}
score is 0-100. Language reject caps the practical verdict regardless of craft fit.`,
      `Profile:\n${data.profile}\n\nKnown fields:\n${data.known || "(parse them from the posting)"}\n\nPosting:\n${data.posting}`,
      1400,
    );
    if (!result.ok) return result;
    const raw = asRecord(result.data);
    const fit = normalizeFit(raw.fit ?? raw);
    const meta = {
      title: str(raw.title),
      company: str(raw.company),
      location: str(raw.location),
      workMode: str(raw.workMode),
      salary: str(raw.salary),
    };
    return { ok: true, fit, meta };
  });

export const rankJobs = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    const raw = asRecord(input);
    const jobs = Array.isArray(raw.jobs) ? raw.jobs.slice(0, 6) : [];
    return {
      profile: requireString(raw.profile, "Profile", 20, 12000),
      jobs: jobs.map((job) => {
        const row = asRecord(job);
        return {
          id: requireString(row.id, "Job id", 1, 80),
          title: clip(str(row.title), 160),
          company: clip(str(row.company), 160),
          location: clip(str(row.location), 160),
          description: clip(str(row.description), 2500),
        };
      }),
    };
  })
  .handler(async ({ data }) => {
    const result = await jsonCall(
      `${RULES}
Score every job. Return {"results":[{"id":"","fit":{same fit object as a single evaluation}}]}.
Use only the ids you were given.`,
      `Profile:\n${data.profile}\n\nJobs:\n${JSON.stringify(data.jobs)}`,
      2200,
    );
    if (!result.ok) return result;
    const results = Array.isArray(asRecord(result.data).results)
      ? (asRecord(result.data).results as unknown[])
      : [];
    const fits = results
      .map((item) => {
        const row = asRecord(item);
        return { id: str(row.id), fit: normalizeFit(row.fit) };
      })
      .filter((item) => item.id);
    return { ok: true as const, fits };
  });

export const draftApplication = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    const raw = asRecord(input);
    return {
      profile: requireString(raw.profile, "Profile", 20, 16000),
      posting: requireString(raw.posting, "Posting", 40, 12000),
      fit: clip(str(raw.fit), 4000),
      templateNotes: clip(str(raw.templateNotes), 800),
      candidate: clip(str(raw.candidate), 200),
    };
  })
  .handler(async ({ data }) => {
    const result = await jsonCall(
      `${RULES}
Run a drafter and then a reviewer inside one reply.
1. Draft a tailored CV and a one-page cover letter using only profile facts.
2. Critique the draft: unsupported claims, generic lines, missing signature, keyword stuffing.
3. Revise. The objects you return are the revised versions.
CV experience must be a subset of the profile. You may rewrite a bullet, not add a new fact.
If the CV would run long, cut the line with the worst mix of (relevance to this posting, uniqueness, whether the letter depends on it). Do not cut the oldest line by default.
Hold the CV near 450–650 words and the letter near 220–360 words.
Return JSON:
{
  "cv": {
    "headline": "",
    "summary": "",
    "experience": [{"company":"","title":"","dates":"","bullets":[]}],
    "education": [],
    "skills": []
  },
  "coverLetter": "",
  "reviewer": {"companyNotes":[],"critiques":[],"changes":[]}
}
coverLetter includes a greeting and signs off with the candidate's name.`,
      `Candidate name: ${data.candidate}
Template notes: ${data.templateNotes || "ATS single column. Literal contact line."}
Fit already computed:
${data.fit}

Profile:
${data.profile}

Posting:
${data.posting}`,
      3200,
    );
    if (!result.ok) return result;
    const raw = asRecord(result.data);
    const cvRaw = asRecord(raw.cv);
    const experience = Array.isArray(cvRaw.experience)
      ? cvRaw.experience
          .map(asRecord)
          .map((role) => ({
            company: str(role.company),
            title: str(role.title),
            dates: str(role.dates),
            bullets: strList(role.bullets, 6),
          }))
          .filter((role) => role.company || role.title)
          .slice(0, 8)
      : [];
    const reviewerRaw = asRecord(raw.reviewer);
    return {
      ok: true as const,
      cv: {
        headline: str(cvRaw.headline),
        summary: str(cvRaw.summary),
        experience,
        education: strList(cvRaw.education, 6),
        skills: strList(cvRaw.skills, 24),
      },
      coverLetter: str(raw.coverLetter),
      reviewer: {
        companyNotes: strList(reviewerRaw.companyNotes, 6),
        critiques: strList(reviewerRaw.critiques, 8),
        changes: strList(reviewerRaw.changes, 8),
      },
    };
  });

export const scrapeMarket = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    const raw = asRecord(input);
    return {
      profile: requireString(raw.profile, "Profile", 20, 8000),
      query: clip(str(raw.query), 400),
      portals: strList(raw.portals, 8).join(", "),
    };
  })
  .handler(async ({ data }) => {
    const prompt = `${RULES}
Find up to 6 currently open job postings that match this profile.
Prefer these sources: ${data.portals || "public career pages"}.
Extra query from the user: ${data.query || "(none)"}.
Return one JSON object and nothing else:
{"jobs":[{"title":"","company":"","location":"","workMode":"","url":"","source":"","salary":"","posted":"","description":""}]}
Rules for jobs:
- Every url must be a real http(s) link you found. If you cannot verify the posting, omit it.
- description is a short extract of the real posting, not a invented requirements list.
- Never invent a company or a link.
- If you find nothing verifiable, return {"jobs":[]}.
Profile:
${data.profile}`;
    let result = await callSearch(prompt, 2500);
    if (!result.ok) {
      result = await callChat(
        RULES,
        `${prompt}\nYou have no live web access in this fallback. Return {"jobs":[]} rather than invent listings.`,
        400,
      );
    }
    if (!result.ok) return result;
    try {
      const parsed = asRecord(parseJson(result.text));
      const jobs = Array.isArray(parsed.jobs) ? parsed.jobs : [];
      const clean = jobs
        .map(asRecord)
        .map((job) => ({
          title: str(job.title),
          company: str(job.company),
          location: str(job.location),
          workMode: str(job.workMode),
          url: str(job.url),
          source: str(job.source) || "Web",
          salary: str(job.salary),
          posted: str(job.posted),
          description: str(job.description),
        }))
        .filter((job) => job.title && job.company && /^https?:\/\//i.test(job.url))
        .slice(0, 6);
      return { ok: true as const, jobs: clean };
    } catch {
      return { ok: false as const, error: "Could not read search results. Paste a posting into Apply instead." };
    }
  });

export const buildInterview = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    const raw = asRecord(input);
    return {
      profile: requireString(raw.profile, "Profile", 20, 12000),
      posting: requireString(raw.posting, "Posting", 20, 8000),
      stage: clip(str(raw.stage), 80) || "Hiring manager",
      company: clip(str(raw.company), 160),
      title: clip(str(raw.title), 160),
    };
  })
  .handler(async ({ data }) => {
    const result = await jsonCall(
      `${RULES}
Build a stage-specific interview pack. Return JSON:
{
  "brief": "",
  "questions": [{"q":"","why":"","story":""}],
  "company": [],
  "opener": ""
}
stories must point at real profile evidence. company notes must not invent facts.
opener is the interviewer's first question.`,
      `Stage: ${data.stage}
Role: ${data.title} at ${data.company}
Profile:\n${data.profile}\n\nPosting:\n${data.posting}`,
      1600,
    );
    if (!result.ok) return result;
    const raw = asRecord(result.data);
    const questions = Array.isArray(raw.questions)
      ? raw.questions
          .map(asRecord)
          .map((item) => ({ q: str(item.q), why: str(item.why), story: str(item.story) }))
          .filter((item) => item.q)
          .slice(0, 6)
      : [];
    return {
      ok: true as const,
      brief: str(raw.brief),
      questions,
      company: strList(raw.company, 6),
      opener: str(raw.opener) || questions[0]?.q || "Tell me about a recent project you owned.",
    };
  });

export const mockTurn = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    const raw = asRecord(input);
    const history = Array.isArray(raw.history) ? raw.history.slice(-8) : [];
    return {
      profile: requireString(raw.profile, "Profile", 20, 8000),
      stage: clip(str(raw.stage), 80),
      role: clip(str(raw.role), 200),
      answer: requireString(raw.answer, "Answer", 2, 4000),
      history: history.map((item) => {
        const row = asRecord(item);
        return { role: str(row.role), text: clip(str(row.text), 1200) };
      }),
    };
  })
  .handler(async ({ data }) => {
    const result = await jsonCall(
      `${RULES}
You are the interviewer for this stage. Ask one follow-up. If the candidate states a fact that is not in the profile, ask them to ground it. Do not coach them inside the interviewer voice.
Return {"reply":"","coach":""}. coach is a short aside for the candidate, or empty.`,
      `Role: ${data.role}
Stage: ${data.stage}
Profile:\n${data.profile}
Transcript:\n${data.history.map((item) => `${item.role}: ${item.text}`).join("\n")}
Candidate just said:\n${data.answer}`,
      700,
    );
    if (!result.ok) return result;
    const raw = asRecord(result.data);
    return { ok: true as const, reply: str(raw.reply), coach: str(raw.coach) };
  });

export const draftFollowUp = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    const raw = asRecord(input);
    return {
      profileName: clip(str(raw.profileName), 120),
      company: clip(str(raw.company), 160),
      title: clip(str(raw.title), 160),
      status: clip(str(raw.status), 40),
      note: clip(str(raw.note), 2000),
    };
  })
  .handler(async ({ data }) => {
    const result = await jsonCall(
      `${RULES}
Write a short follow-up email. No guilt, no invented rapport, no claims that are not in the note.
Return {"subject":"","body":""}.`,
      JSON.stringify(data),
      700,
    );
    if (!result.ok) return result;
    const raw = asRecord(result.data);
    return { ok: true as const, subject: str(raw.subject), body: str(raw.body) };
  });

export const planUpskill = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    const raw = asRecord(input);
    return {
      profile: requireString(raw.profile, "Profile", 20, 10000),
      gaps: clip(str(raw.gaps), 4000),
    };
  })
  .handler(async ({ data }) => {
    const result = await jsonCall(
      `${RULES}
Build a short learning plan for gaps that showed up in real postings.
Do not tell the user to add a skill to the CV before they have evidence.
Return {"gaps":[{"skill":"","why":"","plan":""}],"weeks":[{"week":"","focus":"","actions":[]}]}
Two weeks is enough.`,
      `Profile:\n${data.profile}\n\nGaps from scored postings:\n${data.gaps}`,
      1200,
    );
    if (!result.ok) return result;
    const raw = asRecord(result.data);
    const gaps = Array.isArray(raw.gaps)
      ? raw.gaps
          .map(asRecord)
          .map((item) => ({ skill: str(item.skill), why: str(item.why), plan: str(item.plan) }))
          .filter((item) => item.skill)
          .slice(0, 6)
      : [];
    const weeks = Array.isArray(raw.weeks)
      ? raw.weeks
          .map(asRecord)
          .map((item) => ({
            week: str(item.week),
            focus: str(item.focus),
            actions: strList(item.actions, 6),
          }))
          .filter((item) => item.focus)
          .slice(0, 4)
      : [];
    return { ok: true as const, gaps, weeks };
  });

export const expandCompetencies = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    const raw = asRecord(input);
    return { text: requireString(raw.text, "Source text", 40, 12000) };
  })
  .handler(async ({ data }) => {
    const result = await jsonCall(
      `${RULES}
Extract competencies that the source text actually supports.
Return {"items":[{"name":"","evidence":""}]}.
evidence must be a short quote or paraphrase that is in the text. If the text does not support a skill, omit it.`,
      data.text,
      900,
    );
    if (!result.ok) return result;
    const items = Array.isArray(asRecord(result.data).items)
      ? (asRecord(result.data).items as unknown[])
      : [];
    return {
      ok: true as const,
      items: items
        .map(asRecord)
        .map((item) => ({ name: str(item.name), evidence: str(item.evidence) }))
        .filter((item) => item.name && item.evidence)
        .slice(0, 12),
    };
  });

export const proposeFromMail = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    const raw = asRecord(input);
    return {
      mail: requireString(raw.mail, "Mail", 20, 8000),
      pipeline: clip(str(raw.pipeline), 6000),
    };
  })
  .handler(async ({ data }) => {
    const result = await jsonCall(
      `${RULES}
Propose application status updates from the pasted mail. Only when a company in the pipeline is actually mentioned.
status is one of: sent, interviewing, offer, rejected, withdrawn, no-response.
Return {"proposals":[{"applicationId":"","status":"","reason":""}]}.
If nothing matches, return an empty proposals array.`,
      `Pipeline:\n${data.pipeline}\n\nMail:\n${data.mail}`,
      800,
    );
    if (!result.ok) return result;
    const proposals = Array.isArray(asRecord(result.data).proposals)
      ? (asRecord(result.data).proposals as unknown[])
      : [];
    return {
      ok: true as const,
      proposals: proposals
        .map(asRecord)
        .map((item) => ({
          applicationId: str(item.applicationId),
          status: normalizeStatus(item.status),
          reason: str(item.reason),
        }))
        .filter((item) => item.applicationId && item.status && item.reason)
        .slice(0, 8),
    };
  });

export function compactProfile(profile: Profile): string {
  return JSON.stringify({
    fullName: profile.fullName,
    headline: profile.headline,
    email: profile.email,
    phone: profile.phone,
    location: profile.location,
    links: profile.links,
    summary: profile.summary,
    targetRoles: profile.targetRoles,
    workModes: profile.workModes,
    locations: profile.locations,
    salaryNote: profile.salaryNote,
    languages: profile.languages,
    skills: profile.skills,
    experience: profile.experience.map((role) => ({
      ...role,
      bullets: role.bullets.map((bullet) => bullet.trim()).filter(Boolean),
    })),
    education: profile.education,
    dealBreakers: profile.dealBreakers,
  });
}

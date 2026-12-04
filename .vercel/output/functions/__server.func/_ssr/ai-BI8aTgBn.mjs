import { n as TSS_SERVER_FUNCTION, t as createServerFn } from "./ssr.mjs";
import { a as normalizeProfile, c as strList, i as normalizeFit, o as normalizeStatus, s as str, t as asRecord } from "./shape-ppGILUOS.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/ai-BI8aTgBn.js
var createServerRpc = (serverFnMeta, splitImportFn) => {
	const url = "/_serverFn/" + serverFnMeta.id;
	return Object.assign(splitImportFn, {
		url,
		serverFnMeta,
		[TSS_SERVER_FUNCTION]: true
	});
};
var RULES = `You are the drafting and evaluation engine for a personal job-search desk.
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
function clip(value, max) {
	return value.length > max ? value.slice(0, max) : value;
}
async function callChat(system, user, maxTokens) {
	const apiKey = process.env.XAI_API_KEY;
	if (!apiKey) return {
		ok: false,
		error: "AI is not available in this environment."
	};
	const res = await fetch("https://api.x.ai/v1/chat/completions", {
		method: "POST",
		signal: AbortSignal.timeout(7e4),
		headers: {
			"Content-Type": "application/json",
			Authorization: `Bearer ${apiKey}`
		},
		body: JSON.stringify({
			model: "grok-4.5",
			temperature: .2,
			max_tokens: maxTokens,
			response_format: { type: "json_object" },
			messages: [{
				role: "system",
				content: system
			}, {
				role: "user",
				content: user
			}]
		})
	});
	if (!res.ok) return {
		ok: false,
		error: `The model returned ${res.status}. Try again once.`
	};
	const text = (await res.json()).choices?.[0]?.message?.content ?? "";
	if (!text.trim()) return {
		ok: false,
		error: "The model returned an empty response."
	};
	return {
		ok: true,
		text
	};
}
function textFromUnknown(body) {
	const rec = asRecord(body);
	if (typeof rec.output_text === "string") return rec.output_text;
	const choices = rec.choices;
	if (Array.isArray(choices)) {
		const content = asRecord(asRecord(choices[0]).message).content;
		if (typeof content === "string") return content;
	}
	if (!Array.isArray(rec.output)) return "";
	const chunks = [];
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
async function callSearch(prompt, maxTokens) {
	const apiKey = process.env.XAI_API_KEY;
	if (!apiKey) return {
		ok: false,
		error: "AI is not available in this environment."
	};
	const res = await fetch("https://api.x.ai/v1/responses", {
		method: "POST",
		signal: AbortSignal.timeout(9e4),
		headers: {
			"Content-Type": "application/json",
			Authorization: `Bearer ${apiKey}`
		},
		body: JSON.stringify({
			model: "grok-4.5",
			max_output_tokens: maxTokens,
			tools: [{ type: "web_search" }],
			input: [{
				role: "user",
				content: prompt
			}]
		})
	});
	if (!res.ok) return {
		ok: false,
		error: `Search returned ${res.status}.`
	};
	const text = textFromUnknown(await res.json());
	if (!text.trim()) return {
		ok: false,
		error: "Search returned no text."
	};
	return {
		ok: true,
		text
	};
}
function parseJson(text) {
	const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/);
	const raw = fenced ? fenced[1] : text;
	const start = raw.indexOf("{");
	const end = raw.lastIndexOf("}");
	if (start < 0 || end <= start) throw new Error("The model did not return JSON.");
	return JSON.parse(raw.slice(start, end + 1));
}
async function jsonCall(system, user, maxTokens) {
	const first = await callChat(system, user, maxTokens);
	if (!first.ok) return first;
	try {
		return {
			ok: true,
			data: parseJson(first.text)
		};
	} catch {
		const second = await callChat(system, `${user}\n\nYour previous reply was not valid JSON. Return one JSON object only.`, maxTokens);
		if (!second.ok) return second;
		try {
			return {
				ok: true,
				data: parseJson(second.text)
			};
		} catch {
			return {
				ok: false,
				error: "The model did not return usable JSON."
			};
		}
	}
}
function requireString(value, label, min, max) {
	if (typeof value !== "string" || value.trim().length < min) throw new Error(`${label} is too short.`);
	return clip(value.trim(), max);
}
var structureProfile_createServerFn_handler = createServerRpc({
	id: "4c6fa0d3e6dd18e066f52ae86e4ad257c204eed6ce21640da45e332d538ebc3d",
	name: "structureProfile",
	filename: "src/lib/job-search/ai.ts"
}, (opts) => structureProfile.__executeServer(opts));
var structureProfile = createServerFn({ method: "POST" }).validator((input) => {
	const raw = asRecord(input);
	return {
		notes: requireString(raw.notes, "Notes", 40, 2e4),
		existing: clip(str(raw.existing), 8e3)
	};
}).handler(structureProfile_createServerFn_handler, async ({ data }) => {
	const result = await jsonCall(`${RULES}
Turn the notes into a profile JSON object with keys:
fullName, headline, email, phone, location, links[{label,url}], summary,
targetRoles[], workModes[] (remote|hybrid|onsite), locations[], salaryNote,
languages[{name,level}] where level is native|fluent|professional|conversational|basic,
skills[{name,evidence}], experience[{company,title,location,start,end,bullets[]}],
education[{school,credential,year,notes}], dealBreakers[].
Omit anything the notes do not support. Do not polish metrics upward.`, `Notes:\n${data.notes}\n\nExisting profile, if any:\n${data.existing || "(none)"}`, 2200);
	if (!result.ok) return result;
	return {
		ok: true,
		profile: normalizeProfile(result.data)
	};
});
var evaluatePosting_createServerFn_handler = createServerRpc({
	id: "c5b369290fd694469f255ec0fe62efac89b68f138a4a8cf10b2675a27c0b43f4",
	name: "evaluatePosting",
	filename: "src/lib/job-search/ai.ts"
}, (opts) => evaluatePosting.__executeServer(opts));
var evaluatePosting = createServerFn({ method: "POST" }).validator((input) => {
	const raw = asRecord(input);
	return {
		profile: requireString(raw.profile, "Profile", 20, 16e3),
		posting: requireString(raw.posting, "Posting", 40, 14e3),
		known: clip(str(raw.known), 1500)
	};
}).handler(evaluatePosting_createServerFn_handler, async ({ data }) => {
	const result = await jsonCall(`${RULES}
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
score is 0-100. Language reject caps the practical verdict regardless of craft fit.`, `Profile:\n${data.profile}\n\nKnown fields:\n${data.known || "(parse them from the posting)"}\n\nPosting:\n${data.posting}`, 1400);
	if (!result.ok) return result;
	const raw = asRecord(result.data);
	return {
		ok: true,
		fit: normalizeFit(raw.fit ?? raw),
		meta: {
			title: str(raw.title),
			company: str(raw.company),
			location: str(raw.location),
			workMode: str(raw.workMode),
			salary: str(raw.salary)
		}
	};
});
var rankJobs_createServerFn_handler = createServerRpc({
	id: "241f97e59c1bba235af4cfccb693865a1dc9cb056206fc69d0d0f818cdee9a7a",
	name: "rankJobs",
	filename: "src/lib/job-search/ai.ts"
}, (opts) => rankJobs.__executeServer(opts));
var rankJobs = createServerFn({ method: "POST" }).validator((input) => {
	const raw = asRecord(input);
	const jobs = Array.isArray(raw.jobs) ? raw.jobs.slice(0, 6) : [];
	return {
		profile: requireString(raw.profile, "Profile", 20, 12e3),
		jobs: jobs.map((job) => {
			const row = asRecord(job);
			return {
				id: requireString(row.id, "Job id", 1, 80),
				title: clip(str(row.title), 160),
				company: clip(str(row.company), 160),
				location: clip(str(row.location), 160),
				description: clip(str(row.description), 2500)
			};
		})
	};
}).handler(rankJobs_createServerFn_handler, async ({ data }) => {
	const result = await jsonCall(`${RULES}
Score every job. Return {"results":[{"id":"","fit":{same fit object as a single evaluation}}]}.
Use only the ids you were given.`, `Profile:\n${data.profile}\n\nJobs:\n${JSON.stringify(data.jobs)}`, 2200);
	if (!result.ok) return result;
	return {
		ok: true,
		fits: (Array.isArray(asRecord(result.data).results) ? asRecord(result.data).results : []).map((item) => {
			const row = asRecord(item);
			return {
				id: str(row.id),
				fit: normalizeFit(row.fit)
			};
		}).filter((item) => item.id)
	};
});
var draftApplication_createServerFn_handler = createServerRpc({
	id: "39ba4ea9f31cc8a9948259a1afe389dbe10694b87f246ecedd2ca7a2e83aef83",
	name: "draftApplication",
	filename: "src/lib/job-search/ai.ts"
}, (opts) => draftApplication.__executeServer(opts));
var draftApplication = createServerFn({ method: "POST" }).validator((input) => {
	const raw = asRecord(input);
	return {
		profile: requireString(raw.profile, "Profile", 20, 16e3),
		posting: requireString(raw.posting, "Posting", 40, 12e3),
		fit: clip(str(raw.fit), 4e3),
		templateNotes: clip(str(raw.templateNotes), 800),
		candidate: clip(str(raw.candidate), 200)
	};
}).handler(draftApplication_createServerFn_handler, async ({ data }) => {
	const result = await jsonCall(`${RULES}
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
coverLetter includes a greeting and signs off with the candidate's name.`, `Candidate name: ${data.candidate}
Template notes: ${data.templateNotes || "ATS single column. Literal contact line."}
Fit already computed:
${data.fit}

Profile:
${data.profile}

Posting:
${data.posting}`, 3200);
	if (!result.ok) return result;
	const raw = asRecord(result.data);
	const cvRaw = asRecord(raw.cv);
	const experience = Array.isArray(cvRaw.experience) ? cvRaw.experience.map(asRecord).map((role) => ({
		company: str(role.company),
		title: str(role.title),
		dates: str(role.dates),
		bullets: strList(role.bullets, 6)
	})).filter((role) => role.company || role.title).slice(0, 8) : [];
	const reviewerRaw = asRecord(raw.reviewer);
	return {
		ok: true,
		cv: {
			headline: str(cvRaw.headline),
			summary: str(cvRaw.summary),
			experience,
			education: strList(cvRaw.education, 6),
			skills: strList(cvRaw.skills, 24)
		},
		coverLetter: str(raw.coverLetter),
		reviewer: {
			companyNotes: strList(reviewerRaw.companyNotes, 6),
			critiques: strList(reviewerRaw.critiques, 8),
			changes: strList(reviewerRaw.changes, 8)
		}
	};
});
var scrapeMarket_createServerFn_handler = createServerRpc({
	id: "af1b0ce5c628137804b29d46c3f77a726ae67c4dc9854a05bcb1d5f3a76b21d6",
	name: "scrapeMarket",
	filename: "src/lib/job-search/ai.ts"
}, (opts) => scrapeMarket.__executeServer(opts));
var scrapeMarket = createServerFn({ method: "POST" }).validator((input) => {
	const raw = asRecord(input);
	return {
		profile: requireString(raw.profile, "Profile", 20, 8e3),
		query: clip(str(raw.query), 400),
		portals: strList(raw.portals, 8).join(", ")
	};
}).handler(scrapeMarket_createServerFn_handler, async ({ data }) => {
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
	if (!result.ok) result = await callChat(RULES, `${prompt}\nYou have no live web access in this fallback. Return {"jobs":[]} rather than invent listings.`, 400);
	if (!result.ok) return result;
	try {
		const parsed = asRecord(parseJson(result.text));
		return {
			ok: true,
			jobs: (Array.isArray(parsed.jobs) ? parsed.jobs : []).map(asRecord).map((job) => ({
				title: str(job.title),
				company: str(job.company),
				location: str(job.location),
				workMode: str(job.workMode),
				url: str(job.url),
				source: str(job.source) || "Web",
				salary: str(job.salary),
				posted: str(job.posted),
				description: str(job.description)
			})).filter((job) => job.title && job.company && /^https?:\/\//i.test(job.url)).slice(0, 6)
		};
	} catch {
		return {
			ok: false,
			error: "Could not read search results. Paste a posting into Apply instead."
		};
	}
});
var buildInterview_createServerFn_handler = createServerRpc({
	id: "8eb35de21c35ac487a70affd90201df34f0aedbf41de0d155cc5eb7a8e2db973",
	name: "buildInterview",
	filename: "src/lib/job-search/ai.ts"
}, (opts) => buildInterview.__executeServer(opts));
var buildInterview = createServerFn({ method: "POST" }).validator((input) => {
	const raw = asRecord(input);
	return {
		profile: requireString(raw.profile, "Profile", 20, 12e3),
		posting: requireString(raw.posting, "Posting", 20, 8e3),
		stage: clip(str(raw.stage), 80) || "Hiring manager",
		company: clip(str(raw.company), 160),
		title: clip(str(raw.title), 160)
	};
}).handler(buildInterview_createServerFn_handler, async ({ data }) => {
	const result = await jsonCall(`${RULES}
Build a stage-specific interview pack. Return JSON:
{
  "brief": "",
  "questions": [{"q":"","why":"","story":""}],
  "company": [],
  "opener": ""
}
stories must point at real profile evidence. company notes must not invent facts.
opener is the interviewer's first question.`, `Stage: ${data.stage}
Role: ${data.title} at ${data.company}
Profile:\n${data.profile}\n\nPosting:\n${data.posting}`, 1600);
	if (!result.ok) return result;
	const raw = asRecord(result.data);
	const questions = Array.isArray(raw.questions) ? raw.questions.map(asRecord).map((item) => ({
		q: str(item.q),
		why: str(item.why),
		story: str(item.story)
	})).filter((item) => item.q).slice(0, 6) : [];
	return {
		ok: true,
		brief: str(raw.brief),
		questions,
		company: strList(raw.company, 6),
		opener: str(raw.opener) || questions[0]?.q || "Tell me about a recent project you owned."
	};
});
var mockTurn_createServerFn_handler = createServerRpc({
	id: "cb9c49852ba0613d25101d9646d5dc54b03455da7da5b6a6b64db438df7c5c48",
	name: "mockTurn",
	filename: "src/lib/job-search/ai.ts"
}, (opts) => mockTurn.__executeServer(opts));
var mockTurn = createServerFn({ method: "POST" }).validator((input) => {
	const raw = asRecord(input);
	const history = Array.isArray(raw.history) ? raw.history.slice(-8) : [];
	return {
		profile: requireString(raw.profile, "Profile", 20, 8e3),
		stage: clip(str(raw.stage), 80),
		role: clip(str(raw.role), 200),
		answer: requireString(raw.answer, "Answer", 2, 4e3),
		history: history.map((item) => {
			const row = asRecord(item);
			return {
				role: str(row.role),
				text: clip(str(row.text), 1200)
			};
		})
	};
}).handler(mockTurn_createServerFn_handler, async ({ data }) => {
	const result = await jsonCall(`${RULES}
You are the interviewer for this stage. Ask one follow-up. If the candidate states a fact that is not in the profile, ask them to ground it. Do not coach them inside the interviewer voice.
Return {"reply":"","coach":""}. coach is a short aside for the candidate, or empty.`, `Role: ${data.role}
Stage: ${data.stage}
Profile:\n${data.profile}
Transcript:\n${data.history.map((item) => `${item.role}: ${item.text}`).join("\n")}
Candidate just said:\n${data.answer}`, 700);
	if (!result.ok) return result;
	const raw = asRecord(result.data);
	return {
		ok: true,
		reply: str(raw.reply),
		coach: str(raw.coach)
	};
});
var draftFollowUp_createServerFn_handler = createServerRpc({
	id: "89560624daf7b50a9475e8896e7b1ce72d5af32ebaab71496e9f06373cedad42",
	name: "draftFollowUp",
	filename: "src/lib/job-search/ai.ts"
}, (opts) => draftFollowUp.__executeServer(opts));
var draftFollowUp = createServerFn({ method: "POST" }).validator((input) => {
	const raw = asRecord(input);
	return {
		profileName: clip(str(raw.profileName), 120),
		company: clip(str(raw.company), 160),
		title: clip(str(raw.title), 160),
		status: clip(str(raw.status), 40),
		note: clip(str(raw.note), 2e3)
	};
}).handler(draftFollowUp_createServerFn_handler, async ({ data }) => {
	const result = await jsonCall(`${RULES}
Write a short follow-up email. No guilt, no invented rapport, no claims that are not in the note.
Return {"subject":"","body":""}.`, JSON.stringify(data), 700);
	if (!result.ok) return result;
	const raw = asRecord(result.data);
	return {
		ok: true,
		subject: str(raw.subject),
		body: str(raw.body)
	};
});
var planUpskill_createServerFn_handler = createServerRpc({
	id: "a63d843c408bf1e25b37d548d8ef0d216bba9a03628953509426a2d3c15adaff",
	name: "planUpskill",
	filename: "src/lib/job-search/ai.ts"
}, (opts) => planUpskill.__executeServer(opts));
var planUpskill = createServerFn({ method: "POST" }).validator((input) => {
	const raw = asRecord(input);
	return {
		profile: requireString(raw.profile, "Profile", 20, 1e4),
		gaps: clip(str(raw.gaps), 4e3)
	};
}).handler(planUpskill_createServerFn_handler, async ({ data }) => {
	const result = await jsonCall(`${RULES}
Build a short learning plan for gaps that showed up in real postings.
Do not tell the user to add a skill to the CV before they have evidence.
Return {"gaps":[{"skill":"","why":"","plan":""}],"weeks":[{"week":"","focus":"","actions":[]}]}
Two weeks is enough.`, `Profile:\n${data.profile}\n\nGaps from scored postings:\n${data.gaps}`, 1200);
	if (!result.ok) return result;
	const raw = asRecord(result.data);
	return {
		ok: true,
		gaps: Array.isArray(raw.gaps) ? raw.gaps.map(asRecord).map((item) => ({
			skill: str(item.skill),
			why: str(item.why),
			plan: str(item.plan)
		})).filter((item) => item.skill).slice(0, 6) : [],
		weeks: Array.isArray(raw.weeks) ? raw.weeks.map(asRecord).map((item) => ({
			week: str(item.week),
			focus: str(item.focus),
			actions: strList(item.actions, 6)
		})).filter((item) => item.focus).slice(0, 4) : []
	};
});
var expandCompetencies_createServerFn_handler = createServerRpc({
	id: "57c1861bab13b81a858c2f7eaddd7296c729de03063041029708dfd72749c169",
	name: "expandCompetencies",
	filename: "src/lib/job-search/ai.ts"
}, (opts) => expandCompetencies.__executeServer(opts));
var expandCompetencies = createServerFn({ method: "POST" }).validator((input) => {
	return { text: requireString(asRecord(input).text, "Source text", 40, 12e3) };
}).handler(expandCompetencies_createServerFn_handler, async ({ data }) => {
	const result = await jsonCall(`${RULES}
Extract competencies that the source text actually supports.
Return {"items":[{"name":"","evidence":""}]}.
evidence must be a short quote or paraphrase that is in the text. If the text does not support a skill, omit it.`, data.text, 900);
	if (!result.ok) return result;
	return {
		ok: true,
		items: (Array.isArray(asRecord(result.data).items) ? asRecord(result.data).items : []).map(asRecord).map((item) => ({
			name: str(item.name),
			evidence: str(item.evidence)
		})).filter((item) => item.name && item.evidence).slice(0, 12)
	};
});
var proposeFromMail_createServerFn_handler = createServerRpc({
	id: "e0b82d79525eb62f61faee3cba07e571de24c19c74568a5c362303c2ccd1be3c",
	name: "proposeFromMail",
	filename: "src/lib/job-search/ai.ts"
}, (opts) => proposeFromMail.__executeServer(opts));
var proposeFromMail = createServerFn({ method: "POST" }).validator((input) => {
	const raw = asRecord(input);
	return {
		mail: requireString(raw.mail, "Mail", 20, 8e3),
		pipeline: clip(str(raw.pipeline), 6e3)
	};
}).handler(proposeFromMail_createServerFn_handler, async ({ data }) => {
	const result = await jsonCall(`${RULES}
Propose application status updates from the pasted mail. Only when a company in the pipeline is actually mentioned.
status is one of: sent, interviewing, offer, rejected, withdrawn, no-response.
Return {"proposals":[{"applicationId":"","status":"","reason":""}]}.
If nothing matches, return an empty proposals array.`, `Pipeline:\n${data.pipeline}\n\nMail:\n${data.mail}`, 800);
	if (!result.ok) return result;
	return {
		ok: true,
		proposals: (Array.isArray(asRecord(result.data).proposals) ? asRecord(result.data).proposals : []).map(asRecord).map((item) => ({
			applicationId: str(item.applicationId),
			status: normalizeStatus(item.status),
			reason: str(item.reason)
		})).filter((item) => item.applicationId && item.status && item.reason).slice(0, 8)
	};
});
//#endregion
export { buildInterview_createServerFn_handler, draftApplication_createServerFn_handler, draftFollowUp_createServerFn_handler, evaluatePosting_createServerFn_handler, expandCompetencies_createServerFn_handler, mockTurn_createServerFn_handler, planUpskill_createServerFn_handler, proposeFromMail_createServerFn_handler, rankJobs_createServerFn_handler, scrapeMarket_createServerFn_handler, structureProfile_createServerFn_handler };

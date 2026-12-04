import type {
  Application,
  AtsReport,
  CheckItem,
  Fit,
  Job,
  LayoutReport,
  Profile,
} from "@/lib/job-search/types";
import { exploreAts } from "@/lib/job-search/ats";
import { estimateCvPages, estimateLetterPages, wordCount } from "@/lib/job-search/shape";

export function cvPlainText(profile: Profile, cv: Application["cv"]): string {
  const lines = [
    profile.fullName,
    cv.headline,
    [profile.email, profile.phone, profile.location].filter(Boolean).join(" · "),
    profile.links.map((link) => link.url).join(" · "),
    "",
    cv.summary,
    "",
    "Experience",
    ...cv.experience.flatMap((role) => [
      `${role.title} — ${role.company} (${role.dates})`,
      ...role.bullets.map((bullet) => `• ${bullet}`),
    ]),
    "",
    "Education",
    ...cv.education,
    "",
    "Skills",
    cv.skills.join(", "),
  ];
  return lines.filter((line) => line !== undefined).join("\n");
}

function profileBlob(profile: Profile): string {
  return [
    profile.summary,
    ...profile.skills.flatMap((skill) => [skill.name, skill.evidence]),
    ...profile.experience.flatMap((role) => [role.company, role.title, ...role.bullets]),
    ...profile.education.flatMap((item) => [item.school, item.credential, item.notes]),
    ...profile.languages.map((lang) => `${lang.name} ${lang.level}`),
  ]
    .join("\n")
    .toLowerCase();
}

function keywordsFromPosting(posting: string): string[] {
  const stop = new Set(
    "and the for with your you our will this that from have role team work years year into over using used able must should their they about across within including include required requirements plus strong experience".split(
      " ",
    ),
  );
  const counts = new Map<string, number>();
  for (const raw of posting.toLowerCase().match(/[a-z][a-z0-9+.#-]{2,}/g) ?? []) {
    if (stop.has(raw) || raw.length < 4) continue;
    counts.set(raw, (counts.get(raw) ?? 0) + 1);
  }
  return [...counts.entries()]
    .filter(([, n]) => n >= 2)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 18)
    .map(([word]) => word);
}

export function buildAts(profile: Profile, job: Job, cvText: string, fit: Fit | null): AtsReport {
  const text = cvText.toLowerCase();
  const issues: string[] = [];
  const nameOk = profile.fullName.trim()
    ? text.includes(profile.fullName.trim().toLowerCase())
    : false;
  const emailOk = profile.email.trim() ? text.includes(profile.email.trim().toLowerCase()) : false;
  const phoneDigits = profile.phone.replace(/\D/g, "");
  const cvDigits = cvText.replace(/\D/g, "");
  const phoneOk = phoneDigits.length < 7 || cvDigits.includes(phoneDigits);
  if (!nameOk) issues.push("Name is missing from the text layer.");
  if (!emailOk) issues.push("Email is missing as literal text.");
  if (!phoneOk) issues.push("Phone number is missing as literal text.");
  if (/[■▲●◆]/.test(cvText) && /@/.test(cvText) === false) {
    issues.push("Contact line may be icons instead of text.");
  }
  const blob = profileBlob(profile);
  const covered: string[] = [];
  const gaps: string[] = [];
  const stuffed: string[] = [];
  const seen = new Set<string>();
  const candidates = [
    ...keywordsFromPosting(job.description),
    ...(fit?.gaps.map((gap) => gap.keyword.toLowerCase()) ?? []),
  ];
  for (const keyword of candidates) {
    const key = keyword.toLowerCase();
    if (seen.has(key) || key.length < 3) continue;
    seen.add(key);
    const inCv = text.includes(key);
    const inProfile = blob.includes(key);
    if (inCv && inProfile) covered.push(keyword);
    else if (inCv && !inProfile) stuffed.push(keyword);
    else if (!inCv) gaps.push(keyword);
  }
  if (stuffed.length) {
    issues.push(`Keywords not supported by the profile were written into the CV: ${stuffed.join(", ")}.`);
  }
  const readingOrderOk = cvText.indexOf(profile.fullName) <= 80 || cvText.startsWith(profile.fullName);
  if (!readingOrderOk) issues.push("Name is not at the start of the text layer.");
  const contactOk = nameOk && emailOk && phoneOk;
  const score = Math.max(
    0,
    Math.min(
      100,
      (contactOk ? 40 : 10) +
        (readingOrderOk ? 15 : 0) +
        Math.min(30, covered.length * 4) -
        stuffed.length * 15 -
        Math.min(15, gaps.length),
    ),
  );
  return {
    contactOk,
    readingOrderOk,
    issues,
    covered: covered.slice(0, 12),
    gaps: gaps.slice(0, 12),
    stuffed,
    score,
  };
}

export function buildLayout(cvText: string, letter: string): LayoutReport {
  const cvWords = wordCount(cvText);
  const letterWords = wordCount(letter);
  const cvPages = estimateCvPages(cvWords);
  const letterPages = estimateLetterPages(letterWords);
  const notes: string[] = [];
  if (cvPages !== 2) {
    notes.push(
      cvPages < 2
        ? "CV is short of two pages. Add supported evidence before stretching layout."
        : "CV runs past two pages. Cut the lowest-relevance line first, not the oldest by default.",
    );
  } else {
    notes.push("CV length sits in the two-page band.");
  }
  if (letterPages !== 1) {
    notes.push("Cover letter must stay on one page, with the signature still visible.");
  } else if (!/sincerely|regards|thank you/i.test(letter)) {
    notes.push("Add a sign-off so the signature line is explicit.");
  } else {
    notes.push("Cover letter length sits on one page.");
  }
  return { cvPages, letterPages, cvWords, letterWords, notes };
}

export function buildChecklist(args: {
  profile: Profile;
  fit: Fit | null;
  ats: AtsReport;
  layout: LayoutReport;
  letter: string;
  reviewerChanges: string[];
}): CheckItem[] {
  const { profile, fit, ats, layout, letter, reviewerChanges } = args;
  const signed =
    profile.fullName.trim().length > 0 &&
    letter.toLowerCase().includes(profile.fullName.trim().toLowerCase());
  return [
    {
      label: "Language gate",
      ok: fit?.languageGate !== "reject",
      detail:
        fit?.languageGate === "reject"
          ? fit.languageNote || "A required language is not on the profile."
          : fit?.languageGate === "flag"
            ? fit.languageNote || "Level is below the posting. Your call, not an automatic drop."
            : "No undeclared language blocks this posting.",
    },
    {
      label: "Claims stay inside the profile",
      ok: ats.stuffed.length === 0,
      detail:
        ats.stuffed.length === 0
          ? "No unsupported keyword was stuffed into the CV."
          : `Remove unsupported terms: ${ats.stuffed.join(", ")}.`,
    },
    {
      label: "CV is two pages",
      ok: layout.cvPages === 2,
      detail: `${layout.cvWords} words · estimated ${layout.cvPages} page${layout.cvPages === 1 ? "" : "s"}.`,
    },
    {
      label: "Letter is one page",
      ok: layout.letterPages === 1,
      detail: `${layout.letterWords} words · estimated ${layout.letterPages} page${layout.letterPages === 1 ? "" : "s"}.`,
    },
    {
      label: "Signature visible",
      ok: signed,
      detail: signed ? "Your name closes the letter." : "The letter does not sign off with your name.",
    },
    {
      label: "ATS text layer",
      ok: ats.contactOk && ats.readingOrderOk,
      detail: ats.contactOk
        ? "Name, email, and phone read as literal text, in order."
        : ats.issues[0] || "Contact details failed the text-layer check.",
    },
    {
      label: "Reviewer pass",
      ok: reviewerChanges.length > 0,
      detail:
        reviewerChanges.length > 0
          ? reviewerChanges[0]
          : "A second pass should record what it changed.",
    },
  ];
}

function esc(value: string): string {
  return value
    .replace(/\\/g, "\\textbackslash{}")
    .replace(/[&%$#_{}]/g, (ch) => `\\${ch}`)
    .replace(/~/g, "\\textasciitilde{}")
    .replace(/\^/g, "\\textasciicircum{}");
}

export function latexCv(profile: Profile, cv: Application["cv"]): string {
  const roles = cv.experience
    .map((role) =>
      [
        `\\textbf{${esc(role.title)}} \\hfill ${esc(role.dates)}\\\\`,
        `${esc(role.company)}`,
        "\\begin{itemize}",
        ...role.bullets.map((bullet) => `  \\item ${esc(bullet)}`),
        "\\end{itemize}",
      ].join("\n"),
    )
    .join("\n");
  return `\\documentclass[11pt]{article}
\\usepackage[margin=0.7in]{geometry}
\\usepackage{enumitem}
\\pagestyle{empty}
\\setlist[itemize]{leftmargin=1.1em,itemsep=0.15em,topsep=0.25em}
\\begin{document}
\\begin{center}
{\\LARGE ${esc(profile.fullName)}}\\\\[0.35em]
${esc(cv.headline)}\\\\[0.25em]
\\small ${esc([profile.email, profile.phone, profile.location].filter(Boolean).join(" \\textbar\\ "))}
\\end{center}
\\section*{Profile}
${esc(cv.summary)}
\\section*{Experience}
${roles}
\\section*{Education}
${cv.education.map((line) => esc(line)).join("\\\\\n")}
\\section*{Skills}
${esc(cv.skills.join(", "))}
\\end{document}
`;
}

export function latexLetter(profile: Profile, letter: string): string {
  const body = letter
    .split(/\n{2,}/)
    .map((para) => esc(para.trim()))
    .filter(Boolean)
    .join("\n\n");
  return `\\documentclass[11pt]{article}
\\usepackage[margin=1in]{geometry}
\\pagestyle{empty}
\\begin{document}
${esc(profile.fullName)}\\\\
${esc(profile.email)}\\\\
${esc(profile.location)}

\\vspace{1em}
${body}
\\end{document}
`;
}

export function finishPacket(args: {
  profile: Profile;
  job: Job;
  cv: Application["cv"];
  coverLetter: string;
  reviewerChanges: string[];
}): { ats: AtsReport; layout: LayoutReport; checklist: CheckItem[] } {
  const cvText = cvPlainText(args.profile, args.cv);
  const ats = buildAts(args.profile, args.job, cvText, args.job.fit);
  const layout = buildLayout(cvText, args.coverLetter);
  const checklist = buildChecklist({
    profile: args.profile,
    fit: args.job.fit,
    ats,
    layout,
    letter: args.coverLetter,
    reviewerChanges: args.reviewerChanges,
  });
  const placement = exploreAts({
    profile: args.profile,
    posting: args.job.description,
    jobTitle: args.job.title,
    cvText,
    dates: args.cv.experience.map((role) => role.dates),
    roleTitles: args.cv.experience.map((role) => role.title),
    profileTitles: args.profile.experience.map((role) => role.title),
    singleColumn: true,
    leftOut: args.job.fit?.gaps.map((gap) => gap.keyword) ?? [],
  });
  const firstFix = placement.techniques.find((item) => item.status === "fix");
  const firstNote = placement.techniques.find((item) => item.status === "note" && item.id !== "upload-check");
  checklist.push({
    label: "ATS placement",
    ok: placement.fixes === 0,
    detail: firstFix
      ? firstFix.move
      : firstNote?.finding || "Parse checks passed. Paste the PDF into a text editor before you upload.",
  });
  return { ats, layout, checklist };
}

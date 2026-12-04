import type { Profile } from "./types.ts";

export type AtsStatus = "pass" | "fix" | "note";

export type AtsTechnique = {
  id: string;
  group: "Parse" | "Words" | "Upload";
  name: string;
  why: string;
  status: AtsStatus;
  finding: string;
  move: string;
};

export type AtsExploration = {
  techniques: AtsTechnique[];
  fixes: number;
  notes: number;
};

export type AtsInput = {
  profile: Profile;
  posting: string;
  jobTitle: string;
  cvText: string;
  dates: string[];
  roleTitles: string[];
  profileTitles: string[];
  singleColumn: boolean;
  leftOut: string[];
};

const PAIRS: { short: string; long: string }[] = [
  { short: "wcag", long: "web content accessibility guidelines" },
  { short: "ohs", long: "occupational health and safety" },
  { short: "hse", long: "health safety and environment" },
  { short: "hseq", long: "health safety environment and quality" },
  { short: "kpi", long: "key performance indicator" },
  { short: "sop", long: "standard operating procedure" },
  { short: "ppe", long: "personal protective equipment" },
  { short: "iso 45001", long: "occupational health and safety management" },
  { short: "iso 9001", long: "quality management system" },
  { short: "iso 14001", long: "environmental management system" },
];

const TITLE_NOISE = new Set(["senior", "junior", "lead", "staff", "principal", "the", "and", "for"]);

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function hasTerm(haystack: string, term: string): boolean {
  const cleaned = term.trim().toLowerCase();
  if (cleaned.length < 2) return false;
  return new RegExp(`(?:^|[^a-z0-9])${escapeRegExp(cleaned)}(?:[^a-z0-9]|$)`, "i").test(haystack);
}

function forms(term: string): string[] {
  const cleaned = term.trim().toLowerCase();
  const out = [cleaned];
  const parts = cleaned.split(/\s+/);
  const last = parts[parts.length - 1] ?? "";
  if (parts.length > 0 && last.endsWith("s") && last.length > 4) {
    out.push([...parts.slice(0, -1), last.slice(0, -1)].join(" "));
  }
  return out;
}

function hasAny(haystack: string, term: string): boolean {
  return forms(term).some((form) => hasTerm(haystack, form));
}

function profileBlob(profile: Profile): string {
  return [
    profile.summary,
    profile.headline,
    ...profile.skills.flatMap((skill) => [skill.name, skill.evidence]),
    ...profile.experience.flatMap((role) => [role.company, role.title, ...role.bullets]),
    ...profile.education.flatMap((item) => [item.school, item.credential, item.notes]),
    ...profile.languages.map((lang) => lang.name),
  ]
    .join("\n")
    .toLowerCase();
}

function sectionBody(text: string, start: string, ends: string[]): string {
  const match = text.match(new RegExp(`(?:^|\\n)${start}\\n`, "i"));
  if (!match || match.index === undefined) return "";
  const from = match.index + match[0].length;
  let to = text.length;
  for (const end of ends) {
    const later = text.slice(from).match(new RegExp(`(?:^|\\n)${end}\\n`, "i"));
    if (later && later.index !== undefined) to = Math.min(to, from + later.index);
  }
  return text.slice(from, to);
}

function dateReadable(value: string): boolean {
  const text = value.trim();
  if (!text) return false;
  if (/\b(summer|winter|spring|fall|autumn)\b/i.test(text) && !/\b(19|20)\d{2}\b/.test(text)) return false;
  const years = text.match(/\b(19|20)\d{2}\b/g) ?? [];
  if (years.length === 0) return false;
  return years.length >= 2 || /\b(present|current)\b/i.test(text);
}

function contactFindings(profile: Profile, cvText: string): { name: boolean; email: boolean; phone: boolean } {
  const text = cvText.toLowerCase();
  const phoneDigits = profile.phone.replace(/\D/g, "");
  return {
    name: Boolean(profile.fullName.trim()) && text.includes(profile.fullName.trim().toLowerCase()),
    email: Boolean(profile.email.trim()) && text.includes(profile.email.trim().toLowerCase()),
    phone: phoneDigits.length < 7 || cvText.replace(/\D/g, "").includes(phoneDigits),
  };
}

function supportedSkills(profile: Profile, posting: string): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const skill of profile.skills) {
    const name = skill.name.trim();
    const key = name.toLowerCase();
    if (key.length < 3 || seen.has(key)) continue;
    if (!hasAny(posting, name)) continue;
    seen.add(key);
    out.push(name);
  }
  return out;
}

function headingBlock(cvText: string, label: string): boolean {
  return new RegExp(`(?:^|\\n)${label}\\n`, "i").test(cvText);
}

export function exploreAts(input: AtsInput): AtsExploration {
  const posting = input.posting.trim();
  const cvText = input.cvText.trim();
  const blob = profileBlob(input.profile);
  const hasPacket = cvText.length > 0;
  const experience = hasPacket ? sectionBody(cvText, "experience", ["education", "skills"]) : "";
  const skills = hasPacket ? sectionBody(cvText, "skills", []) : "";
  const experienceAt = cvText.search(/(?:^|\n)experience\n/i);
  const head = !hasPacket ? "" : cvText.slice(0, experienceAt >= 0 ? experienceAt : Math.min(cvText.length, 400));

  const techniques: AtsTechnique[] = [];

  const contact = contactFindings(input.profile, cvText);
  const missingContact = [contact.name ? "" : "name", contact.email ? "" : "email", contact.phone ? "" : "phone"].filter(Boolean);
  techniques.push({
    id: "text-layer",
    group: "Parse",
    name: "Literal contact text",
    why: "Workday, Greenhouse, Lever, iCIMS, and Taleo store the words they can extract. A name set in a logo, or a phone drawn as an icon, never becomes a field.",
    status: !hasPacket ? "note" : missingContact.length ? "fix" : "pass",
    finding: !hasPacket
      ? "No packet yet. The draft has to put your name, email, and phone in the text, not in a graphic."
      : missingContact.length
        ? `Missing from the text: ${missingContact.join(", ")}.`
        : "Name, email, and phone are real text.",
    move: "Keep contact details as typed words in the first lines of the body. Then open the PDF, select all, and paste into a plain editor. If that paste is empty, the ATS gets the same empty file.",
  });

  const nameEarly = hasPacket && input.profile.fullName.trim() && head.toLowerCase().includes(input.profile.fullName.trim().toLowerCase());
  const emailEarly = hasPacket && input.profile.email.trim() && head.toLowerCase().includes(input.profile.email.trim().toLowerCase());
  techniques.push({
    id: "contact-in-body",
    group: "Parse",
    name: "Contact before the first section",
    why: "Parsers often drop page headers and footers. If your email lives only there, the application form fills in blank.",
    status: !hasPacket ? "note" : nameEarly && emailEarly ? "pass" : "fix",
    finding: !hasPacket
      ? "Put the contact line in the body, above Experience, not in the page header."
      : nameEarly && emailEarly
        ? "Name and email sit above Experience."
        : "Name or email is not in the text above Experience.",
    move: "One line: name. Next line: email, phone, city. No running header.",
  });

  const headingsOk = headingBlock(cvText, "experience") && headingBlock(cvText, "education") && headingBlock(cvText, "skills");
  techniques.push({
    id: "standard-headings",
    group: "Parse",
    name: "Standard section names",
    why: "The extractor maps 'Experience', 'Education', and 'Skills' onto fields. 'My journey' or a heading split by letter-spacing becomes a paragraph, and the jobs land in the wrong box.",
    status: !hasPacket ? "note" : headingsOk ? "pass" : "fix",
    finding: !hasPacket
      ? "Use the words Experience, Education, and Skills as their own lines."
      : headingsOk
        ? "Experience, Education, and Skills are plain lines."
        : "One of Experience, Education, or Skills is missing as its own line.",
    move: "Rename creative headings back to those three words. Do not track them out or put them inside a text box.",
  });

  techniques.push({
    id: "single-column",
    group: "Parse",
    name: "One column",
    why: "A two-column page is read left to right. A role on the right gets spliced into the sidebar, and the dates no longer belong to the job.",
    status: !hasPacket ? "note" : input.singleColumn ? "pass" : "fix",
    finding: !hasPacket
      ? "The packet this desk writes is one column. Do not switch it for a sidebar layout before you upload."
      : input.singleColumn
        ? "This packet is one column, with no sidebar and no skill bars."
        : "This template is not a single column. Parsers will scramble the reading order.",
    move: "Upload the single-column file. Leave photos, icons, tables, and rating dots off it.",
  });

  const badDates = input.dates.filter((value) => !dateReadable(value));
  techniques.push({
    id: "plain-dates",
    group: "Parse",
    name: "Dates a form can import",
    why: "Workday fills employment history from the date strings. 'Summer' or '3+ years' with no year becomes a blank you have to fix by hand, if you notice it.",
    status: !hasPacket ? "note" : badDates.length ? "fix" : input.dates.length ? "pass" : "note",
    finding: !hasPacket
      ? "Every role needs a year, or a month and year, including an end of Present."
      : badDates.length
        ? `Hard to parse: ${badDates.join("; ")}.`
        : input.dates.length
          ? "Each role has a year and an end date or Present."
          : "No role dates were on the packet.",
    move: "Write Mar 2021 – Present, or 2021 – 2024. Use the same pattern on every role.",
  });

  const skillsOnPosting = supportedSkills(input.profile, posting);
  const inBullet: string[] = [];
  const skillsOnly: string[] = [];
  const missing: string[] = [];
  for (const skill of skillsOnPosting) {
    if (!hasPacket) continue;
    if (hasAny(experience, skill)) inBullet.push(skill);
    else if (hasAny(skills, skill) || hasAny(cvText, skill)) skillsOnly.push(skill);
    else missing.push(skill);
  }
  const wordStatus: AtsStatus = !hasPacket ? "note" : missing.length ? "fix" : skillsOnly.length ? "note" : "pass";
  techniques.push({
    id: "words-in-sentences",
    group: "Words",
    name: "Posting words inside a bullet",
    why: "Recruiter search in Greenhouse is a text search. A term inside an Experience bullet is the one a person can check. The same term only in a Skills list is weaker, and newer screens treat a bare list as thin.",
    status: wordStatus,
    finding: !hasPacket
      ? skillsOnPosting.length
        ? `The posting uses words you can defend: ${skillsOnPosting.join(", ")}. Put each one in a bullet, and once in Skills.`
        : "No profile skill is named in this posting. Do not borrow terms you have not done."
      : [
          inBullet.length ? `In a bullet: ${inBullet.join(", ")}.` : "",
          skillsOnly.length ? `Only in a list, not a bullet: ${skillsOnly.join(", ")}.` : "",
          missing.length ? `On your profile and the posting, but not on the CV: ${missing.join(", ")}.` : "",
          !inBullet.length && !skillsOnly.length && !missing.length ? "No profile skill is named in this posting." : "",
        ]
          .filter(Boolean)
          .join(" "),
    move: "Once in Skills, spelled the way the posting spells it, and once in a bullet with the scope or the number. Two mentions is enough. Do not paste the posting into the skills line.",
  });

  const formNotes: string[] = [];
  const formFixes: string[] = [];
  for (const pair of PAIRS) {
    const postShort = hasTerm(posting, pair.short);
    const postLong = hasTerm(posting, pair.long);
    if (!postShort && !postLong) continue;
    const known = hasTerm(blob, pair.short) || hasTerm(blob, pair.long);
    if (!known) continue;
    if (!hasPacket) {
      formNotes.push(postShort ? pair.short.toUpperCase() : pair.long);
      continue;
    }
    if (postShort && !hasTerm(cvText, pair.short)) {
      formFixes.push(`the posting says “${pair.short.toUpperCase()}” and the CV does not`);
    }
    if (postLong && !hasTerm(cvText, pair.long)) {
      formFixes.push(`the posting spells out “${pair.long}” and the CV does not`);
    }
  }
  techniques.push({
    id: "exact-form",
    group: "Words",
    name: "The posting's exact form",
    why: "A search for OHS does not match only 'occupational health and safety', and the reverse is also true. Use the form the posting uses, next to language you already mean.",
    status: !hasPacket ? "note" : formFixes.length ? "fix" : "pass",
    finding: !hasPacket
      ? formNotes.length
        ? `If you draft this, keep the posting's form of: ${formNotes.join(", ")}.`
        : "No acronym on this posting needs a second form from your profile."
      : formFixes.length
        ? formFixes.join("; ") + "."
        : "Short forms and spelled-out forms the posting uses are already in the text, or you do not have them.",
    move: "Add the missing form beside a bullet you can defend, e.g. accessibility checks (WCAG 2.2). Do not add an acronym you have not used.",
  });

  const stop = new Set(
    "with your from this that have will role team work year years into over using used able must their they about across within including required plus strong experience senior product designer hybrid remote onsite toronto canada salary posted which where while".split(
      " ",
    ),
  );
  const repeated = new Map<string, number>();
  for (const token of posting.toLowerCase().match(/[a-z][a-z0-9+.#-]{4,}/g) ?? []) {
    repeated.set(token, (repeated.get(token) ?? 0) + 1);
  }
  const nameWords = new Set(input.profile.fullName.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean));
  const invented = hasPacket
    ? [...repeated]
        .filter(([token, count]) => count >= 2 && !stop.has(token) && !nameWords.has(token))
        .filter(([token]) => hasTerm(cvText, token) && !hasTerm(blob, token))
        .map(([token]) => token)
        .slice(0, 8)
    : [];
  techniques.push({
    id: "no-stuffing",
    group: "Words",
    name: "Nothing you cannot defend",
    why: "A keyword the profile does not support gets you into a search and then into a conversation you cannot answer. White text and a skills dump are the same failure, just harder to see.",
    status: invented.length ? "fix" : "pass",
    finding: invented.length
      ? `On the CV and the posting, not on the profile: ${invented.join(", ")}.`
      : input.leftOut.length
        ? `Nothing unsupported was added. Left off on purpose: ${input.leftOut.slice(0, 6).join(", ")}.`
        : "No posting term was written in that the profile does not already say.",
    move: "Delete the unsupported words. A gap stays a gap. Do not hide keywords in white, in a footer, or in a zero-size font.",
  });

  const titleWords = input.jobTitle
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((word) => word.length > 3 && !TITLE_NOISE.has(word));
  const held = input.profileTitles.some((title) => titleWords.every((word) => hasTerm(title, word)));
  const cvClaimsTitle =
    titleWords.length > 0 &&
    input.roleTitles.some((title) => titleWords.every((word) => hasTerm(title, word)));
  const titleStatus: AtsStatus = !hasPacket
    ? "note"
    : cvClaimsTitle && !held
      ? "fix"
      : held && !cvClaimsTitle
        ? "note"
        : "pass";
  techniques.push({
    id: "title-honesty",
    group: "Words",
    name: "Do not retitle the job",
    why: "Workday copies the job title into the form. A title you did not hold is the first thing a recruiter compares with the profile, and with a reference.",
    status: titleStatus,
    finding: !hasPacket
      ? held
        ? `You have held language close to “${input.jobTitle}”. The headline can say so.`
        : input.jobTitle
          ? `You have not held “${input.jobTitle}”. Keep your real titles.`
          : "Compare the posting title with the titles on the profile before you draft."
      : cvClaimsTitle && !held
        ? `A role is titled like “${input.jobTitle}”, and that title is not on the profile.`
        : held
          ? `“${input.jobTitle}” matches a title you held${cvClaimsTitle ? " and it is on the CV" : ", but the CV titles do not say it"}.`
          : `The CV does not pretend you were a ${input.jobTitle}.`,
    move: held
      ? "Use your real title. You can echo the posting's title in the headline only when you actually held it."
      : "Leave the title as you held it. Put the posting's function words in a bullet, not in the title line.",
  });

  techniques.push({
    id: "upload-check",
    group: "Upload",
    name: "The file you actually send",
    why: "This desk checks the text it generated. The ATS reads the PDF or DOCX you upload. A LaTeX compile can reorder lines, and a flattened PDF has no text layer at all.",
    status: "note",
    finding: "Not measured here. Smooth upload is not a ranking test. Greenhouse still only searches the stored text.",
    move: "Send PDF or DOCX under 2 MB. Select all in the PDF and paste. You want name, email, then Experience, in that order. If the paste is scrambled, send DOCX. On Workday, correct every imported field before you submit.",
  });

  return {
    techniques,
    fixes: techniques.filter((item) => item.status === "fix").length,
    notes: techniques.filter((item) => item.status === "note").length,
  };
}

export const ATS_REJECTED = [
  "White, tiny, or footer keywords. They are visible in the extract, and a person still has to read them.",
  "A skills block that repeats the posting with no bullet behind it.",
  "Two columns, text boxes, tables, icons as contact details, skill bars, and a headshot.",
  "A scanned page or a PDF flattened to an image. If you cannot select the words, the parser cannot either.",
  "Renaming a job to the posting's title when you did not hold that title.",
] as const;

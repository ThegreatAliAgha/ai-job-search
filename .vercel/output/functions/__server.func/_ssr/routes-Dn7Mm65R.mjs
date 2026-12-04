import { i as __toESM } from "../_runtime.mjs";
import { J as require_react, x as require_jsx_runtime, y as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as TSS_SERVER_FUNCTION, r as getServerFnById, t as createServerFn } from "./ssr.mjs";
import { a as profileGaps, i as newId, n as INTERVIEW_STAGES, o as profileReady, t as EMPTY_PROFILE } from "./types-DwdzGCDf.mjs";
import { c as strList, l as wordCount, n as estimateCvPages, r as estimateLetterPages, s as str, t as asRecord } from "./shape-ppGILUOS.mjs";
import { a as ListOrdered, c as Flag, i as MessagesSquare, l as FileText, o as LayoutDashboard, r as Search, s as GraduationCap, t as UserRound } from "../_libs/lucide-react.mjs";
import { n as Route } from "./router-Lc62Y-zA.mjs";
import { n as create, t as persist } from "../_libs/zustand.mjs";
import { n as clsx, t as cva } from "../_libs/class-variance-authority+clsx.mjs";
import { t as twMerge } from "../_libs/tailwind-merge.mjs";
import { t as format } from "../_libs/date-fns.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/routes-Dn7Mm65R.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var PAIRS = [
	{
		short: "wcag",
		long: "web content accessibility guidelines"
	},
	{
		short: "ohs",
		long: "occupational health and safety"
	},
	{
		short: "hse",
		long: "health safety and environment"
	},
	{
		short: "hseq",
		long: "health safety environment and quality"
	},
	{
		short: "kpi",
		long: "key performance indicator"
	},
	{
		short: "sop",
		long: "standard operating procedure"
	},
	{
		short: "ppe",
		long: "personal protective equipment"
	},
	{
		short: "iso 45001",
		long: "occupational health and safety management"
	},
	{
		short: "iso 9001",
		long: "quality management system"
	},
	{
		short: "iso 14001",
		long: "environmental management system"
	}
];
var TITLE_NOISE = /* @__PURE__ */ new Set([
	"senior",
	"junior",
	"lead",
	"staff",
	"principal",
	"the",
	"and",
	"for"
]);
function escapeRegExp(value) {
	return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function hasTerm(haystack, term) {
	const cleaned = term.trim().toLowerCase();
	if (cleaned.length < 2) return false;
	return new RegExp(`(?:^|[^a-z0-9])${escapeRegExp(cleaned)}(?:[^a-z0-9]|$)`, "i").test(haystack);
}
function forms(term) {
	const cleaned = term.trim().toLowerCase();
	const out = [cleaned];
	const parts = cleaned.split(/\s+/);
	const last = parts[parts.length - 1] ?? "";
	if (parts.length > 0 && last.endsWith("s") && last.length > 4) out.push([...parts.slice(0, -1), last.slice(0, -1)].join(" "));
	return out;
}
function hasAny(haystack, term) {
	return forms(term).some((form) => hasTerm(haystack, form));
}
function profileBlob$1(profile) {
	return [
		profile.summary,
		profile.headline,
		...profile.skills.flatMap((skill) => [skill.name, skill.evidence]),
		...profile.experience.flatMap((role) => [
			role.company,
			role.title,
			...role.bullets
		]),
		...profile.education.flatMap((item) => [
			item.school,
			item.credential,
			item.notes
		]),
		...profile.languages.map((lang) => lang.name)
	].join("\n").toLowerCase();
}
function sectionBody(text, start, ends) {
	const match = text.match(new RegExp(`(?:^|\\n)${start}\\n`, "i"));
	if (!match || match.index === void 0) return "";
	const from = match.index + match[0].length;
	let to = text.length;
	for (const end of ends) {
		const later = text.slice(from).match(new RegExp(`(?:^|\\n)${end}\\n`, "i"));
		if (later && later.index !== void 0) to = Math.min(to, from + later.index);
	}
	return text.slice(from, to);
}
function dateReadable(value) {
	const text = value.trim();
	if (!text) return false;
	if (/\b(summer|winter|spring|fall|autumn)\b/i.test(text) && !/\b(19|20)\d{2}\b/.test(text)) return false;
	const years = text.match(/\b(19|20)\d{2}\b/g) ?? [];
	if (years.length === 0) return false;
	return years.length >= 2 || /\b(present|current)\b/i.test(text);
}
function contactFindings(profile, cvText) {
	const text = cvText.toLowerCase();
	const phoneDigits = profile.phone.replace(/\D/g, "");
	return {
		name: Boolean(profile.fullName.trim()) && text.includes(profile.fullName.trim().toLowerCase()),
		email: Boolean(profile.email.trim()) && text.includes(profile.email.trim().toLowerCase()),
		phone: phoneDigits.length < 7 || cvText.replace(/\D/g, "").includes(phoneDigits)
	};
}
function supportedSkills(profile, posting) {
	const seen = /* @__PURE__ */ new Set();
	const out = [];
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
function headingBlock(cvText, label) {
	return new RegExp(`(?:^|\\n)${label}\\n`, "i").test(cvText);
}
function exploreAts(input) {
	const posting = input.posting.trim();
	const cvText = input.cvText.trim();
	const blob = profileBlob$1(input.profile);
	const hasPacket = cvText.length > 0;
	const experience = hasPacket ? sectionBody(cvText, "experience", ["education", "skills"]) : "";
	const skills = hasPacket ? sectionBody(cvText, "skills", []) : "";
	const experienceAt = cvText.search(/(?:^|\n)experience\n/i);
	const head = !hasPacket ? "" : cvText.slice(0, experienceAt >= 0 ? experienceAt : Math.min(cvText.length, 400));
	const techniques = [];
	const contact = contactFindings(input.profile, cvText);
	const missingContact = [
		contact.name ? "" : "name",
		contact.email ? "" : "email",
		contact.phone ? "" : "phone"
	].filter(Boolean);
	techniques.push({
		id: "text-layer",
		group: "Parse",
		name: "Literal contact text",
		why: "Workday, Greenhouse, Lever, iCIMS, and Taleo store the words they can extract. A name set in a logo, or a phone drawn as an icon, never becomes a field.",
		status: !hasPacket ? "note" : missingContact.length ? "fix" : "pass",
		finding: !hasPacket ? "No packet yet. The draft has to put your name, email, and phone in the text, not in a graphic." : missingContact.length ? `Missing from the text: ${missingContact.join(", ")}.` : "Name, email, and phone are real text.",
		move: "Keep contact details as typed words in the first lines of the body. Then open the PDF, select all, and paste into a plain editor. If that paste is empty, the ATS gets the same empty file."
	});
	const nameEarly = hasPacket && input.profile.fullName.trim() && head.toLowerCase().includes(input.profile.fullName.trim().toLowerCase());
	const emailEarly = hasPacket && input.profile.email.trim() && head.toLowerCase().includes(input.profile.email.trim().toLowerCase());
	techniques.push({
		id: "contact-in-body",
		group: "Parse",
		name: "Contact before the first section",
		why: "Parsers often drop page headers and footers. If your email lives only there, the application form fills in blank.",
		status: !hasPacket ? "note" : nameEarly && emailEarly ? "pass" : "fix",
		finding: !hasPacket ? "Put the contact line in the body, above Experience, not in the page header." : nameEarly && emailEarly ? "Name and email sit above Experience." : "Name or email is not in the text above Experience.",
		move: "One line: name. Next line: email, phone, city. No running header."
	});
	const headingsOk = headingBlock(cvText, "experience") && headingBlock(cvText, "education") && headingBlock(cvText, "skills");
	techniques.push({
		id: "standard-headings",
		group: "Parse",
		name: "Standard section names",
		why: "The extractor maps 'Experience', 'Education', and 'Skills' onto fields. 'My journey' or a heading split by letter-spacing becomes a paragraph, and the jobs land in the wrong box.",
		status: !hasPacket ? "note" : headingsOk ? "pass" : "fix",
		finding: !hasPacket ? "Use the words Experience, Education, and Skills as their own lines." : headingsOk ? "Experience, Education, and Skills are plain lines." : "One of Experience, Education, or Skills is missing as its own line.",
		move: "Rename creative headings back to those three words. Do not track them out or put them inside a text box."
	});
	techniques.push({
		id: "single-column",
		group: "Parse",
		name: "One column",
		why: "A two-column page is read left to right. A role on the right gets spliced into the sidebar, and the dates no longer belong to the job.",
		status: !hasPacket ? "note" : input.singleColumn ? "pass" : "fix",
		finding: !hasPacket ? "The packet this desk writes is one column. Do not switch it for a sidebar layout before you upload." : input.singleColumn ? "This packet is one column, with no sidebar and no skill bars." : "This template is not a single column. Parsers will scramble the reading order.",
		move: "Upload the single-column file. Leave photos, icons, tables, and rating dots off it."
	});
	const badDates = input.dates.filter((value) => !dateReadable(value));
	techniques.push({
		id: "plain-dates",
		group: "Parse",
		name: "Dates a form can import",
		why: "Workday fills employment history from the date strings. 'Summer' or '3+ years' with no year becomes a blank you have to fix by hand, if you notice it.",
		status: !hasPacket ? "note" : badDates.length ? "fix" : input.dates.length ? "pass" : "note",
		finding: !hasPacket ? "Every role needs a year, or a month and year, including an end of Present." : badDates.length ? `Hard to parse: ${badDates.join("; ")}.` : input.dates.length ? "Each role has a year and an end date or Present." : "No role dates were on the packet.",
		move: "Write Mar 2021 – Present, or 2021 – 2024. Use the same pattern on every role."
	});
	const skillsOnPosting = supportedSkills(input.profile, posting);
	const inBullet = [];
	const skillsOnly = [];
	const missing = [];
	for (const skill of skillsOnPosting) {
		if (!hasPacket) continue;
		if (hasAny(experience, skill)) inBullet.push(skill);
		else if (hasAny(skills, skill) || hasAny(cvText, skill)) skillsOnly.push(skill);
		else missing.push(skill);
	}
	const wordStatus = !hasPacket ? "note" : missing.length ? "fix" : skillsOnly.length ? "note" : "pass";
	techniques.push({
		id: "words-in-sentences",
		group: "Words",
		name: "Posting words inside a bullet",
		why: "Recruiter search in Greenhouse is a text search. A term inside an Experience bullet is the one a person can check. The same term only in a Skills list is weaker, and newer screens treat a bare list as thin.",
		status: wordStatus,
		finding: !hasPacket ? skillsOnPosting.length ? `The posting uses words you can defend: ${skillsOnPosting.join(", ")}. Put each one in a bullet, and once in Skills.` : "No profile skill is named in this posting. Do not borrow terms you have not done." : [
			inBullet.length ? `In a bullet: ${inBullet.join(", ")}.` : "",
			skillsOnly.length ? `Only in a list, not a bullet: ${skillsOnly.join(", ")}.` : "",
			missing.length ? `On your profile and the posting, but not on the CV: ${missing.join(", ")}.` : "",
			!inBullet.length && !skillsOnly.length && !missing.length ? "No profile skill is named in this posting." : ""
		].filter(Boolean).join(" "),
		move: "Once in Skills, spelled the way the posting spells it, and once in a bullet with the scope or the number. Two mentions is enough. Do not paste the posting into the skills line."
	});
	const formNotes = [];
	const formFixes = [];
	for (const pair of PAIRS) {
		const postShort = hasTerm(posting, pair.short);
		const postLong = hasTerm(posting, pair.long);
		if (!postShort && !postLong) continue;
		if (!(hasTerm(blob, pair.short) || hasTerm(blob, pair.long))) continue;
		if (!hasPacket) {
			formNotes.push(postShort ? pair.short.toUpperCase() : pair.long);
			continue;
		}
		if (postShort && !hasTerm(cvText, pair.short)) formFixes.push(`the posting says “${pair.short.toUpperCase()}” and the CV does not`);
		if (postLong && !hasTerm(cvText, pair.long)) formFixes.push(`the posting spells out “${pair.long}” and the CV does not`);
	}
	techniques.push({
		id: "exact-form",
		group: "Words",
		name: "The posting's exact form",
		why: "A search for OHS does not match only 'occupational health and safety', and the reverse is also true. Use the form the posting uses, next to language you already mean.",
		status: !hasPacket ? "note" : formFixes.length ? "fix" : "pass",
		finding: !hasPacket ? formNotes.length ? `If you draft this, keep the posting's form of: ${formNotes.join(", ")}.` : "No acronym on this posting needs a second form from your profile." : formFixes.length ? formFixes.join("; ") + "." : "Short forms and spelled-out forms the posting uses are already in the text, or you do not have them.",
		move: "Add the missing form beside a bullet you can defend, e.g. accessibility checks (WCAG 2.2). Do not add an acronym you have not used."
	});
	const stop = new Set("with your from this that have will role team work year years into over using used able must their they about across within including required plus strong experience senior product designer hybrid remote onsite toronto canada salary posted which where while".split(" "));
	const repeated = /* @__PURE__ */ new Map();
	for (const token of posting.toLowerCase().match(/[a-z][a-z0-9+.#-]{4,}/g) ?? []) repeated.set(token, (repeated.get(token) ?? 0) + 1);
	const nameWords = new Set(input.profile.fullName.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean));
	const invented = hasPacket ? [...repeated].filter(([token, count]) => count >= 2 && !stop.has(token) && !nameWords.has(token)).filter(([token]) => hasTerm(cvText, token) && !hasTerm(blob, token)).map(([token]) => token).slice(0, 8) : [];
	techniques.push({
		id: "no-stuffing",
		group: "Words",
		name: "Nothing you cannot defend",
		why: "A keyword the profile does not support gets you into a search and then into a conversation you cannot answer. White text and a skills dump are the same failure, just harder to see.",
		status: invented.length ? "fix" : "pass",
		finding: invented.length ? `On the CV and the posting, not on the profile: ${invented.join(", ")}.` : input.leftOut.length ? `Nothing unsupported was added. Left off on purpose: ${input.leftOut.slice(0, 6).join(", ")}.` : "No posting term was written in that the profile does not already say.",
		move: "Delete the unsupported words. A gap stays a gap. Do not hide keywords in white, in a footer, or in a zero-size font."
	});
	const titleWords = input.jobTitle.toLowerCase().split(/[^a-z0-9]+/).filter((word) => word.length > 3 && !TITLE_NOISE.has(word));
	const held = input.profileTitles.some((title) => titleWords.every((word) => hasTerm(title, word)));
	const cvClaimsTitle = titleWords.length > 0 && input.roleTitles.some((title) => titleWords.every((word) => hasTerm(title, word)));
	const titleStatus = !hasPacket ? "note" : cvClaimsTitle && !held ? "fix" : held && !cvClaimsTitle ? "note" : "pass";
	techniques.push({
		id: "title-honesty",
		group: "Words",
		name: "Do not retitle the job",
		why: "Workday copies the job title into the form. A title you did not hold is the first thing a recruiter compares with the profile, and with a reference.",
		status: titleStatus,
		finding: !hasPacket ? held ? `You have held language close to “${input.jobTitle}”. The headline can say so.` : input.jobTitle ? `You have not held “${input.jobTitle}”. Keep your real titles.` : "Compare the posting title with the titles on the profile before you draft." : cvClaimsTitle && !held ? `A role is titled like “${input.jobTitle}”, and that title is not on the profile.` : held ? `“${input.jobTitle}” matches a title you held${cvClaimsTitle ? " and it is on the CV" : ", but the CV titles do not say it"}.` : `The CV does not pretend you were a ${input.jobTitle}.`,
		move: held ? "Use your real title. You can echo the posting's title in the headline only when you actually held it." : "Leave the title as you held it. Put the posting's function words in a bullet, not in the title line."
	});
	techniques.push({
		id: "upload-check",
		group: "Upload",
		name: "The file you actually send",
		why: "This desk checks the text it generated. The ATS reads the PDF or DOCX you upload. A LaTeX compile can reorder lines, and a flattened PDF has no text layer at all.",
		status: "note",
		finding: "Not measured here. Smooth upload is not a ranking test. Greenhouse still only searches the stored text.",
		move: "Send PDF or DOCX under 2 MB. Select all in the PDF and paste. You want name, email, then Experience, in that order. If the paste is scrambled, send DOCX. On Workday, correct every imported field before you submit."
	});
	return {
		techniques,
		fixes: techniques.filter((item) => item.status === "fix").length,
		notes: techniques.filter((item) => item.status === "note").length
	};
}
var ATS_REJECTED = [
	"White, tiny, or footer keywords. They are visible in the extract, and a person still has to read them.",
	"A skills block that repeats the posting with no bullet behind it.",
	"Two columns, text boxes, tables, icons as contact details, skill bars, and a headshot.",
	"A scanned page or a PDF flattened to an image. If you cannot select the words, the parser cannot either.",
	"Renaming a job to the posting's title when you did not hold that title."
];
function cvPlainText(profile, cv) {
	return [
		profile.fullName,
		cv.headline,
		[
			profile.email,
			profile.phone,
			profile.location
		].filter(Boolean).join(" · "),
		profile.links.map((link) => link.url).join(" · "),
		"",
		cv.summary,
		"",
		"Experience",
		...cv.experience.flatMap((role) => [`${role.title} — ${role.company} (${role.dates})`, ...role.bullets.map((bullet) => `• ${bullet}`)]),
		"",
		"Education",
		...cv.education,
		"",
		"Skills",
		cv.skills.join(", ")
	].filter((line) => line !== void 0).join("\n");
}
function profileBlob(profile) {
	return [
		profile.summary,
		...profile.skills.flatMap((skill) => [skill.name, skill.evidence]),
		...profile.experience.flatMap((role) => [
			role.company,
			role.title,
			...role.bullets
		]),
		...profile.education.flatMap((item) => [
			item.school,
			item.credential,
			item.notes
		]),
		...profile.languages.map((lang) => `${lang.name} ${lang.level}`)
	].join("\n").toLowerCase();
}
function keywordsFromPosting(posting) {
	const stop = new Set("and the for with your you our will this that from have role team work years year into over using used able must should their they about across within including include required requirements plus strong experience".split(" "));
	const counts = /* @__PURE__ */ new Map();
	for (const raw of posting.toLowerCase().match(/[a-z][a-z0-9+.#-]{2,}/g) ?? []) {
		if (stop.has(raw) || raw.length < 4) continue;
		counts.set(raw, (counts.get(raw) ?? 0) + 1);
	}
	return [...counts.entries()].filter(([, n]) => n >= 2).sort((a, b) => b[1] - a[1]).slice(0, 18).map(([word]) => word);
}
function buildAts(profile, job, cvText, fit) {
	const text = cvText.toLowerCase();
	const issues = [];
	const nameOk = profile.fullName.trim() ? text.includes(profile.fullName.trim().toLowerCase()) : false;
	const emailOk = profile.email.trim() ? text.includes(profile.email.trim().toLowerCase()) : false;
	const phoneDigits = profile.phone.replace(/\D/g, "");
	const cvDigits = cvText.replace(/\D/g, "");
	const phoneOk = phoneDigits.length < 7 || cvDigits.includes(phoneDigits);
	if (!nameOk) issues.push("Name is missing from the text layer.");
	if (!emailOk) issues.push("Email is missing as literal text.");
	if (!phoneOk) issues.push("Phone number is missing as literal text.");
	if (/[■▲●◆]/.test(cvText) && /@/.test(cvText) === false) issues.push("Contact line may be icons instead of text.");
	const blob = profileBlob(profile);
	const covered = [];
	const gaps = [];
	const stuffed = [];
	const seen = /* @__PURE__ */ new Set();
	const candidates = [...keywordsFromPosting(job.description), ...fit?.gaps.map((gap) => gap.keyword.toLowerCase()) ?? []];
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
	if (stuffed.length) issues.push(`Keywords not supported by the profile were written into the CV: ${stuffed.join(", ")}.`);
	const readingOrderOk = cvText.indexOf(profile.fullName) <= 80 || cvText.startsWith(profile.fullName);
	if (!readingOrderOk) issues.push("Name is not at the start of the text layer.");
	const contactOk = nameOk && emailOk && phoneOk;
	const score = Math.max(0, Math.min(100, (contactOk ? 40 : 10) + (readingOrderOk ? 15 : 0) + Math.min(30, covered.length * 4) - stuffed.length * 15 - Math.min(15, gaps.length)));
	return {
		contactOk,
		readingOrderOk,
		issues,
		covered: covered.slice(0, 12),
		gaps: gaps.slice(0, 12),
		stuffed,
		score
	};
}
function buildLayout(cvText, letter) {
	const cvWords = wordCount(cvText);
	const letterWords = wordCount(letter);
	const cvPages = estimateCvPages(cvWords);
	const letterPages = estimateLetterPages(letterWords);
	const notes = [];
	if (cvPages !== 2) notes.push(cvPages < 2 ? "CV is short of two pages. Add supported evidence before stretching layout." : "CV runs past two pages. Cut the lowest-relevance line first, not the oldest by default.");
	else notes.push("CV length sits in the two-page band.");
	if (letterPages !== 1) notes.push("Cover letter must stay on one page, with the signature still visible.");
	else if (!/sincerely|regards|thank you/i.test(letter)) notes.push("Add a sign-off so the signature line is explicit.");
	else notes.push("Cover letter length sits on one page.");
	return {
		cvPages,
		letterPages,
		cvWords,
		letterWords,
		notes
	};
}
function buildChecklist(args) {
	const { profile, fit, ats, layout, letter, reviewerChanges } = args;
	const signed = profile.fullName.trim().length > 0 && letter.toLowerCase().includes(profile.fullName.trim().toLowerCase());
	return [
		{
			label: "Language gate",
			ok: fit?.languageGate !== "reject",
			detail: fit?.languageGate === "reject" ? fit.languageNote || "A required language is not on the profile." : fit?.languageGate === "flag" ? fit.languageNote || "Level is below the posting. Your call, not an automatic drop." : "No undeclared language blocks this posting."
		},
		{
			label: "Claims stay inside the profile",
			ok: ats.stuffed.length === 0,
			detail: ats.stuffed.length === 0 ? "No unsupported keyword was stuffed into the CV." : `Remove unsupported terms: ${ats.stuffed.join(", ")}.`
		},
		{
			label: "CV is two pages",
			ok: layout.cvPages === 2,
			detail: `${layout.cvWords} words · estimated ${layout.cvPages} page${layout.cvPages === 1 ? "" : "s"}.`
		},
		{
			label: "Letter is one page",
			ok: layout.letterPages === 1,
			detail: `${layout.letterWords} words · estimated ${layout.letterPages} page${layout.letterPages === 1 ? "" : "s"}.`
		},
		{
			label: "Signature visible",
			ok: signed,
			detail: signed ? "Your name closes the letter." : "The letter does not sign off with your name."
		},
		{
			label: "ATS text layer",
			ok: ats.contactOk && ats.readingOrderOk,
			detail: ats.contactOk ? "Name, email, and phone read as literal text, in order." : ats.issues[0] || "Contact details failed the text-layer check."
		},
		{
			label: "Reviewer pass",
			ok: reviewerChanges.length > 0,
			detail: reviewerChanges.length > 0 ? reviewerChanges[0] : "A second pass should record what it changed."
		}
	];
}
function esc(value) {
	return value.replace(/\\/g, "\\textbackslash{}").replace(/[&%$#_{}]/g, (ch) => `\\${ch}`).replace(/~/g, "\\textasciitilde{}").replace(/\^/g, "\\textasciicircum{}");
}
function latexCv(profile, cv) {
	const roles = cv.experience.map((role) => [
		`\\textbf{${esc(role.title)}} \\hfill ${esc(role.dates)}\\\\`,
		`${esc(role.company)}`,
		"\\begin{itemize}",
		...role.bullets.map((bullet) => `  \\item ${esc(bullet)}`),
		"\\end{itemize}"
	].join("\n")).join("\n");
	return `\\documentclass[11pt]{article}
\\usepackage[margin=0.7in]{geometry}
\\usepackage{enumitem}
\\pagestyle{empty}
\\setlist[itemize]{leftmargin=1.1em,itemsep=0.15em,topsep=0.25em}
\\begin{document}
\\begin{center}
{\\LARGE ${esc(profile.fullName)}}\\\\[0.35em]
${esc(cv.headline)}\\\\[0.25em]
\\small ${esc([
		profile.email,
		profile.phone,
		profile.location
	].filter(Boolean).join(" \\textbar\\ "))}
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
function latexLetter(profile, letter) {
	const body = letter.split(/\n{2,}/).map((para) => esc(para.trim())).filter(Boolean).join("\n\n");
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
function finishPacket(args) {
	const cvText = cvPlainText(args.profile, args.cv);
	const ats = buildAts(args.profile, args.job, cvText, args.job.fit);
	const layout = buildLayout(cvText, args.coverLetter);
	const checklist = buildChecklist({
		profile: args.profile,
		fit: args.job.fit,
		ats,
		layout,
		letter: args.coverLetter,
		reviewerChanges: args.reviewerChanges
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
		leftOut: args.job.fit?.gaps.map((gap) => gap.keyword) ?? []
	});
	const firstFix = placement.techniques.find((item) => item.status === "fix");
	const firstNote = placement.techniques.find((item) => item.status === "note" && item.id !== "upload-check");
	checklist.push({
		label: "ATS placement",
		ok: placement.fixes === 0,
		detail: firstFix ? firstFix.move : firstNote?.finding || "Parse checks passed. Paste the PDF into a text editor before you upload."
	});
	return {
		ats,
		layout,
		checklist
	};
}
var profile = {
	fullName: "Mara Ellison",
	headline: "Senior product designer",
	email: "mara.ellison@example.com",
	phone: "+1 416 555 0148",
	location: "Toronto, Ontario",
	links: [{
		label: "Portfolio",
		url: "https://example.com/mara"
	}],
	summary: "Product designer with eight years shipping design systems and multi-step flows for regulated and marketplace products. Most recently led the claims design system at Northwind Mutual and mentored three designers.",
	targetRoles: ["Senior Product Designer", "Design Systems Lead"],
	workModes: ["hybrid", "remote"],
	locations: ["Toronto", "Canada remote"],
	salaryNote: "Targeting 140–160k CAD base. Will not anchor on a number the posting does not publish.",
	languages: [{
		name: "English",
		level: "native"
	}, {
		name: "French",
		level: "professional"
	}],
	skills: [
		{
			name: "Design systems",
			evidence: "Owned Northwind's claims components from 2022 to 2025."
		},
		{
			name: "Figma",
			evidence: "Daily file owner for the claims and billing libraries."
		},
		{
			name: "User research",
			evidence: "Ran monthly sessions with claims adjusters and members."
		},
		{
			name: "Prototyping",
			evidence: "Clickable flows used in usability tests before build."
		},
		{
			name: "Workshop facilitation",
			evidence: "Quarterly prioritisation workshops with product and engineering."
		},
		{
			name: "Accessibility",
			evidence: "Brought WCAG 2.2 AA into the component checklist."
		},
		{
			name: "Stakeholder management",
			evidence: "Presented design rationale to legal and claims ops."
		}
	],
	experience: [
		{
			id: "exp-northwind",
			company: "Northwind Mutual",
			title: "Senior Product Designer",
			location: "Toronto",
			start: "2021",
			end: "Present",
			bullets: [
				"Led the claims design system used by four product squads, cutting duplicate components from 86 to 31.",
				"Redesigned the first-notice-of-loss flow; completion rose from 61% to 78% over two quarters.",
				"Paired weekly with engineering on accessibility defects in the member portal.",
				"Mentored three product designers and set the critique agenda."
			]
		},
		{
			id: "exp-harbor",
			company: "Harbor Lane",
			title: "Product Designer",
			location: "Montreal",
			start: "2018",
			end: "2021",
			bullets: [
				"Designed onboarding for a freight marketplace that served shippers in English and French.",
				"Introduced a research cadence of six customer calls a month with ops and support.",
				"Shipped a tracking view that reduced 'where is my load' tickets by 22% in one quarter."
			]
		},
		{
			id: "exp-kite",
			company: "Studio Kite",
			title: "Junior Designer",
			location: "Ottawa",
			start: "2016",
			end: "2018",
			bullets: ["Produced marketing sites and early product mockups for local software clients.", "Learned to write interface copy with the content lead on two retainers."]
		}
	],
	education: [{
		id: "edu-ocad",
		school: "OCAD University",
		credential: "BDes, Digital Futures",
		year: "2016",
		notes: ""
	}],
	dealBreakers: ["Unpaid trial projects", "Roles that cannot employ someone already based in Canada"],
	documents: [{
		id: "doc-sample",
		label: "Sample CV",
		text: "Seeded sample. Not a real person."
	}]
};
var jobs = [
	{
		id: "job-clearmap",
		title: "Senior Product Designer, Design Systems",
		company: "Clearmap",
		location: "Toronto, Ontario",
		workMode: "hybrid",
		url: "",
		source: "Sample",
		salary: "145–165k CAD",
		posted: "Sample",
		addedAt: "2026-03-02T15:00:00.000Z",
		fit: {
			score: 86,
			verdict: "strong",
			languageGate: "pass",
			languageNote: "English is required and declared native. French is an asset and declared professional.",
			dimensions: [
				{
					key: "skills",
					label: "Skills",
					score: 90,
					note: "Design systems, Figma, research, and accessibility are all evidenced."
				},
				{
					key: "experience",
					label: "Experience",
					score: 88,
					note: "Eight years, with system ownership in a regulated product."
				},
				{
					key: "culture",
					label: "Culture",
					score: 74,
					note: "Posting stresses pairing with engineering, which matches Northwind."
				},
				{
					key: "location",
					label: "Location",
					score: 92,
					note: "Toronto hybrid is inside the stated locations."
				},
				{
					key: "career",
					label: "Career alignment",
					score: 90,
					note: "Senior IC design systems is the stated target."
				},
				{
					key: "compensation",
					label: "Compensation",
					score: 70,
					note: "Posted range overlaps the target. No invented market data."
				}
			],
			strengths: [
				"Direct design-system ownership",
				"Regulated-product context",
				"Bilingual English and French"
			],
			gaps: [{
				keyword: "advanced motion design",
				supported: false,
				note: "The posting lists motion as a plus. The profile has no motion work. Leave it out."
			}],
			summary: "Strong match for a senior design-systems role in Toronto. Do not claim motion design."
		},
		description: "Clearmap builds mapping tools for municipal planners. We are hiring a senior product designer to own the design system and the planner workspace. You will pair with engineering, run research with city staff, and keep the component library accessible to WCAG 2.2 AA. Required: 6+ years product design, Figma, design systems ownership, user research. English required. French is an asset. Nice to have: advanced motion design. Hybrid in Toronto, two days on site. Base salary 145–165k CAD."
	},
	{
		id: "job-feld",
		title: "Product Design Manager",
		company: "Feld & Co",
		location: "Berlin",
		workMode: "onsite",
		url: "",
		source: "Sample",
		salary: "",
		posted: "Sample",
		addedAt: "2026-03-02T15:05:00.000Z",
		fit: {
			score: 34,
			verdict: "reject",
			languageGate: "reject",
			languageNote: "The posting requires German at C1. German is not declared at any level. Hard reject.",
			dimensions: [
				{
					key: "skills",
					label: "Skills",
					score: 60,
					note: "Craft overlaps, but the language bar fails first."
				},
				{
					key: "experience",
					label: "Experience",
					score: 55,
					note: "Manager scope is a stretch even before language."
				},
				{
					key: "culture",
					label: "Culture",
					score: 40,
					note: "Not assessed past the language gate."
				},
				{
					key: "location",
					label: "Location",
					score: 20,
					note: "Berlin onsite is outside stated locations."
				},
				{
					key: "career",
					label: "Career alignment",
					score: 30,
					note: "Management track was not requested."
				},
				{
					key: "compensation",
					label: "Compensation",
					score: 0,
					note: "No salary published. Nothing to benchmark."
				}
			],
			strengths: ["Systems craft would transfer if the language bar were met"],
			gaps: [{
				keyword: "German C1",
				supported: false,
				note: "Not on the profile. Do not imply it."
			}],
			summary: "Language gate rejects this posting. Do not draft."
		},
		description: "Feld & Co is a Berlin fintech. The design manager leads five designers and sits with the founders. German C1 is required for customer workshops and for writing in-product copy. English is used internally. Onsite in Berlin. We did not publish a salary."
	},
	{
		id: "job-lumen",
		title: "Product Designer",
		company: "Lumen Rail",
		location: "Remote, Canada",
		workMode: "remote",
		url: "",
		source: "Sample",
		salary: "",
		posted: "Sample",
		addedAt: "2026-03-03T15:00:00.000Z",
		fit: {
			score: 71,
			verdict: "stretch",
			languageGate: "pass",
			languageNote: "English only. Declared native.",
			dimensions: [
				{
					key: "skills",
					label: "Skills",
					score: 68,
					note: "Product design matches. SQL analytics is a gap."
				},
				{
					key: "experience",
					label: "Experience",
					score: 80,
					note: "Level matches. Domain is logistics-adjacent via Harbor Lane."
				},
				{
					key: "culture",
					label: "Culture",
					score: 66,
					note: "Small team, broad scope."
				},
				{
					key: "location",
					label: "Location",
					score: 84,
					note: "Canada remote is acceptable."
				},
				{
					key: "career",
					label: "Career alignment",
					score: 64,
					note: "Less systems-focused than the target title."
				},
				{
					key: "compensation",
					label: "Compensation",
					score: 50,
					note: "No range posted. Do not invent one."
				}
			],
			strengths: ["Marketplace and logistics exposure at Harbor Lane", "Research habit"],
			gaps: [{
				keyword: "SQL",
				supported: false,
				note: "Posting wants light analytics in SQL. Not in the profile. Name it as a gap."
			}],
			summary: "Worth a conversation if you want a broader product role. Do not add SQL to the CV."
		},
		description: "Lumen Rail helps freight operators see delayed cars. The product designer owns the dispatcher console end to end. You will interview dispatchers, prototype in Figma, and answer basic usage questions with SQL. Required: product design, prototyping, user research. SQL for light analytics is required. English. Canada remote. Salary not listed."
	},
	{
		id: "job-paper",
		title: "Visual Designer",
		company: "Paperbound",
		location: "Toronto",
		workMode: "onsite",
		url: "",
		source: "Sample",
		salary: "70–85k CAD",
		posted: "Sample",
		addedAt: "2026-03-04T15:00:00.000Z",
		fit: {
			score: 48,
			verdict: "weak",
			languageGate: "pass",
			languageNote: "English. No second language required.",
			dimensions: [
				{
					key: "skills",
					label: "Skills",
					score: 42,
					note: "Brand and campaign craft dominate. Product systems are secondary."
				},
				{
					key: "experience",
					label: "Experience",
					score: 40,
					note: "They want a visual designer for campaigns, not a product IC."
				},
				{
					key: "culture",
					label: "Culture",
					score: 55,
					note: "Studio environment. Little evidence of product squads."
				},
				{
					key: "location",
					label: "Location",
					score: 90,
					note: "Toronto."
				},
				{
					key: "career",
					label: "Career alignment",
					score: 30,
					note: "Moves away from the stated target."
				},
				{
					key: "compensation",
					label: "Compensation",
					score: 35,
					note: "Posted band sits below the stated target."
				}
			],
			strengths: ["Location is easy"],
			gaps: [{
				keyword: "brand campaigns",
				supported: false,
				note: "Only early studio work. Do not inflate it into a campaign career."
			}],
			summary: "Weak career fit. Location is the only strong dimension."
		},
		description: "Paperbound is a brand studio. The visual designer produces campaign concepts, packaging, and social art for consumer clients. Required: brand campaigns, typography, art direction. Product design is not the job. Onsite in Toronto. Salary 70–85k CAD."
	}
];
var cv = {
	headline: "Senior product designer · design systems",
	summary: "Product designer with eight years on marketplace and regulated products. I lead design systems, research with the people who use the product, and partner with engineering on accessibility. At Northwind Mutual the claims library dropped from 86 components to 31, and first-notice-of-loss completion moved from 61 percent to 78 percent. I am looking for a senior individual contributor role that owns both a system and one primary workflow, in Toronto or remote across Canada.",
	experience: [
		{
			company: "Northwind Mutual",
			title: "Senior Product Designer",
			dates: "2021 — Present",
			bullets: [
				"Led the claims design system used by four squads and cut duplicate components from 86 to 31.",
				"Redesigned first-notice-of-loss; completion moved from 61% to 78% over two quarters.",
				"Put WCAG 2.2 AA checks on the component checklist and paired weekly with engineering on portal defects.",
				"Mentored three designers and ran the critique."
			]
		},
		{
			company: "Harbor Lane",
			title: "Product Designer",
			dates: "2018 — 2021",
			bullets: [
				"Designed bilingual English and French onboarding for a freight marketplace.",
				"Set a research cadence of six customer calls a month with ops and support.",
				"Shipped a tracking view that reduced 'where is my load' tickets by 22% in a quarter."
			]
		},
		{
			company: "Studio Kite",
			title: "Junior Designer",
			dates: "2016 — 2018",
			bullets: ["Produced early product mockups and marketing sites for local software clients."]
		}
	],
	education: ["OCAD University — BDes, Digital Futures, 2016"],
	skills: [
		"Design systems",
		"Figma",
		"User research",
		"Prototyping",
		"Accessibility",
		"Workshop facilitation",
		"English",
		"French"
	]
};
var coverLetter = `Dear Clearmap hiring team,

Your planner workspace is the kind of primary flow I want to own next. At Northwind Mutual I led the claims design system four squads shared, and I took first-notice-of-loss from 61% completion to 78%. The work was less about a new visual style and more about making a regulated task finishable.

I would start at Clearmap the same way: sit with the component library, pair with engineering on the accessibility defects that actually block planners, and run research with city staff before redrawing the workspace. French is an asset I already use at a professional level from Harbor Lane's bilingual marketplace. I will not pretend to advanced motion design. If motion becomes part of the system, I would learn it on the job rather than list it now.

The posted band of 145–165k CAD overlaps what I am targeting. I am based in Toronto and can be on site two days a week.

Sincerely,
Mara Ellison`;
var reviewer = {
	companyNotes: ["Clearmap's posting is about municipal planners, a design system, and WCAG 2.2 AA. Nothing else about the company was verified.", "Motion design is listed as nice to have. It is not on the profile."],
	critiques: ["The first draft mentioned motion prototyping. That line is not supported and was cut.", "The letter led with tools. It should lead with the workflow she would own."],
	changes: [
		"Removed the unsupported motion claim from the CV and the letter.",
		"Opened the letter on the planner workspace and the claims completion result.",
		"Left SQL and brand-campaign language out. They belong to other postings."
	]
};
var jobClearmap = jobs[0];
var packet = finishPacket({
	profile,
	job: jobClearmap,
	cv,
	coverLetter,
	reviewerChanges: reviewer.changes
});
var application = {
	id: "app-clearmap",
	jobId: "job-clearmap",
	createdAt: "2026-03-05T18:00:00.000Z",
	updatedAt: "2026-03-05T18:20:00.000Z",
	status: "ready",
	templateId: "ats",
	cv,
	coverLetter,
	reviewer,
	ats: packet.ats,
	checklist: packet.checklist,
	layout: packet.layout,
	latexCv: latexCv(profile, cv),
	latexLetter: latexLetter(profile, coverLetter),
	sentAt: null,
	outcomeNote: "",
	followUpSubject: "",
	followUpBody: ""
};
var interview = {
	id: "int-clearmap",
	jobId: "job-clearmap",
	stage: "Hiring manager",
	brief: "They will test whether you have actually owned a system, and whether you notice the motion gap without stuffing it.",
	questions: [{
		q: "Tell me about a design system you owned, and what you refused to add.",
		why: "Ownership plus judgment. The component cut from 86 to 31 is the evidence.",
		story: "Northwind claims library. Name the constraint, the cut, and who used it."
	}, {
		q: "How would you approach the planner workspace in the first thirty days?",
		why: "Forward-looking. Research with city staff before redrawing.",
		story: "Library audit, accessibility defects, six staff sessions."
	}],
	company: [
		"Municipal planning tools.",
		"Hybrid Toronto.",
		"Do not invent headcount or funding."
	],
	messages: [{
		role: "interviewer",
		text: "Walk me through a system you owned. What did you cut, and why?"
	}, {
		role: "you",
		text: "At Northwind I owned the claims library. We had 86 components and four squads inventing local ones. I cut it to 31 by merging duplicates and writing a checklist. The first-notice flow was the proof: completion went from 61% to 78%."
	}]
};
var upskill = {
	generatedAt: "2026-03-06T14:00:00.000Z",
	gaps: [{
		skill: "SQL for product questions",
		why: "Lumen Rail requires light analytics. It is not on the profile.",
		plan: "Learn just enough SQL to answer a usage question. Do not put it on the CV until you have done it on a real table."
	}, {
		skill: "Motion in product UI",
		why: "Clearmap lists it as a plus. There is no evidence yet.",
		plan: "One small prototype with a purpose, not a reel of decoration. Add it only after it ships or is tested."
	}],
	weeks: [{
		week: "Week 1",
		focus: "SQL basics on a public dataset",
		actions: [
			"SELECT, WHERE, GROUP BY",
			"Answer one question about a funnel",
			"Write down what you still cannot do"
		]
	}, {
		week: "Week 2",
		focus: "A single motion study",
		actions: [
			"Prototype one transition that explains state",
			"Test it with two people",
			"Keep it off the CV unless the test taught you something you can defend"
		]
	}]
};
var SAMPLE_PORTALS = [
	{
		id: "careers",
		name: "Company career pages",
		queryHint: "official careers pages",
		enabled: true
	},
	{
		id: "greenhouse",
		name: "Greenhouse",
		queryHint: "boards.greenhouse.io",
		enabled: true
	},
	{
		id: "lever",
		name: "Lever",
		queryHint: "jobs.lever.co",
		enabled: true
	},
	{
		id: "indeed",
		name: "Indeed",
		queryHint: "public Indeed listings",
		enabled: false
	},
	{
		id: "linkedin",
		name: "LinkedIn",
		queryHint: "public LinkedIn listings only",
		enabled: false
	},
	{
		id: "wellfound",
		name: "Wellfound",
		queryHint: "wellfound.com",
		enabled: false
	}
];
var SAMPLE_TEMPLATES = [{
	id: "ats",
	kind: "cv",
	name: "ATS single column",
	notes: "One column. Contact details as literal text. No icons. Hold the CV to two pages."
}, {
	id: "letter",
	kind: "letter",
	name: "One-page letter",
	notes: "Three short paragraphs, forward-looking, signature on page one."
}];
var sampleState = {
	usingSample: true,
	profile,
	jobs,
	applications: [application],
	interviews: [interview],
	portals: SAMPLE_PORTALS,
	templates: SAMPLE_TEMPLATES,
	activeTemplateId: "ats",
	upskill
};
var emptyDesk = {
	usingSample: false,
	profile: EMPTY_PROFILE,
	jobs: [],
	applications: [],
	interviews: [],
	portals: SAMPLE_PORTALS,
	templates: SAMPLE_TEMPLATES,
	activeTemplateId: "ats",
	upskill: null
};
var useDesk = create()(persist((set) => ({
	hydrated: false,
	...emptyDesk,
	setHydrated: (hydrated) => set({ hydrated }),
	loadSample: () => set({ ...sampleState }),
	resetAll: () => set({ ...emptyDesk }),
	resetProfile: () => set({
		profile: EMPTY_PROFILE,
		usingSample: false
	}),
	setProfile: (profile) => set({ profile }),
	addDocument: (label, text) => set((state) => ({ profile: {
		...state.profile,
		documents: [{
			id: crypto.randomUUID(),
			label,
			text
		}, ...state.profile.documents].slice(0, 12)
	} })),
	addJob: (job) => set((state) => ({ jobs: [job, ...state.jobs.filter((item) => item.id !== job.id)] })),
	setFit: (jobId, fit) => set((state) => ({ jobs: state.jobs.map((job) => job.id === jobId ? {
		...job,
		fit
	} : job) })),
	saveApplication: (application) => set((state) => ({ applications: [application, ...state.applications.filter((item) => item.jobId !== application.jobId)] })),
	patchApplication: (id, patch) => set((state) => ({ applications: state.applications.map((item) => item.id === id ? {
		...item,
		...patch,
		updatedAt: (/* @__PURE__ */ new Date()).toISOString()
	} : item) })),
	saveInterview: (session) => set((state) => ({ interviews: [session, ...state.interviews.filter((item) => item.id !== session.id)] })),
	appendInterview: (id, messages) => set((state) => ({ interviews: state.interviews.map((item) => item.id === id ? {
		...item,
		messages: [...item.messages, ...messages]
	} : item) })),
	setUpskill: (upskill) => set({ upskill }),
	addPortal: (portal) => set((state) => ({ portals: [...state.portals, portal] })),
	togglePortal: (id) => set((state) => ({ portals: state.portals.map((portal) => portal.id === id ? {
		...portal,
		enabled: !portal.enabled
	} : portal) })),
	addTemplate: (template) => set((state) => ({
		templates: [...state.templates, template],
		activeTemplateId: template.id
	})),
	setActiveTemplate: (activeTemplateId) => set({ activeTemplateId })
}), {
	name: "ai-job-search",
	skipHydration: true,
	partialize: (state) => ({
		usingSample: state.usingSample,
		profile: state.profile,
		jobs: state.jobs,
		applications: state.applications,
		interviews: state.interviews,
		portals: state.portals,
		templates: state.templates,
		activeTemplateId: state.activeTemplateId,
		upskill: state.upskill
	})
}));
function cn(...inputs) {
	return twMerge(clsx(inputs));
}
var buttonStyles = cva("inline-flex min-h-11 items-center justify-center gap-2 rounded-md px-4 text-sm font-medium transition-opacity duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50", {
	variants: { tone: {
		primary: "bg-accent text-accent-fg hover:opacity-90",
		quiet: "border border-line bg-card text-ink hover:bg-chip",
		ghost: "text-ink hover:bg-chip"
	} },
	defaultVariants: { tone: "primary" }
});
function Button({ tone, className, type = "button", ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type,
		className: cn(buttonStyles({ tone }), className),
		...props
	});
}
var fieldClass = "min-h-11 w-full rounded-md border border-line bg-card px-3 py-2 text-base text-ink outline-none placeholder:text-muted focus-visible:border-accent";
function TextArea({ className, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
		className: cn(fieldClass, "min-h-32 resize-y leading-normal", className),
		...props
	});
}
function Field({ label, hint, children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
		className: "block",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "mb-1 block text-sm font-medium text-ink",
				children: label
			}),
			hint ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "mb-2 block text-sm text-muted",
				children: hint
			}) : null,
			children
		]
	});
}
function Panel({ title, kicker, action, children, className }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: cn("rounded-xl border border-line bg-card p-4 md:p-5", className),
		children: [title || action ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mb-4 flex items-start justify-between gap-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [kicker ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: kicker
			}) : null, title ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-serif text-xl font-medium tracking-tight",
				children: title
			}) : null] }), action]
		}) : null, children]
	});
}
function Alert({ tone = "warn", children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: cn("rounded-md border border-line border-l-2 bg-card px-3 py-2 text-sm leading-normal", tone === "bad" ? "border-l-bad" : tone === "good" ? "border-l-good" : "border-l-warn"),
		role: "status",
		children
	});
}
var verdictCopy = {
	strong: {
		label: "Strong",
		className: "text-good"
	},
	stretch: {
		label: "Stretch",
		className: "text-warn"
	},
	weak: {
		label: "Weak",
		className: "text-warn"
	},
	reject: {
		label: "Reject",
		className: "text-bad"
	}
};
function VerdictMark({ verdict }) {
	const item = verdictCopy[verdict];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: cn("text-sm font-medium", item.className),
		children: item.label
	});
}
function Score({ value }) {
	const radius = 18;
	const circ = 2 * Math.PI * radius;
	const offset = circ - Math.max(0, Math.min(100, value)) / 100 * circ;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "relative size-12 shrink-0",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			viewBox: "0 0 44 44",
			className: "size-12",
			"aria-hidden": "true",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "22",
				cy: "22",
				r: radius,
				fill: "none",
				className: "stroke-line",
				strokeWidth: "3"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "22",
				cy: "22",
				r: radius,
				fill: "none",
				className: "stroke-accent",
				strokeWidth: "3",
				strokeLinecap: "round",
				strokeDasharray: circ,
				strokeDashoffset: offset,
				transform: "rotate(-90 22 22)"
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "absolute inset-0 flex items-center justify-center text-xs font-medium tabular-nums",
			children: value
		})]
	});
}
function statusLabel(status) {
	switch (status) {
		case "ready": return "Ready to send";
		case "sent": return "Sent";
		case "interviewing": return "Interviewing";
		case "offer": return "Offer";
		case "rejected": return "Rejected";
		case "withdrawn": return "Withdrawn";
		case "no-response": return "No response";
		case "scored": return "Scored";
		default: return "Scraped";
	}
}
var STATUS_LABEL = {
	pass: "Pass",
	fix: "Fix",
	note: "Note"
};
function statusClass(status) {
	if (status === "pass") return "text-good";
	if (status === "fix") return "text-bad";
	return "text-muted";
}
function atsInput(profile, job, application, singleColumn) {
	return {
		profile,
		posting: job?.description ?? "",
		jobTitle: job?.title ?? "",
		cvText: application ? cvPlainText(profile, application.cv) : "",
		dates: application?.cv.experience.map((role) => role.dates) ?? [],
		roleTitles: application?.cv.experience.map((role) => role.title) ?? [],
		profileTitles: profile.experience.map((role) => role.title),
		singleColumn,
		leftOut: job?.fit?.gaps.map((gap) => gap.keyword) ?? []
	};
}
function AtsPanel({ input, compact = false }) {
	const report = (0, import_react.useMemo)(() => exploreAts(input), [input]);
	const shown = compact ? report.techniques.filter((item) => item.status !== "pass") : report.techniques;
	const groups = [...new Set(shown.map((item) => item.group))];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-sm text-muted",
				children: [
					report.fixes,
					" to fix · ",
					report.notes,
					" notes · ",
					report.techniques.length - report.fixes - report.notes,
					" passed. A parser stores the text it can extract. A recruiter searches that text. A person then reads the same file."
				]
			}),
			groups.map((group) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: "text-sm font-medium",
				children: group
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-2 space-y-3",
				children: shown.filter((item) => item.group === group).map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: statusClass(item.status),
							children: STATUS_LABEL[item.status]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "ml-2 font-medium",
							children: item.name
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-0.5 text-sm",
						children: item.finding
					}),
					compact ? null : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-0.5 text-sm text-muted",
						children: item.why
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-0.5 text-sm text-muted",
						children: item.move
					})
				] }, item.id))
			})] }, group)),
			compact ? null : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: "text-sm font-medium",
				children: "Do not"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-2 list-disc space-y-1 pl-4 text-sm text-muted",
				children: ATS_REJECTED.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: item }, item))
			})] })
		]
	});
}
function AtsView({ nav }) {
	const profile = useDesk((s) => s.profile);
	const jobs = useDesk((s) => s.jobs);
	const applications = useDesk((s) => s.applications);
	const loadSample = useDesk((s) => s.loadSample);
	const templates = useDesk((s) => s.templates);
	const activeTemplateId = useDesk((s) => s.activeTemplateId);
	const demo = jobs.length === 0;
	const sourceJobs = demo ? sampleState.jobs : jobs;
	const sourceProfile = demo ? sampleState.profile : profile;
	const sourceApplications = demo ? sampleState.applications : applications;
	const [picked, setPicked] = (0, import_react.useState)(nav.job);
	const job = sourceJobs.find((item) => item.id === picked) ?? sourceJobs.find((item) => item.id === nav.job) ?? sourceJobs.find((item) => sourceApplications.some((app) => app.jobId === item.id)) ?? sourceJobs[0] ?? null;
	const application = sourceApplications.find((item) => item.jobId === job?.id) ?? null;
	const template = templates.find((item) => item.id === (application?.templateId || activeTemplateId));
	const input = atsInput(sourceProfile, job, application, !template || /one column|single/i.test(`${template.name} ${template.notes}`));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted",
					children: "/ats"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-serif text-4xl font-medium tracking-tight",
					children: "ATS techniques"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 max-w-xl text-sm text-muted",
					children: "What still works is a file the parser can read, the posting’s words in a bullet you can defend, and no title you did not hold. Keyword stuffing is not one of the techniques."
				})
			] }),
			sourceJobs.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex flex-wrap gap-2",
				children: sourceJobs.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => setPicked(item.id),
					className: `min-h-11 rounded-md px-3 text-sm ${item.id === job?.id ? "bg-accent text-accent-fg" : "border border-line bg-card"}`,
					children: item.company
				}, item.id))
			}) : null,
			demo ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "max-w-xl text-sm text-muted",
				children: "This pass is Mara Ellison’s sample packet, not your file. Clearmap is the one with a drafted CV. Feld, Lumen, and Paperbound show the same rules before a draft exists."
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Panel, {
				kicker: demo ? "Sample" : application ? "Against the packet" : job ? "No packet yet" : "Rules",
				title: job ? `${job.title} · ${job.company}` : "How an ATS actually screens",
				action: demo ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					tone: "quiet",
					onClick: () => loadSample(),
					children: "Use this sample"
				}) : null,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AtsPanel, { input })
			})
		]
	});
}
function CvSheet({ profile, cv }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
		className: "packet rounded-md border border-line bg-card p-5 md:p-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "border-b border-line pb-4 text-center",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "font-serif text-3xl font-medium tracking-tight",
						children: profile.fullName
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-base",
						children: cv.headline
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm text-muted",
						children: [
							profile.email,
							profile.phone,
							profile.location
						].filter(Boolean).join(" · ")
					}),
					profile.links.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted",
						children: profile.links.map((link) => link.url).join(" · ")
					}) : null
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mt-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
					className: "text-sm font-medium tracking-wide text-muted",
					children: "Profile"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 leading-normal",
					children: cv.summary
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mt-5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
					className: "text-sm font-medium tracking-wide text-muted",
					children: "Experience"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-3 space-y-4",
					children: cv.experience.map((role) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-baseline justify-between gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "font-medium",
							children: [role.title, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "font-normal text-muted",
								children: [" · ", role.company]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm tabular-nums text-muted",
							children: role.dates
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "mt-2 list-disc space-y-1 pl-4 text-sm leading-normal",
						children: role.bullets.map((bullet) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: bullet }, bullet))
					})] }, `${role.company}-${role.dates}`))
				})]
			}),
			cv.education.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mt-5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
					className: "text-sm font-medium tracking-wide text-muted",
					children: "Education"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-2 space-y-1 text-sm",
					children: cv.education.map((line) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: line }, line))
				})]
			}) : null,
			cv.skills.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mt-5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
					className: "text-sm font-medium tracking-wide text-muted",
					children: "Skills"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm leading-normal",
					children: cv.skills.join(", ")
				})]
			}) : null
		]
	});
}
function LetterSheet({ profile, letter }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
		className: "packet rounded-md border border-line bg-card p-5 md:p-8",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "text-sm text-muted",
			children: [
				profile.fullName,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
				profile.email,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
				profile.location
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mt-6 space-y-4 leading-normal whitespace-pre-wrap",
			children: letter
		})]
	});
}
var createSsrRpc = (functionId) => {
	const url = "/_serverFn/" + functionId;
	const serverFnMeta = { id: functionId };
	const fn = async (...args) => {
		return (await getServerFnById(functionId, { origin: "server" }))(...args);
	};
	return Object.assign(fn, {
		url,
		serverFnMeta,
		[TSS_SERVER_FUNCTION]: true
	});
};
function clip(value, max) {
	return value.length > max ? value.slice(0, max) : value;
}
function requireString(value, label, min, max) {
	if (typeof value !== "string" || value.trim().length < min) throw new Error(`${label} is too short.`);
	return clip(value.trim(), max);
}
var structureProfile = createServerFn({ method: "POST" }).validator((input) => {
	const raw = asRecord(input);
	return {
		notes: requireString(raw.notes, "Notes", 40, 2e4),
		existing: clip(str(raw.existing), 8e3)
	};
}).handler(createSsrRpc("4c6fa0d3e6dd18e066f52ae86e4ad257c204eed6ce21640da45e332d538ebc3d"));
var evaluatePosting = createServerFn({ method: "POST" }).validator((input) => {
	const raw = asRecord(input);
	return {
		profile: requireString(raw.profile, "Profile", 20, 16e3),
		posting: requireString(raw.posting, "Posting", 40, 14e3),
		known: clip(str(raw.known), 1500)
	};
}).handler(createSsrRpc("c5b369290fd694469f255ec0fe62efac89b68f138a4a8cf10b2675a27c0b43f4"));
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
}).handler(createSsrRpc("241f97e59c1bba235af4cfccb693865a1dc9cb056206fc69d0d0f818cdee9a7a"));
var draftApplication = createServerFn({ method: "POST" }).validator((input) => {
	const raw = asRecord(input);
	return {
		profile: requireString(raw.profile, "Profile", 20, 16e3),
		posting: requireString(raw.posting, "Posting", 40, 12e3),
		fit: clip(str(raw.fit), 4e3),
		templateNotes: clip(str(raw.templateNotes), 800),
		candidate: clip(str(raw.candidate), 200)
	};
}).handler(createSsrRpc("39ba4ea9f31cc8a9948259a1afe389dbe10694b87f246ecedd2ca7a2e83aef83"));
var scrapeMarket = createServerFn({ method: "POST" }).validator((input) => {
	const raw = asRecord(input);
	return {
		profile: requireString(raw.profile, "Profile", 20, 8e3),
		query: clip(str(raw.query), 400),
		portals: strList(raw.portals, 8).join(", ")
	};
}).handler(createSsrRpc("af1b0ce5c628137804b29d46c3f77a726ae67c4dc9854a05bcb1d5f3a76b21d6"));
var buildInterview = createServerFn({ method: "POST" }).validator((input) => {
	const raw = asRecord(input);
	return {
		profile: requireString(raw.profile, "Profile", 20, 12e3),
		posting: requireString(raw.posting, "Posting", 20, 8e3),
		stage: clip(str(raw.stage), 80) || "Hiring manager",
		company: clip(str(raw.company), 160),
		title: clip(str(raw.title), 160)
	};
}).handler(createSsrRpc("8eb35de21c35ac487a70affd90201df34f0aedbf41de0d155cc5eb7a8e2db973"));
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
}).handler(createSsrRpc("cb9c49852ba0613d25101d9646d5dc54b03455da7da5b6a6b64db438df7c5c48"));
var draftFollowUp = createServerFn({ method: "POST" }).validator((input) => {
	const raw = asRecord(input);
	return {
		profileName: clip(str(raw.profileName), 120),
		company: clip(str(raw.company), 160),
		title: clip(str(raw.title), 160),
		status: clip(str(raw.status), 40),
		note: clip(str(raw.note), 2e3)
	};
}).handler(createSsrRpc("89560624daf7b50a9475e8896e7b1ce72d5af32ebaab71496e9f06373cedad42"));
var planUpskill = createServerFn({ method: "POST" }).validator((input) => {
	const raw = asRecord(input);
	return {
		profile: requireString(raw.profile, "Profile", 20, 1e4),
		gaps: clip(str(raw.gaps), 4e3)
	};
}).handler(createSsrRpc("a63d843c408bf1e25b37d548d8ef0d216bba9a03628953509426a2d3c15adaff"));
var expandCompetencies = createServerFn({ method: "POST" }).validator((input) => {
	return { text: requireString(asRecord(input).text, "Source text", 40, 12e3) };
}).handler(createSsrRpc("57c1861bab13b81a858c2f7eaddd7296c729de03063041029708dfd72749c169"));
var proposeFromMail = createServerFn({ method: "POST" }).validator((input) => {
	const raw = asRecord(input);
	return {
		mail: requireString(raw.mail, "Mail", 20, 8e3),
		pipeline: clip(str(raw.pipeline), 6e3)
	};
}).handler(createSsrRpc("e0b82d79525eb62f61faee3cba07e571de24c19c74568a5c362303c2ccd1be3c"));
function compactProfile(profile) {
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
			bullets: role.bullets.map((bullet) => bullet.trim()).filter(Boolean)
		})),
		education: profile.education,
		dealBreakers: profile.dealBreakers
	});
}
function ApplyView({ nav }) {
	const profile = useDesk((s) => s.profile);
	const jobs = useDesk((s) => s.jobs);
	const applications = useDesk((s) => s.applications);
	const templates = useDesk((s) => s.templates);
	const activeTemplateId = useDesk((s) => s.activeTemplateId);
	const addJob = useDesk((s) => s.addJob);
	const setFit = useDesk((s) => s.setFit);
	const saveApplication = useDesk((s) => s.saveApplication);
	const patchApplication = useDesk((s) => s.patchApplication);
	const job = jobs.find((item) => item.id === nav.job) ?? null;
	const application = applications.find((item) => item.jobId === job?.id) ?? null;
	const packetTemplate = templates.find((item) => item.id === application?.templateId);
	const singleColumn = !packetTemplate || /one column|single/i.test(`${packetTemplate.name} ${packetTemplate.notes}`);
	const [paste, setPaste] = (0, import_react.useState)("");
	const [meta, setMeta] = (0, import_react.useState)({
		title: "",
		company: "",
		url: ""
	});
	const [busy, setBusy] = (0, import_react.useState)("");
	const [error, setError] = (0, import_react.useState)("");
	const [override, setOverride] = (0, import_react.useState)(false);
	const [copied, setCopied] = (0, import_react.useState)("");
	async function evaluateExisting(target) {
		setError("");
		if (!profileReady(profile)) {
			setError(`Profile is incomplete: ${profileGaps(profile).join(", ")}.`);
			return;
		}
		setBusy("Evaluating fit. Language requirements are checked before craft.");
		try {
			const result = await evaluatePosting({ data: {
				profile: compactProfile(profile),
				posting: target.description,
				known: JSON.stringify({
					title: target.title,
					company: target.company,
					location: target.location,
					workMode: target.workMode,
					salary: target.salary
				})
			} });
			if (!result.ok) {
				setError(result.error);
				return;
			}
			setFit(target.id, result.fit);
		} catch (err) {
			setError(err instanceof Error ? err.message : "Evaluation failed.");
		} finally {
			setBusy("");
		}
	}
	async function evaluatePaste() {
		setError("");
		if (!profileReady(profile)) {
			setError(`Profile is incomplete: ${profileGaps(profile).join(", ")}.`);
			return;
		}
		setBusy("Parsing the posting and scoring fit…");
		try {
			const result = await evaluatePosting({ data: {
				profile: compactProfile(profile),
				posting: paste,
				known: JSON.stringify(meta)
			} });
			if (!result.ok) {
				setError(result.error);
				return;
			}
			const id = newId();
			const next = {
				id,
				title: meta.title.trim() || result.meta.title || "Untitled role",
				company: meta.company.trim() || result.meta.company || "Unknown company",
				location: result.meta.location,
				workMode: result.meta.workMode,
				url: meta.url.trim(),
				source: "Pasted",
				salary: result.meta.salary,
				posted: "",
				description: paste.trim(),
				addedAt: (/* @__PURE__ */ new Date()).toISOString(),
				fit: result.fit
			};
			addJob(next);
			nav.go("apply", id);
		} catch (err) {
			setError(err instanceof Error ? err.message : "Evaluation failed.");
		} finally {
			setBusy("");
		}
	}
	async function draft(target) {
		if (!target.fit) return;
		if (target.fit.languageGate === "reject" && !override) {
			setError("The language gate rejected this posting. Tick the override if you still want a draft.");
			return;
		}
		setError("");
		setBusy("Drafting, then a reviewer pass. Unsupported keywords stay out.");
		const notes = templates.filter((item) => item.id === activeTemplateId || item.kind === "letter").map((item) => `${item.name}: ${item.notes}`).join("\n");
		try {
			const result = await draftApplication({ data: {
				profile: compactProfile(profile),
				posting: target.description,
				fit: JSON.stringify(target.fit),
				templateNotes: notes,
				candidate: profile.fullName
			} });
			if (!result.ok) {
				setError(result.error);
				return;
			}
			if (!result.coverLetter || result.cv.experience.length === 0) {
				setError("The draft came back empty. Try again.");
				return;
			}
			const withFit = {
				...target,
				fit: target.fit
			};
			const packet = finishPacket({
				profile,
				job: withFit,
				cv: result.cv,
				coverLetter: result.coverLetter,
				reviewerChanges: result.reviewer.changes
			});
			const next = {
				id: application?.id ?? newId(),
				jobId: target.id,
				createdAt: application?.createdAt ?? (/* @__PURE__ */ new Date()).toISOString(),
				updatedAt: (/* @__PURE__ */ new Date()).toISOString(),
				status: application?.status ?? "ready",
				templateId: activeTemplateId,
				cv: result.cv,
				coverLetter: result.coverLetter,
				reviewer: result.reviewer,
				ats: packet.ats,
				checklist: packet.checklist,
				layout: packet.layout,
				latexCv: latexCv(profile, result.cv),
				latexLetter: latexLetter(profile, result.coverLetter),
				sentAt: application?.sentAt ?? null,
				outcomeNote: application?.outcomeNote ?? "",
				followUpSubject: application?.followUpSubject ?? "",
				followUpBody: application?.followUpBody ?? ""
			};
			saveApplication(next);
		} catch (err) {
			setError(err instanceof Error ? err.message : "Draft failed.");
		} finally {
			setBusy("");
		}
	}
	async function copy(label, text) {
		await navigator.clipboard.writeText(text);
		setCopied(label);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "no-print",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted",
						children: "/apply"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "font-serif text-4xl font-medium tracking-tight",
						children: job ? job.title : "Apply"
					}),
					job ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-2 text-sm text-muted",
						children: [
							job.company,
							job.location ? ` · ${job.location}` : "",
							job.salary ? ` · ${job.salary}` : "",
							job.url ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [" · ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
								className: "underline",
								href: job.url,
								target: "_blank",
								rel: "noreferrer",
								children: "Posting"
							})] }) : null
						]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 max-w-xl text-sm text-muted",
						children: "Paste a posting or open one from the tracker. Fit is scored before anything is written."
					})
				]
			}),
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Alert, {
				tone: "bad",
				children: error
			}) : null,
			busy ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Alert, { children: busy }) : null,
			!job ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
				title: "Paste a posting",
				className: "no-print",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-3 sm:grid-cols-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "Title",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: fieldClass,
									value: meta.title,
									onChange: (e) => setMeta({
										...meta,
										title: e.target.value
									})
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "Company",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: fieldClass,
									value: meta.company,
									onChange: (e) => setMeta({
										...meta,
										company: e.target.value
									})
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "URL",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: fieldClass,
									value: meta.url,
									onChange: (e) => setMeta({
										...meta,
										url: e.target.value
									})
								})
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-3",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: "Full text",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextArea, {
								value: paste,
								onChange: (e) => setPaste(e.target.value)
							})
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						className: "mt-3",
						disabled: paste.trim().length < 40 || Boolean(busy),
						onClick: () => void evaluatePaste(),
						children: "Evaluate fit"
					}),
					jobs.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "mt-4 space-y-2",
						children: jobs.slice(0, 6).map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							className: "text-sm underline",
							onClick: () => nav.go("apply", item.id),
							children: [
								item.company,
								" — ",
								item.title
							]
						}) }, item.id))
					}) : null
				]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "no-print flex flex-wrap gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							tone: "quiet",
							disabled: Boolean(busy),
							onClick: () => void evaluateExisting(job),
							children: job.fit ? "Re-score fit" : "Evaluate fit"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							disabled: !job.fit || Boolean(busy) || job.fit.languageGate === "reject" && !override,
							onClick: () => void draft(job),
							children: "Draft CV and letter"
						}),
						application ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							tone: "quiet",
							onClick: () => patchApplication(application.id, {
								status: "sent",
								sentAt: (/* @__PURE__ */ new Date()).toISOString()
							}),
							children: "Mark sent"
						}) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							tone: "ghost",
							onClick: () => window.print(),
							children: "Print packet"
						})
					]
				}),
				job.fit?.languageGate === "reject" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "no-print",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Alert, {
						tone: "bad",
						children: job.fit.languageNote || "A required language is not on your profile."
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "mt-2 flex min-h-11 items-center gap-2 text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "checkbox",
							checked: override,
							onChange: (e) => setOverride(e.target.checked)
						}), "Draft anyway. I know the language gate failed."]
					})]
				}) : null,
				job.fit?.languageGate === "flag" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Alert, {
					tone: "warn",
					children: job.fit.languageNote
				}) : null,
				job.fit ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
					className: "no-print",
					kicker: "Fit",
					title: job.fit.summary || "Evaluation",
					action: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(VerdictMark, { verdict: job.fit.verdict }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Score, { value: job.fit.score })]
					}),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "grid gap-2 sm:grid-cols-2",
						children: job.fit.dimensions.map((dim) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "rounded-md border border-line px-3 py-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "flex justify-between text-sm font-medium",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: dim.label }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "tabular-nums",
									children: dim.score
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-muted",
								children: dim.note
							})]
						}, dim.key))
					}), job.fit.gaps.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm font-medium",
							children: "Gaps — not stuffed"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "mt-2 space-y-1 text-sm text-muted",
							children: job.fit.gaps.map((gap) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
								gap.keyword,
								": ",
								gap.note
							] }, gap.keyword))
						})]
					}) : null]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "no-print text-sm text-muted",
					children: "Not scored yet."
				}),
				application ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "no-print grid gap-3 lg:grid-cols-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
								title: "Reviewer",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm font-medium",
										children: "Company notes"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
										className: "mt-1 list-disc space-y-1 pl-4 text-sm text-muted",
										children: application.reviewer.companyNotes.map((note) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: note }, note))
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-3 text-sm font-medium",
										children: "Critique"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
										className: "mt-1 list-disc space-y-1 pl-4 text-sm text-muted",
										children: application.reviewer.critiques.map((note) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: note }, note))
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-3 text-sm font-medium",
										children: "What changed"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
										className: "mt-1 list-disc space-y-1 pl-4 text-sm",
										children: application.reviewer.changes.map((note) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: note }, note))
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
								title: "Verification",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
										className: "space-y-2",
										children: application.checklist.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
											className: "text-sm",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: item.ok ? "text-good" : "text-bad",
													children: item.ok ? "Pass" : "Fix"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "ml-2 font-medium",
													children: item.label
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "mt-0.5 block text-muted",
													children: item.detail
												})
											]
										}, item.label))
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "mt-3 text-sm text-muted",
										children: [
											"ATS text-layer score ",
											application.ats.score,
											". Covered: ",
											application.ats.covered.slice(0, 6).join(", ") || "—",
											". Gaps left out: ",
											application.ats.gaps.slice(0, 6).join(", ") || "—",
											"."
										]
									}),
									application.layout.notes.map((note) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-1 text-sm text-muted",
										children: note
									}, note))
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
								className: "lg:col-span-2",
								title: "ATS techniques",
								kicker: "Placement, not a secret score",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AtsPanel, {
									compact: true,
									input: atsInput(profile, job, application, singleColumn)
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									tone: "ghost",
									className: "mt-2 px-0",
									onClick: () => nav.go("ats", job.id),
									children: "Open the full set"
								})]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-4 lg:grid-cols-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CvSheet, {
							profile,
							cv: application.cv
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LetterSheet, {
							profile,
							letter: application.coverLetter
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "no-print space-y-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									tone: "quiet",
									onClick: () => void copy("cv", application.latexCv),
									children: "Copy CV LaTeX"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									tone: "quiet",
									onClick: () => void copy("letter", application.latexLetter),
									children: "Copy letter LaTeX"
								}),
								copied ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "self-center text-sm text-muted",
									children: [
										"Copied ",
										copied,
										"."
									]
								}) : null
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted",
							children: "This desk renders a print-ready packet and the LaTeX source. It does not compile lualatex in the browser. Print uses your own PDF dialog."
						})]
					})
				] }) : null
			] })
		]
	});
}
var STATUSES = [
	"ready",
	"sent",
	"interviewing",
	"offer",
	"rejected",
	"withdrawn",
	"no-response"
];
function InterviewView({ nav }) {
	const profile = useDesk((s) => s.profile);
	const jobs = useDesk((s) => s.jobs);
	const interviews = useDesk((s) => s.interviews);
	const saveInterview = useDesk((s) => s.saveInterview);
	const appendInterview = useDesk((s) => s.appendInterview);
	const [jobId, setJobId] = (0, import_react.useState)(nav.job || jobs[0]?.id || "");
	const [stage, setStage] = (0, import_react.useState)(INTERVIEW_STAGES[1]);
	const [busy, setBusy] = (0, import_react.useState)("");
	const [error, setError] = (0, import_react.useState)("");
	const [answer, setAnswer] = (0, import_react.useState)("");
	const job = jobs.find((item) => item.id === jobId) ?? null;
	const session = interviews.find((item) => item.jobId === jobId && item.stage === stage) ?? null;
	async function build() {
		if (!job) return;
		setError("");
		if (!profileReady(profile)) {
			setError("Finish the profile before a mock.");
			return;
		}
		setBusy("Building the prep pack…");
		try {
			const result = await buildInterview({ data: {
				profile: compactProfile(profile),
				posting: job.description,
				stage,
				company: job.company,
				title: job.title
			} });
			if (!result.ok) {
				setError(result.error);
				return;
			}
			saveInterview({
				id: session?.id ?? newId(),
				jobId: job.id,
				stage,
				brief: result.brief,
				questions: result.questions,
				company: result.company,
				messages: [{
					role: "interviewer",
					text: result.opener
				}]
			});
		} catch (err) {
			setError(err instanceof Error ? err.message : "Could not build the pack.");
		} finally {
			setBusy("");
		}
	}
	async function send() {
		if (!session || !job || !answer.trim()) return;
		const said = answer.trim();
		setAnswer("");
		appendInterview(session.id, [{
			role: "you",
			text: said
		}]);
		setBusy("Interviewer is responding…");
		setError("");
		try {
			const result = await mockTurn({ data: {
				profile: compactProfile(profile),
				stage,
				role: `${job.title} at ${job.company}`,
				answer: said,
				history: [...session.messages, {
					role: "you",
					text: said
				}]
			} });
			if (!result.ok) {
				setError(result.error);
				return;
			}
			appendInterview(session.id, [{
				role: "interviewer",
				text: result.reply || "Say more about what you personally did.",
				coach: result.coach
			}]);
		} catch (err) {
			setError(err instanceof Error ? err.message : "The mock stalled.");
		} finally {
			setBusy("");
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: "/interview"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "font-serif text-4xl font-medium tracking-tight",
				children: "Interview"
			})] }),
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Alert, {
				tone: "bad",
				children: error
			}) : null,
			busy ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Alert, { children: busy }) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-3 sm:grid-cols-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					label: "Role",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
						className: fieldClass,
						value: jobId,
						onChange: (e) => setJobId(e.target.value),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "",
							children: "Select a posting"
						}), jobs.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
							value: item.id,
							children: [
								item.company,
								" — ",
								item.title
							]
						}, item.id))]
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					label: "Stage",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
						className: fieldClass,
						value: stage,
						onChange: (e) => setStage(e.target.value),
						children: INTERVIEW_STAGES.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: item }, item))
					})
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				disabled: !job || Boolean(busy),
				onClick: () => void build(),
				children: "Build prep pack"
			}),
			!jobs.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				tone: "quiet",
				onClick: () => nav.go("scrape"),
				children: "Add a posting first"
			}) : null,
			session ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-4 lg:grid-cols-[1fr_1fr]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
					title: session.stage,
					kicker: "Prep",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm leading-normal",
							children: session.brief
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "mt-3 space-y-3",
							children: session.questions.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "font-medium",
									children: item.q
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm text-muted",
									children: item.why
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-sm",
									children: ["Use: ", item.story]
								})
							] }, item.q))
						}),
						session.company.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "mt-3 list-disc pl-4 text-sm text-muted",
							children: session.company.map((note) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: note }, note))
						}) : null
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
					title: "Mock",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "space-y-3",
							children: session.messages.map((message, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm font-medium",
									children: message.role === "you" ? "You" : "Interviewer"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm leading-normal",
									children: message.text
								}),
								message.coach ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "mt-1 text-sm text-muted",
									children: ["Coach: ", message.coach]
								}) : null
							] }, `${message.role}-${index}`))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextArea, {
							className: "mt-3 min-h-24",
							value: answer,
							onChange: (e) => setAnswer(e.target.value),
							placeholder: "Your answer"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							className: "mt-3",
							disabled: !answer.trim() || Boolean(busy),
							onClick: () => void send(),
							children: "Send answer"
						})
					]
				})]
			}) : null
		]
	});
}
function OutcomeView() {
	const applications = useDesk((s) => s.applications);
	const jobs = useDesk((s) => s.jobs);
	const profile = useDesk((s) => s.profile);
	const patchApplication = useDesk((s) => s.patchApplication);
	const [id, setId] = (0, import_react.useState)(applications[0]?.id ?? "");
	const application = applications.find((item) => item.id === id) ?? null;
	const job = jobs.find((item) => item.id === application?.jobId) ?? null;
	const [note, setNote] = (0, import_react.useState)("");
	const [status, setStatus] = (0, import_react.useState)("sent");
	const [busy, setBusy] = (0, import_react.useState)("");
	const [error, setError] = (0, import_react.useState)("");
	async function followUp() {
		if (!application || !job) return;
		setBusy("Drafting a short follow-up…");
		setError("");
		try {
			const result = await draftFollowUp({ data: {
				profileName: profile.fullName,
				company: job.company,
				title: job.title,
				status,
				note
			} });
			if (!result.ok) {
				setError(result.error);
				return;
			}
			patchApplication(application.id, {
				status,
				outcomeNote: note,
				followUpSubject: result.subject,
				followUpBody: result.body
			});
		} catch (err) {
			setError(err instanceof Error ? err.message : "Could not draft the note.");
		} finally {
			setBusy("");
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted",
					children: "/outcome"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-serif text-4xl font-medium tracking-tight",
					children: "Outcome"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-muted",
					children: "Record what happened. The packet you sent stays attached."
				})
			] }),
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Alert, {
				tone: "bad",
				children: error
			}) : null,
			busy ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Alert, { children: busy }) : null,
			applications.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: "No drafted applications yet."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					label: "Application",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
						className: fieldClass,
						value: id,
						onChange: (e) => {
							setId(e.target.value);
							const next = applications.find((item) => item.id === e.target.value);
							if (next) {
								setStatus(next.status);
								setNote(next.outcomeNote);
							}
						},
						children: applications.map((item) => {
							const match = jobs.find((jobItem) => jobItem.id === item.jobId);
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
								value: item.id,
								children: [
									match?.company ?? "Unknown",
									" — ",
									match?.title ?? "Role"
								]
							}, item.id);
						})
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					label: "Status",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
						className: fieldClass,
						value: status,
						onChange: (e) => setStatus(e.target.value),
						children: STATUSES.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: item,
							children: statusLabel(item)
						}, item))
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					label: "What happened",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextArea, {
						value: note,
						onChange: (e) => setNote(e.target.value)
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						tone: "quiet",
						onClick: () => application && patchApplication(application.id, {
							status,
							outcomeNote: note
						}),
						children: "Save outcome"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						disabled: !application || Boolean(busy),
						onClick: () => void followUp(),
						children: "Draft follow-up"
					})]
				}),
				application?.followUpBody ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Panel, {
					title: application.followUpSubject || "Follow-up",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "whitespace-pre-wrap text-sm leading-normal",
						children: application.followUpBody
					})
				}) : null
			] })
		]
	});
}
function UpskillView() {
	const profile = useDesk((s) => s.profile);
	const jobs = useDesk((s) => s.jobs);
	const upskill = useDesk((s) => s.upskill);
	const setUpskill = useDesk((s) => s.setUpskill);
	const [busy, setBusy] = (0, import_react.useState)("");
	const [error, setError] = (0, import_react.useState)("");
	const gapText = jobs.flatMap((job) => job.fit?.gaps.map((gap) => `${job.company}: ${gap.keyword} — ${gap.note}`) ?? []).join("\n");
	async function build() {
		setError("");
		if (!gapText) {
			setError("Score a few postings first. The plan is built from gaps that actually showed up.");
			return;
		}
		setBusy("Mapping the gaps to a short plan…");
		try {
			const result = await planUpskill({ data: {
				profile: compactProfile(profile),
				gaps: gapText
			} });
			if (!result.ok) {
				setError(result.error);
				return;
			}
			setUpskill({
				generatedAt: (/* @__PURE__ */ new Date()).toISOString(),
				gaps: result.gaps,
				weeks: result.weeks
			});
		} catch (err) {
			setError(err instanceof Error ? err.message : "Could not build the plan.");
		} finally {
			setBusy("");
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted",
					children: "/upskill"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-serif text-4xl font-medium tracking-tight",
					children: "Skill gaps"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 max-w-xl text-sm text-muted",
					children: "A gap stays a gap until you have evidence. The plan will not tell you to paste a keyword onto the CV."
				})
			] }),
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Alert, {
				tone: "bad",
				children: error
			}) : null,
			busy ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Alert, { children: busy }) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				disabled: Boolean(busy),
				onClick: () => void build(),
				children: "Build a plan from scored gaps"
			}),
			upskill ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-3 lg:grid-cols-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Panel, {
					title: "Gaps",
					kicker: format(new Date(upskill.generatedAt), "d MMM yyyy"),
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "space-y-3",
						children: upskill.gaps.map((gap) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-medium",
								children: gap.skill
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-muted",
								children: gap.why
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm",
								children: gap.plan
							})
						] }, gap.skill))
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Panel, {
					title: "Two weeks",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "space-y-3",
						children: upskill.weeks.map((week) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-medium",
								children: week.week
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm",
								children: week.focus
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
								className: "mt-1 list-disc pl-4 text-sm text-muted",
								children: week.actions.map((action) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: action }, action))
							})
						] }, week.week))
					})
				})]
			}) : null
		]
	});
}
function ReportView() {
	const profile = useDesk((s) => s.profile);
	const jobs = useDesk((s) => s.jobs);
	const applications = useDesk((s) => s.applications);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "no-print flex items-end justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted",
					children: "/html-report"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-serif text-4xl font-medium tracking-tight",
					children: "Report"
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					tone: "quiet",
					onClick: () => window.print(),
					children: "Print"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-sm text-muted",
				children: [
					profile.fullName || "No profile yet",
					" · ",
					applications.length,
					" packet",
					applications.length === 1 ? "" : "s",
					" ·",
					" ",
					jobs.length,
					" posting",
					jobs.length === 1 ? "" : "s"
				]
			}),
			applications.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: "Nothing archived yet."
			}) : null,
			applications.map((application) => {
				const job = jobs.find((item) => item.id === application.jobId);
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "space-y-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
							className: "font-serif text-2xl",
							children: [
								job?.company ?? "Company",
								" — ",
								job?.title ?? "Role"
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm text-muted",
							children: [
								statusLabel(application.status),
								job?.fit ? ` · fit ${job.fit.score}` : "",
								" · updated ",
								format(new Date(application.updatedAt), "d MMM yyyy")
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid gap-4 lg:grid-cols-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CvSheet, {
								profile,
								cv: application.cv
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LetterSheet, {
								profile,
								letter: application.coverLetter
							})]
						})
					]
				}, application.id);
			})
		]
	});
}
function PortalsView() {
	const portals = useDesk((s) => s.portals);
	const togglePortal = useDesk((s) => s.togglePortal);
	const addPortal = useDesk((s) => s.addPortal);
	const [name, setName] = (0, import_react.useState)("");
	const [hint, setHint] = (0, import_react.useState)("");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted",
					children: "/add-portal"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-serif text-4xl font-medium tracking-tight",
					children: "Portals"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 max-w-xl text-sm text-muted",
					children: "Enabled boards are named in the search. Login-walled sites often return nothing, which is better than a fake listing."
				})
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "space-y-2",
				children: portals.map((portal) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "flex items-center justify-between gap-3 rounded-xl border border-line bg-card p-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-medium",
						children: portal.name
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "mt-1 block text-sm text-muted",
						children: portal.queryHint
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						tone: portal.enabled ? "primary" : "quiet",
						onClick: () => togglePortal(portal.id),
						children: portal.enabled ? "On" : "Off"
					})]
				}, portal.id))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
				title: "Add a board",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid gap-3 sm:grid-cols-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Name",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: fieldClass,
							value: name,
							onChange: (e) => setName(e.target.value)
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "What to search",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: fieldClass,
							value: hint,
							onChange: (e) => setHint(e.target.value)
						})
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					className: "mt-3",
					disabled: !name.trim(),
					onClick: () => {
						addPortal({
							id: newId(),
							name: name.trim(),
							queryHint: hint.trim() || name.trim(),
							enabled: true
						});
						setName("");
						setHint("");
					},
					children: "Add portal"
				})]
			})
		]
	});
}
function TemplatesView() {
	const templates = useDesk((s) => s.templates);
	const activeTemplateId = useDesk((s) => s.activeTemplateId);
	const addTemplate = useDesk((s) => s.addTemplate);
	const setActiveTemplate = useDesk((s) => s.setActiveTemplate);
	const [name, setName] = (0, import_react.useState)("");
	const [notes, setNotes] = (0, import_react.useState)("");
	const [kind, setKind] = (0, import_react.useState)("cv");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted",
					children: "/add-template"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-serif text-4xl font-medium tracking-tight",
					children: "Templates"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 max-w-xl text-sm text-muted",
					children: "The active CV template is passed into the draft. Layout still has to land at two pages for the CV and one for the letter."
				})
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "space-y-2",
				children: templates.map((template) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
					className: "rounded-xl border border-line bg-card p-4",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-start justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "font-medium",
							children: [
								template.name,
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-sm font-normal text-muted",
									children: template.kind
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted",
							children: template.notes
						})] }), template.kind === "cv" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							tone: template.id === activeTemplateId ? "primary" : "quiet",
							onClick: () => setActiveTemplate(template.id),
							children: template.id === activeTemplateId ? "Active" : "Use"
						}) : null]
					})
				}, template.id))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
				title: "Register a template",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-3 sm:grid-cols-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: "Name",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: fieldClass,
								value: name,
								onChange: (e) => setName(e.target.value)
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: "Kind",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								className: fieldClass,
								value: kind,
								onChange: (e) => setKind(e.target.value),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "cv",
									children: "CV"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "letter",
									children: "Cover letter"
								})]
							})
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-3",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: "Rules",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextArea, {
								value: notes,
								onChange: (e) => setNotes(e.target.value),
								placeholder: "Margins, sections, what must stay on page one."
							})
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						className: "mt-3",
						disabled: !name.trim(),
						onClick: () => {
							addTemplate({
								id: newId(),
								kind,
								name: name.trim(),
								notes: notes.trim()
							});
							setName("");
							setNotes("");
						},
						children: "Add template"
					})
				]
			})
		]
	});
}
function GmailView() {
	const applications = useDesk((s) => s.applications);
	const jobs = useDesk((s) => s.jobs);
	const patchApplication = useDesk((s) => s.patchApplication);
	const [mail, setMail] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)("");
	const [error, setError] = (0, import_react.useState)("");
	const [proposals, setProposals] = (0, import_react.useState)([]);
	const pipeline = (0, import_react.useMemo)(() => applications.map((application) => {
		const job = jobs.find((item) => item.id === application.jobId);
		return `${application.id} | ${job?.company ?? ""} | ${job?.title ?? ""} | ${application.status}`;
	}).join("\n"), [applications, jobs]);
	async function readMail() {
		setError("");
		setBusy("Reading the paste for status signals…");
		try {
			const result = await proposeFromMail({ data: {
				mail,
				pipeline
			} });
			if (!result.ok) {
				setError(result.error);
				return;
			}
			setProposals(result.proposals.flatMap((item) => item.status ? [{
				applicationId: item.applicationId,
				status: item.status,
				reason: item.reason
			}] : []));
			if (!result.proposals.length) setError("No company in your pipeline was mentioned.");
		} catch (err) {
			setError(err instanceof Error ? err.message : "Could not read the mail.");
		} finally {
			setBusy("");
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted",
					children: "/gmail-sync"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-serif text-4xl font-medium tracking-tight",
					children: "Mail signals"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 max-w-xl text-sm text-muted",
					children: "Paste subjects and snippets. The desk proposes a status change. Nothing updates until you accept it."
				})
			] }),
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Alert, {
				tone: "bad",
				children: error
			}) : null,
			busy ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Alert, { children: busy }) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextArea, {
				value: mail,
				onChange: (e) => setMail(e.target.value),
				placeholder: "Paste recruiter mail here."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				disabled: mail.trim().length < 20 || Boolean(busy),
				onClick: () => void readMail(),
				children: "Propose updates"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "space-y-2",
				children: proposals.map((item) => {
					const application = applications.find((row) => row.id === item.applicationId);
					const job = jobs.find((row) => row.id === application?.jobId);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "rounded-xl border border-line bg-card p-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "font-medium",
								children: [
									job?.company ?? item.applicationId,
									" → ",
									statusLabel(item.status)
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-muted",
								children: item.reason
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								className: "mt-2",
								tone: "quiet",
								disabled: !application,
								onClick: () => application && patchApplication(application.id, { status: item.status }),
								children: "Accept"
							})
						]
					}, `${item.applicationId}-${item.status}`);
				})
			})
		]
	});
}
function NotionView() {
	const jobs = useDesk((s) => s.jobs);
	const applications = useDesk((s) => s.applications);
	const [copied, setCopied] = (0, import_react.useState)(false);
	const markdown = [
		"# Pipeline",
		"",
		"| Company | Role | Status | Fit | Location |",
		"| --- | --- | --- | --- | --- |",
		...jobs.map((job) => {
			const application = applications.find((item) => item.jobId === job.id);
			const status = application ? statusLabel(application.status) : job.fit ? "Scored" : "Scraped";
			return `| ${job.company} | ${job.title} | ${status} | ${job.fit?.score ?? ""} | ${job.location} |`;
		})
	].join("\n");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted",
					children: "/notion-sync"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-serif text-4xl font-medium tracking-tight",
					children: "Notion export"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 max-w-xl text-sm text-muted",
					children: "A read-only table. Copy it into a Notion page. This desk does not write to your workspace."
				})
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				tone: "quiet",
				onClick: () => {
					navigator.clipboard.writeText(markdown).then(() => setCopied(true));
				},
				children: copied ? "Copied" : "Copy markdown"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("pre", {
				className: "overflow-x-auto rounded-xl border border-line bg-card p-4 text-sm leading-normal whitespace-pre-wrap",
				children: markdown
			})
		]
	});
}
function ScrapeView({ nav }) {
	const profile = useDesk((s) => s.profile);
	const jobs = useDesk((s) => s.jobs);
	const portals = useDesk((s) => s.portals);
	const addJob = useDesk((s) => s.addJob);
	const [query, setQuery] = (0, import_react.useState)(nav.q);
	const [busy, setBusy] = (0, import_react.useState)("");
	const [error, setError] = (0, import_react.useState)("");
	const [note, setNote] = (0, import_react.useState)("");
	const [manual, setManual] = (0, import_react.useState)({
		title: "",
		company: "",
		url: "",
		location: "",
		description: ""
	});
	async function scrape() {
		setError("");
		setNote("");
		if (!profileReady(profile)) {
			setError(`Finish setup first: ${profileGaps(profile).join(", ")}.`);
			return;
		}
		const enabled = portals.filter((portal) => portal.enabled);
		setBusy("Searching public pages. Listings without a real link are dropped.");
		try {
			const result = await scrapeMarket({ data: {
				profile: compactProfile(profile),
				query,
				portals: enabled.map((portal) => `${portal.name}: ${portal.queryHint}`)
			} });
			if (!result.ok) {
				setError(result.error);
				return;
			}
			const known = new Set(jobs.map((job) => job.url).filter(Boolean));
			let added = 0;
			for (const found of result.jobs) {
				if (known.has(found.url)) continue;
				known.add(found.url);
				addJob({
					id: newId(),
					...found,
					addedAt: (/* @__PURE__ */ new Date()).toISOString(),
					fit: null
				});
				added += 1;
			}
			setNote(result.jobs.length === 0 ? "No verifiable posting came back. Paste a listing below, or broaden the query." : `Kept ${added} new posting${added === 1 ? "" : "s"}. Duplicates were dropped.`);
		} catch (err) {
			setError(err instanceof Error ? err.message : "Search failed.");
		} finally {
			setBusy("");
		}
	}
	function addManual() {
		if (manual.description.trim().length < 40 || !manual.title.trim() || !manual.company.trim()) {
			setError("A manual posting needs a title, company, and the listing text.");
			return;
		}
		const id = newId();
		addJob({
			id,
			title: manual.title.trim(),
			company: manual.company.trim(),
			location: manual.location.trim(),
			workMode: "",
			url: manual.url.trim(),
			source: "Pasted",
			salary: "",
			posted: "",
			description: manual.description.trim(),
			addedAt: (/* @__PURE__ */ new Date()).toISOString(),
			fit: null
		});
		setManual({
			title: "",
			company: "",
			url: "",
			location: "",
			description: ""
		});
		setError("");
		nav.go("apply", id);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted",
					children: "/scrape"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-serif text-4xl font-medium tracking-tight",
					children: "Find postings"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 max-w-xl text-sm text-muted",
					children: "Search uses the enabled portals. A result without a real URL is discarded. You can also paste a listing yourself."
				})
			] }),
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Alert, {
				tone: "bad",
				children: error
			}) : null,
			busy ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Alert, { children: busy }) : null,
			note ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Alert, {
				tone: "good",
				children: note
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
				title: "Search",
				action: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					tone: "ghost",
					onClick: () => nav.go("portals"),
					children: "Portals"
				}),
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Query",
						hint: "Optional. Role, city, or a constraint.",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: fieldClass,
							value: query,
							onChange: (e) => setQuery(e.target.value),
							placeholder: "Senior designer, Toronto, hybrid"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-3 text-sm text-muted",
						children: ["On: ", portals.filter((portal) => portal.enabled).map((portal) => portal.name).join(", ") || "none"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						className: "mt-3",
						disabled: Boolean(busy),
						onClick: () => void scrape(),
						children: "Search"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
				title: "Paste a posting",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-3 sm:grid-cols-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "Title",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: fieldClass,
									value: manual.title,
									onChange: (e) => setManual({
										...manual,
										title: e.target.value
									})
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "Company",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: fieldClass,
									value: manual.company,
									onChange: (e) => setManual({
										...manual,
										company: e.target.value
									})
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "Location",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: fieldClass,
									value: manual.location,
									onChange: (e) => setManual({
										...manual,
										location: e.target.value
									})
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "URL",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: fieldClass,
									value: manual.url,
									onChange: (e) => setManual({
										...manual,
										url: e.target.value
									})
								})
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-3",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: "Listing text",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextArea, {
								value: manual.description,
								onChange: (e) => setManual({
									...manual,
									description: e.target.value
								})
							})
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						className: "mt-3",
						tone: "quiet",
						onClick: addManual,
						children: "Add and open in Apply"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "space-y-2",
				children: jobs.map((job) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => nav.go("apply", job.id),
					className: "flex w-full items-start gap-3 rounded-xl border border-line bg-card p-4 text-left",
					children: [job.fit ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Score, { value: job.fit.score }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "grid size-12 place-items-center text-xs text-muted",
						children: "New"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-medium",
						children: job.title
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "mt-1 block text-sm text-muted",
						children: [
							job.company,
							" · ",
							job.source,
							" ",
							job.fit ? "· scored" : ""
						]
					})] })]
				}) }, job.id))
			})
		]
	});
}
function RankView({ nav }) {
	const profile = useDesk((s) => s.profile);
	const jobs = useDesk((s) => s.jobs);
	const setFit = useDesk((s) => s.setFit);
	const [busy, setBusy] = (0, import_react.useState)("");
	const [error, setError] = (0, import_react.useState)("");
	const unscored = jobs.filter((job) => !job.fit);
	async function score() {
		setError("");
		if (!profileReady(profile)) {
			setError("Finish the profile before scoring.");
			return;
		}
		const batch = unscored.slice(0, 6);
		if (!batch.length) {
			setError("Every posting already has a score.");
			return;
		}
		setBusy(`Scoring ${batch.length} posting${batch.length === 1 ? "" : "s"}…`);
		try {
			const result = await rankJobs({ data: {
				profile: compactProfile(profile),
				jobs: batch.map((job) => ({
					id: job.id,
					title: job.title,
					company: job.company,
					location: job.location,
					description: job.description
				}))
			} });
			if (!result.ok) {
				setError(result.error);
				return;
			}
			for (const item of result.fits) setFit(item.id, item.fit);
		} catch (err) {
			setError(err instanceof Error ? err.message : "Scoring failed.");
		} finally {
			setBusy("");
		}
	}
	const ranked = [...jobs].sort((a, b) => (b.fit?.score ?? -1) - (a.fit?.score ?? -1));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted",
					children: "/rank"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-serif text-4xl font-medium tracking-tight",
					children: "Shortlist"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 max-w-xl text-sm text-muted",
					children: "Strong is 80 and above. Stretch is 62 to 79. Weak is 45 to 61. A missing required language is a reject even if the craft matches."
				})
			] }),
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Alert, {
				tone: "bad",
				children: error
			}) : null,
			busy ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Alert, { children: busy }) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				disabled: Boolean(busy) || unscored.length === 0,
				onClick: () => void score(),
				children: [
					"Score next ",
					Math.min(6, unscored.length) || 0,
					" unscored"
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "overflow-hidden rounded-xl border border-line",
				children: ranked.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
					className: "bg-card p-4 text-sm text-muted",
					children: "Nothing to rank yet."
				}) : ranked.map((job) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
					className: "border-b border-line bg-card last:border-b-0",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => nav.go("apply", job.id),
						className: "flex w-full items-start gap-3 p-4 text-left",
						children: [job.fit ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Score, { value: job.fit.score }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "grid size-12 place-items-center text-xs text-muted",
							children: "—"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "min-w-0",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-medium",
									children: job.company
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "ml-2 text-sm text-muted",
									children: job.title
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "mt-1 flex flex-wrap items-center gap-2 text-sm",
									children: [
										job.fit ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VerdictMark, { verdict: job.fit.verdict }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-muted",
											children: "Not scored"
										}),
										job.fit?.languageGate === "flag" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-warn",
											children: "Language flag"
										}) : null,
										job.fit?.languageGate === "reject" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-bad",
											children: "Language gate"
										}) : null
									]
								}),
								job.fit?.summary ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "mt-1 block text-sm leading-normal text-muted",
									children: job.fit.summary
								}) : null
							]
						})]
					})
				}, job.id))
			})
		]
	});
}
var STEPS = [
	{
		view: "setup",
		cmd: "/setup",
		text: "Build your profile from documents, a pasted CV, or an interview."
	},
	{
		view: "scrape",
		cmd: "/scrape",
		text: "Search public postings that match the profile, and drop anything you cannot verify."
	},
	{
		view: "rank",
		cmd: "/rank",
		text: "Batch-score a scrape into a shortlist."
	},
	{
		view: "apply",
		cmd: "/apply",
		text: "Evaluate fit, then draft, review, and check a tailored CV and cover letter."
	},
	{
		view: "interview",
		cmd: "/interview",
		text: "Build a stage-specific prep pack and run a mock."
	},
	{
		view: "outcome",
		cmd: "/outcome",
		text: "Record the result, keep what you sent, and draft a follow-up."
	}
];
function PipelineView({ nav }) {
	const profile = useDesk((s) => s.profile);
	const jobs = useDesk((s) => s.jobs);
	const applications = useDesk((s) => s.applications);
	const usingSample = useDesk((s) => s.usingSample);
	const loadSample = useDesk((s) => s.loadSample);
	const ready = profileReady(profile);
	const gaps = profileGaps(profile);
	const rows = jobs.map((job) => {
		return {
			job,
			application: applications.find((item) => item.jobId === job.id)
		};
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "max-w-2xl",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted",
						children: "Six commands"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "mt-1 font-serif text-4xl font-medium tracking-tight",
						children: "From an empty profile to a tracked result."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-3 max-w-xl text-base leading-normal text-muted",
						children: "The desk evaluates a posting, tailors a CV, writes the letter, and keeps a record. It does not invent employers, tools, or languages."
					})
				]
			}),
			usingSample ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Alert, {
				tone: "warn",
				children: "Sample candidate, Mara Ellison. Nothing here is your history. Reset when you want an empty desk."
			}) : null,
			!ready ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Alert, { children: [
				"Profile still needs ",
				gaps.join(", "),
				". You can open the sample desk to see a finished run, or start with /setup."
			] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Alert, {
				tone: "good",
				children: [
					profile.fullName,
					" · ",
					profile.targetRoles.join(", ") || profile.headline
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid gap-3 sm:grid-cols-2",
				children: STEPS.map((step, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => nav.go(step.view),
					className: "rounded-xl border border-line bg-card p-4 text-left transition-opacity duration-150 hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm tabular-nums text-muted",
							children: ["0", index + 1]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 font-medium",
							children: step.cmd
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-sm leading-normal text-muted",
							children: step.text
						})
					]
				}, step.cmd))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						tone: "quiet",
						onClick: () => loadSample(),
						children: "Open the sample desk"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						tone: "quiet",
						onClick: () => nav.go("report"),
						children: "/html-report"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						tone: "quiet",
						onClick: () => nav.go("upskill"),
						children: "/upskill"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-serif text-2xl font-medium",
				children: "Tracker"
			}), rows.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-muted",
				children: "No postings yet. Scrape a market, or paste one listing into Apply."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-3 overflow-hidden rounded-xl border border-line",
				children: rows.map(({ job, application }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
					className: "border-b border-line bg-card last:border-b-0",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => nav.go("apply", job.id),
						className: "flex w-full items-start gap-3 p-4 text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent",
						children: [job.fit ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Score, { value: job.fit.score }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "grid size-12 place-items-center text-xs text-muted",
							children: "—"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "min-w-0 flex-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "flex flex-wrap items-baseline gap-x-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-medium",
									children: job.company
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-sm text-muted",
									children: job.title
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "mt-1 flex flex-wrap gap-x-3 text-sm text-muted",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: job.location || "Location unknown" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: application ? statusLabel(application.status) : job.fit ? "Scored" : "Scraped" }),
									job.fit ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VerdictMark, { verdict: job.fit.verdict }) : null,
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "tabular-nums",
										children: format(new Date(job.addedAt), "d MMM")
									})
								]
							})]
						})]
					})
				}, job.id))
			})] })
		]
	});
}
var LEVELS = [
	"native",
	"fluent",
	"professional",
	"conversational",
	"basic"
];
var MODES = [
	"remote",
	"hybrid",
	"onsite"
];
function linesToSkills(value) {
	return value.split("\n").map((line) => line.trim()).filter(Boolean).map((line) => {
		const [name, ...rest] = line.split("|");
		return {
			name: name.trim(),
			evidence: rest.join("|").trim()
		};
	}).slice(0, 40);
}
function skillsToLines(skills) {
	return skills.map((skill) => skill.evidence ? `${skill.name} | ${skill.evidence}` : skill.name).join("\n");
}
function SetupView() {
	useDesk((s) => s.profile);
	const hydrated = useDesk((s) => s.hydrated);
	const setProfile = useDesk((s) => s.setProfile);
	const addDocument = useDesk((s) => s.addDocument);
	const [draft, setDraft] = (0, import_react.useState)(EMPTY_PROFILE);
	const [token, setToken] = (0, import_react.useState)(0);
	const [paste, setPaste] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)("");
	const [error, setError] = (0, import_react.useState)("");
	const [skillText, setSkillText] = (0, import_react.useState)("");
	const [expandText, setExpandText] = (0, import_react.useState)("");
	const [found, setFound] = (0, import_react.useState)([]);
	(0, import_react.useEffect)(() => {
		if (hydrated) {
			const profile = useDesk.getState().profile;
			setDraft(profile);
			setSkillText(skillsToLines(profile.skills));
		}
	}, [hydrated, token]);
	function patch(partial) {
		setDraft((current) => ({
			...current,
			...partial
		}));
	}
	async function structure() {
		setError("");
		setBusy("Reading the notes and keeping only what they support…");
		try {
			const result = await structureProfile({ data: {
				notes: paste,
				existing: compactProfile(draft)
			} });
			if (!result.ok) {
				setError(result.error);
				return;
			}
			const next = {
				...result.profile,
				documents: draft.documents
			};
			setProfile(next);
			addDocument("Pasted notes", paste);
			setToken((value) => value + 1);
		} catch (err) {
			setError(err instanceof Error ? err.message : "Could not structure the profile.");
		} finally {
			setBusy("");
		}
	}
	async function expand() {
		setError("");
		setBusy("Looking for competencies the text actually supports…");
		try {
			const result = await expandCompetencies({ data: { text: expandText } });
			if (!result.ok) {
				setError(result.error);
				return;
			}
			setFound(result.items);
			if (!result.items.length) setError("Nothing in that text was strong enough to add.");
		} catch (err) {
			setError(err instanceof Error ? err.message : "Could not read that text.");
		} finally {
			setBusy("");
		}
	}
	function addSkill(item) {
		setDraft((current) => {
			if (current.skills.some((skill) => skill.name.toLowerCase() === item.name.toLowerCase())) return current;
			return {
				...current,
				skills: [...current.skills, item]
			};
		});
	}
	function updateExperience(id, partial) {
		setDraft((current) => ({
			...current,
			experience: current.experience.map((role) => role.id === id ? {
				...role,
				...partial
			} : role)
		}));
	}
	const gaps = profileGaps(draft);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted",
					children: "/setup"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-serif text-4xl font-medium tracking-tight",
					children: "Profile"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 max-w-xl text-sm leading-normal text-muted",
					children: "Paste a CV, or fill the record yourself. A command sends this text to the model. It stays in this browser until then. Review every line before you rely on it."
				})
			] }),
			profileReady(draft) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Alert, {
				tone: "good",
				children: "Ready for scrape, rank, and apply."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Alert, { children: [
				"Still needed: ",
				gaps.join(", "),
				"."
			] }),
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Alert, {
				tone: "bad",
				children: error
			}) : null,
			busy ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Alert, { children: busy }) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
				title: "Paste a CV or notes",
				kicker: "Structure",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextArea, {
					value: paste,
					onChange: (event) => setPaste(event.target.value),
					placeholder: "Paste the CV, a LinkedIn about section, or rough notes. Dates and employers only."
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-3 flex flex-wrap gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						disabled: paste.trim().length < 40 || Boolean(busy),
						onClick: () => void structure(),
						children: "Structure profile"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						tone: "quiet",
						onClick: () => {
							setProfile(draft);
						},
						children: "Save edits"
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
				title: "The record",
				kicker: "Edit",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-3 sm:grid-cols-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "Name",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: fieldClass,
									value: draft.fullName,
									onChange: (e) => patch({ fullName: e.target.value })
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "Headline",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: fieldClass,
									value: draft.headline,
									onChange: (e) => patch({ headline: e.target.value })
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "Email",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: fieldClass,
									value: draft.email,
									onChange: (e) => patch({ email: e.target.value })
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "Phone",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: fieldClass,
									value: draft.phone,
									onChange: (e) => patch({ phone: e.target.value })
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "Location",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: fieldClass,
									value: draft.location,
									onChange: (e) => patch({ location: e.target.value })
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "Target roles",
								hint: "Comma separated",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: fieldClass,
									value: draft.targetRoles.join(", "),
									onChange: (e) => patch({ targetRoles: e.target.value.split(",").map((item) => item.trim()).filter(Boolean) })
								})
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-3",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: "Summary",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextArea, {
								className: "min-h-24",
								value: draft.summary,
								onChange: (e) => patch({ summary: e.target.value })
							})
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mb-2 text-sm font-medium",
							children: "Work mode"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex flex-wrap gap-2",
							children: MODES.map((mode) => {
								const on = draft.workModes.includes(mode);
								return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => patch({ workModes: on ? draft.workModes.filter((item) => item !== mode) : [...draft.workModes, mode] }),
									className: `min-h-11 rounded-md border px-3 text-sm ${on ? "border-accent bg-accent text-accent-fg" : "border-line bg-card"}`,
									children: mode
								}, mode);
							})
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-3 grid gap-3 sm:grid-cols-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: "Preferred locations",
							hint: "Comma separated",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: fieldClass,
								value: draft.locations.join(", "),
								onChange: (e) => patch({ locations: e.target.value.split(",").map((item) => item.trim()).filter(Boolean) })
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: "Compensation note",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: fieldClass,
								value: draft.salaryNote,
								onChange: (e) => patch({ salaryNote: e.target.value })
							})
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-4 space-y-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm font-medium",
									children: "Languages"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									tone: "quiet",
									onClick: () => patch({ languages: [...draft.languages, {
										name: "",
										level: "professional"
									}] }),
									children: "Add language"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-muted",
								children: "A posting that requires a language you have not declared is a hard reject. A higher level than you declared is a flag, not a silent drop."
							}),
							draft.languages.map((language, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-[1fr_auto] gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: fieldClass,
									value: language.name,
									placeholder: "Language",
									onChange: (e) => patch({ languages: draft.languages.map((item, i) => i === index ? {
										...item,
										name: e.target.value
									} : item) })
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
									className: fieldClass,
									value: language.level,
									onChange: (e) => patch({ languages: draft.languages.map((item, i) => i === index ? {
										...item,
										level: e.target.value
									} : item) }),
									children: LEVELS.map((level) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: level,
										children: level
									}, level))
								})]
							}, `${language.name}-${index}`))
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-4",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: "Skills",
							hint: "One per line. Name | evidence you can defend.",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextArea, {
								className: "min-h-28",
								value: skillText,
								onChange: (e) => {
									setSkillText(e.target.value);
									patch({ skills: linesToSkills(e.target.value) });
								}
							})
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-4 space-y-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm font-medium",
								children: "Experience"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								tone: "quiet",
								onClick: () => patch({ experience: [...draft.experience, {
									id: newId(),
									company: "",
									title: "",
									location: "",
									start: "",
									end: "",
									bullets: []
								}] }),
								children: "Add role"
							})]
						}), draft.experience.map((role) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-lg border border-line p-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid gap-2 sm:grid-cols-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											className: fieldClass,
											placeholder: "Company",
											value: role.company,
											onChange: (e) => updateExperience(role.id, { company: e.target.value })
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											className: fieldClass,
											placeholder: "Title",
											value: role.title,
											onChange: (e) => updateExperience(role.id, { title: e.target.value })
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											className: fieldClass,
											placeholder: "Start",
											value: role.start,
											onChange: (e) => updateExperience(role.id, { start: e.target.value })
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											className: fieldClass,
											placeholder: "End",
											value: role.end,
											onChange: (e) => updateExperience(role.id, { end: e.target.value })
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
									className: `${fieldClass} mt-2 min-h-24`,
									placeholder: "One bullet per line",
									value: role.bullets.join("\n"),
									onChange: (e) => updateExperience(role.id, { bullets: e.target.value.split("\n") })
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "mt-2 text-sm text-bad",
									onClick: () => patch({ experience: draft.experience.filter((item) => item.id !== role.id) }),
									children: "Remove role"
								})
							]
						}, role.id))]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-4",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: "Deal-breakers",
							hint: "Comma separated",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: fieldClass,
								value: draft.dealBreakers.join(", "),
								onChange: (e) => patch({ dealBreakers: e.target.value.split(",").map((item) => item.trim()).filter(Boolean) })
							})
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-4",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							onClick: () => {
								setProfile(draft);
							},
							children: "Save profile"
						})
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
				title: "Expand from a syllabus or public profile",
				kicker: "/expand",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextArea, {
						value: expandText,
						onChange: (e) => setExpandText(e.target.value),
						placeholder: "Paste a course outline or a public bio. Only supported lines can be added."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						className: "mt-3",
						tone: "quiet",
						disabled: expandText.trim().length < 40 || Boolean(busy),
						onClick: () => void expand(),
						children: "Find evidenced competencies"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "mt-3 space-y-2",
						children: found.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "rounded-md border border-line p-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "font-medium",
									children: item.name
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm text-muted",
									children: item.evidence
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									className: "mt-2",
									tone: "quiet",
									onClick: () => addSkill(item),
									children: "Add to skills"
								})
							]
						}, item.name))
					})
				]
			})
		]
	});
}
var NAV = [
	{
		view: "pipeline",
		label: "Pipeline",
		icon: LayoutDashboard
	},
	{
		view: "setup",
		label: "Setup",
		icon: UserRound
	},
	{
		view: "scrape",
		label: "Scrape",
		icon: Search
	},
	{
		view: "rank",
		label: "Rank",
		icon: ListOrdered
	},
	{
		view: "apply",
		label: "Apply",
		icon: FileText
	},
	{
		view: "interview",
		label: "Interview",
		icon: MessagesSquare
	},
	{
		view: "outcome",
		label: "Outcome",
		icon: Flag
	},
	{
		view: "upskill",
		label: "Upskill",
		icon: GraduationCap
	}
];
var MORE = [
	{
		view: "report",
		label: "Report"
	},
	{
		view: "portals",
		label: "Portals"
	},
	{
		view: "templates",
		label: "Templates"
	},
	{
		view: "ats",
		label: "ATS"
	},
	{
		view: "gmail",
		label: "Mail"
	},
	{
		view: "notion",
		label: "Notion"
	},
	{
		view: "expand",
		label: "Expand"
	}
];
var COMMANDS = [
	{
		cmd: "/setup",
		view: "setup",
		blurb: "Build your profile from a CV, notes, or the record"
	},
	{
		cmd: "/scrape",
		view: "scrape",
		blurb: "Search portals for postings you can verify"
	},
	{
		cmd: "/rank",
		view: "rank",
		blurb: "Batch-score a scrape into a shortlist"
	},
	{
		cmd: "/apply",
		view: "apply",
		blurb: "Evaluate fit, then draft and review"
	},
	{
		cmd: "/ats",
		view: "ats",
		blurb: "Check parse, headings, and posting words without stuffing"
	},
	{
		cmd: "/interview",
		view: "interview",
		blurb: "Stage prep and a mock"
	},
	{
		cmd: "/outcome",
		view: "outcome",
		blurb: "Record the result and draft a follow-up"
	},
	{
		cmd: "/upskill",
		view: "upskill",
		blurb: "A plan for gaps that showed up"
	},
	{
		cmd: "/html-report",
		view: "report",
		blurb: "Printable dashboard of packets"
	},
	{
		cmd: "/gmail-sync",
		view: "gmail",
		blurb: "Propose status updates from pasted mail"
	},
	{
		cmd: "/notion-sync",
		view: "notion",
		blurb: "Copy a read-only pipeline table"
	},
	{
		cmd: "/expand",
		view: "expand",
		blurb: "Add competencies a source actually supports"
	},
	{
		cmd: "/add-portal",
		view: "portals",
		blurb: "Register a job board"
	},
	{
		cmd: "/add-template",
		view: "templates",
		blurb: "Register a CV or letter template"
	},
	{
		cmd: "/reset",
		view: "pipeline",
		blurb: "Wipe the profile or the whole desk"
	}
];
function Desk() {
	const search = Route.useSearch();
	const navigate = useNavigate({ from: "/" });
	const profile = useDesk((s) => s.profile);
	const setHydrated = useDesk((s) => s.setHydrated);
	const resetAll = useDesk((s) => s.resetAll);
	const resetProfile = useDesk((s) => s.resetProfile);
	const [command, setCommand] = (0, import_react.useState)("");
	const [open, setOpen] = (0, import_react.useState)(false);
	const [resetOpen, setResetOpen] = (0, import_react.useState)(false);
	const inputRef = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		Promise.resolve(useDesk.persist.rehydrate()).finally(() => setHydrated(true));
	}, [setHydrated]);
	(0, import_react.useEffect)(() => {
		const onKey = (event) => {
			const target = event.target;
			if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)) return;
			if (event.key === "/") {
				event.preventDefault();
				inputRef.current?.focus();
			}
		};
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, []);
	const nav = (0, import_react.useMemo)(() => ({
		view: search.view,
		job: search.job,
		q: search.q,
		go: (view, job = "", q = "") => {
			navigate({ search: {
				view,
				job,
				q
			} });
		}
	}), [
		navigate,
		search.job,
		search.q,
		search.view
	]);
	const matches = COMMANDS.filter((item) => item.cmd.startsWith(command.trim().split(/\s+/)[0]?.toLowerCase() || "/"));
	function runCommand(value) {
		const text = value.trim();
		if (!text) return;
		const [head, ...rest] = text.split(/\s+/);
		const cmd = head.toLowerCase();
		const found = COMMANDS.find((item) => item.cmd === cmd);
		if (!found) return;
		setCommand("");
		setOpen(false);
		if (cmd === "/reset") {
			setResetOpen(true);
			return;
		}
		nav.go(found.view, search.job && (found.view === "apply" || found.view === "ats") ? search.job : "", cmd === "/scrape" ? rest.join(" ") : "");
	}
	const view = search.view === "expand" ? "setup" : search.view;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-dvh bg-paper text-ink",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "no-print sticky top-0 z-20 border-b border-line bg-paper",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => nav.go("pipeline"),
						className: "text-left",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-serif text-xl font-medium tracking-tight",
							children: "AI Job Search"
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "hidden text-sm text-muted sm:block",
						children: profileReady(profile) ? profile.fullName : "No profile yet"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
					className: "flex gap-1 overflow-x-auto px-3 pb-2 md:hidden",
					children: NAV.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => nav.go(item.view),
						className: `min-h-11 shrink-0 rounded-md px-3 text-sm ${search.view === item.view ? "bg-accent text-accent-fg" : "text-ink"}`,
						children: item.label
					}, item.view))
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mx-auto grid max-w-6xl md:grid-cols-[200px_minmax(0,1fr)]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("aside", {
					className: "no-print hidden px-3 py-6 md:block",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", {
						className: "sticky top-24 space-y-1",
						children: [NAV.map((item) => {
							const Icon = item.icon;
							const active = search.view === item.view;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => nav.go(item.view),
								className: `flex min-h-11 w-full items-center gap-2 rounded-md px-2 text-left text-sm ${active ? "bg-accent text-accent-fg" : "hover:bg-chip"}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
									className: "size-4",
									"aria-hidden": "true"
								}), item.label]
							}, item.view);
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "pt-4",
							children: MORE.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => nav.go(item.view),
								className: `flex min-h-11 w-full items-center rounded-md px-2 text-left text-sm ${search.view === item.view ? "bg-chip font-medium" : "text-muted hover:bg-chip hover:text-ink"}`,
								children: item.label
							}, item.view))
						})]
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
					className: "min-w-0 px-4 py-6 pb-40 md:px-6",
					children: [
						view === "pipeline" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PipelineView, { nav }) : null,
						view === "setup" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SetupView, {}) : null,
						view === "scrape" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScrapeView, { nav }) : null,
						view === "rank" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RankView, { nav }) : null,
						view === "apply" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ApplyView, { nav }) : null,
						view === "ats" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AtsView, { nav }) : null,
						view === "interview" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(InterviewView, { nav }) : null,
						view === "outcome" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OutcomeView, {}) : null,
						view === "upskill" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UpskillView, {}) : null,
						view === "report" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReportView, {}) : null,
						view === "portals" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PortalsView, {}) : null,
						view === "templates" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TemplatesView, {}) : null,
						view === "gmail" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GmailView, {}) : null,
						view === "notion" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NotionView, {}) : null
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("form", {
				className: "no-print fixed inset-x-0 bottom-0 z-30 border-t border-line bg-paper",
				onSubmit: (event) => {
					event.preventDefault();
					if (!command.trim()) return;
					runCommand(command);
				},
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mx-auto max-w-6xl px-4 py-3",
					children: [open && command.startsWith("/") ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "mb-2 max-h-52 overflow-auto rounded-lg border border-line bg-card",
						children: matches.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							className: "flex min-h-11 w-full items-baseline gap-3 px-3 text-left text-sm hover:bg-chip",
							onClick: () => runCommand(item.cmd),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-medium",
								children: item.cmd
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-muted",
								children: item.blurb
							})]
						}) }, item.cmd))
					}) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "sr-only",
								htmlFor: "command",
								children: "Command"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								id: "command",
								ref: inputRef,
								value: command,
								onChange: (event) => {
									setCommand(event.target.value);
									setOpen(true);
								},
								onFocus: () => setOpen(true),
								placeholder: "Type / for commands",
								className: "min-h-11 min-w-0 flex-1 rounded-md border border-line bg-card px-3 text-base outline-none focus-visible:border-accent"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								type: "submit",
								children: "Run"
							})
						]
					})]
				})
			}),
			resetOpen ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "no-print fixed inset-0 z-40 grid place-items-end bg-ink/30 p-4 sm:place-items-center",
				role: "presentation",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					role: "alertdialog",
					"aria-labelledby": "reset-title",
					className: "w-full max-w-md rounded-xl border border-line bg-card p-5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							id: "reset-title",
							className: "font-serif text-2xl font-medium",
							children: "Starting over"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 text-sm text-muted",
							children: "Profile data lives in this browser. Wiping it cannot be undone."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-4 flex flex-wrap gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									tone: "quiet",
									onClick: () => {
										resetProfile();
										setResetOpen(false);
										nav.go("setup");
									},
									children: "Wipe profile only"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									onClick: () => {
										resetAll();
										setResetOpen(false);
										nav.go("pipeline");
									},
									children: "Wipe everything"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									tone: "ghost",
									onClick: () => setResetOpen(false),
									children: "Cancel"
								})
							]
						})
					]
				})
			}) : null
		]
	});
}
//#endregion
export { Desk as component };

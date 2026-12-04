//#region node_modules/.nitro/vite/services/ssr/assets/types-DwdzGCDf.js
var VIEWS = [
	"pipeline",
	"setup",
	"scrape",
	"rank",
	"apply",
	"ats",
	"interview",
	"outcome",
	"upskill",
	"report",
	"portals",
	"templates",
	"gmail",
	"notion",
	"expand"
];
var EMPTY_PROFILE = {
	fullName: "",
	headline: "",
	email: "",
	phone: "",
	location: "",
	links: [],
	summary: "",
	targetRoles: [],
	workModes: [],
	locations: [],
	salaryNote: "",
	languages: [],
	skills: [],
	experience: [],
	education: [],
	dealBreakers: [],
	documents: []
};
var INTERVIEW_STAGES = [
	"Recruiter screen",
	"Hiring manager",
	"Portfolio or technical",
	"Panel",
	"Final"
];
function isView(value) {
	return typeof value === "string" && VIEWS.includes(value);
}
function profileReady(profile) {
	return Boolean(profile.fullName.trim() && profile.email.trim() && profile.summary.trim() && profile.targetRoles.length > 0 && profile.languages.length > 0 && profile.skills.length > 0 && profile.experience.length > 0);
}
function profileGaps(profile) {
	const gaps = [];
	if (!profile.fullName.trim()) gaps.push("your name");
	if (!profile.email.trim()) gaps.push("an email address");
	if (!profile.summary.trim()) gaps.push("a short summary of real experience");
	if (!profile.targetRoles.length) gaps.push("at least one target role");
	if (!profile.languages.length) gaps.push("every language you work in, with a level");
	if (!profile.skills.length) gaps.push("skills you can defend");
	if (!profile.experience.length) gaps.push("at least one role");
	return gaps;
}
function newId() {
	return crypto.randomUUID();
}
//#endregion
export { profileGaps as a, newId as i, INTERVIEW_STAGES as n, profileReady as o, isView as r, EMPTY_PROFILE as t };

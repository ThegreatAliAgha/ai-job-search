export const VIEWS = [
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
  "expand",
] as const;

export type ViewId = (typeof VIEWS)[number];

export type LanguageLevel =
  | "native"
  | "fluent"
  | "professional"
  | "conversational"
  | "basic";

export type WorkMode = "remote" | "hybrid" | "onsite";

export type Verdict = "strong" | "stretch" | "weak" | "reject";

export type LanguageGate = "pass" | "flag" | "reject";

export type AppStatus =
  | "ready"
  | "sent"
  | "interviewing"
  | "offer"
  | "rejected"
  | "withdrawn"
  | "no-response";

export type Experience = {
  id: string;
  company: string;
  title: string;
  location: string;
  start: string;
  end: string;
  bullets: string[];
};

export type Education = {
  id: string;
  school: string;
  credential: string;
  year: string;
  notes: string;
};

export type Skill = {
  name: string;
  evidence: string;
};

export type Language = {
  name: string;
  level: LanguageLevel;
};

export type ProfileDoc = {
  id: string;
  label: string;
  text: string;
};

export type Profile = {
  fullName: string;
  headline: string;
  email: string;
  phone: string;
  location: string;
  links: { label: string; url: string }[];
  summary: string;
  targetRoles: string[];
  workModes: WorkMode[];
  locations: string[];
  salaryNote: string;
  languages: Language[];
  skills: Skill[];
  experience: Experience[];
  education: Education[];
  dealBreakers: string[];
  documents: ProfileDoc[];
};

export type FitDimension = {
  key: "skills" | "experience" | "culture" | "location" | "career" | "compensation";
  label: string;
  score: number;
  note: string;
};

export type FitGap = {
  keyword: string;
  supported: boolean;
  note: string;
};

export type Fit = {
  score: number;
  verdict: Verdict;
  languageGate: LanguageGate;
  languageNote: string;
  dimensions: FitDimension[];
  strengths: string[];
  gaps: FitGap[];
  summary: string;
};

export type Job = {
  id: string;
  title: string;
  company: string;
  location: string;
  workMode: string;
  url: string;
  source: string;
  salary: string;
  posted: string;
  description: string;
  addedAt: string;
  fit: Fit | null;
};

export type TailoredRole = {
  company: string;
  title: string;
  dates: string;
  bullets: string[];
};

export type Reviewer = {
  companyNotes: string[];
  critiques: string[];
  changes: string[];
};

export type AtsReport = {
  contactOk: boolean;
  readingOrderOk: boolean;
  issues: string[];
  covered: string[];
  gaps: string[];
  stuffed: string[];
  score: number;
};

export type CheckItem = {
  label: string;
  ok: boolean;
  detail: string;
};

export type LayoutReport = {
  cvPages: number;
  letterPages: number;
  cvWords: number;
  letterWords: number;
  notes: string[];
};

export type Application = {
  id: string;
  jobId: string;
  createdAt: string;
  updatedAt: string;
  status: AppStatus;
  templateId: string;
  cv: {
    headline: string;
    summary: string;
    experience: TailoredRole[];
    education: string[];
    skills: string[];
  };
  coverLetter: string;
  reviewer: Reviewer;
  ats: AtsReport;
  checklist: CheckItem[];
  layout: LayoutReport;
  latexCv: string;
  latexLetter: string;
  sentAt: string | null;
  outcomeNote: string;
  followUpSubject: string;
  followUpBody: string;
};

export type InterviewTurn = {
  role: "interviewer" | "you";
  text: string;
  coach?: string;
};

export type InterviewSession = {
  id: string;
  jobId: string;
  stage: string;
  brief: string;
  questions: { q: string; why: string; story: string }[];
  company: string[];
  messages: InterviewTurn[];
};

export type Portal = {
  id: string;
  name: string;
  queryHint: string;
  enabled: boolean;
};

export type Template = {
  id: string;
  kind: "cv" | "letter";
  name: string;
  notes: string;
};

export type UpskillPlan = {
  generatedAt: string;
  gaps: { skill: string; why: string; plan: string }[];
  weeks: { week: string; focus: string; actions: string[] }[];
};

export type Proposal = {
  id: string;
  applicationId: string;
  company: string;
  status: AppStatus;
  reason: string;
};

export const EMPTY_PROFILE: Profile = {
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
  documents: [],
};

export const INTERVIEW_STAGES = [
  "Recruiter screen",
  "Hiring manager",
  "Portfolio or technical",
  "Panel",
  "Final",
] as const;

export function isView(value: unknown): value is ViewId {
  return typeof value === "string" && (VIEWS as readonly string[]).includes(value);
}

export function profileReady(profile: Profile): boolean {
  return Boolean(
    profile.fullName.trim() &&
      profile.email.trim() &&
      profile.summary.trim() &&
      profile.targetRoles.length > 0 &&
      profile.languages.length > 0 &&
      profile.skills.length > 0 &&
      profile.experience.length > 0,
  );
}

export function profileGaps(profile: Profile): string[] {
  const gaps: string[] = [];
  if (!profile.fullName.trim()) gaps.push("your name");
  if (!profile.email.trim()) gaps.push("an email address");
  if (!profile.summary.trim()) gaps.push("a short summary of real experience");
  if (!profile.targetRoles.length) gaps.push("at least one target role");
  if (!profile.languages.length) gaps.push("every language you work in, with a level");
  if (!profile.skills.length) gaps.push("skills you can defend");
  if (!profile.experience.length) gaps.push("at least one role");
  return gaps;
}

export function newId(): string {
  return crypto.randomUUID();
}

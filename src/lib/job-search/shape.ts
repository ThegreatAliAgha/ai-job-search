import type {
  AppStatus,
  Fit,
  FitDimension,
  FitGap,
  Language,
  LanguageGate,
  LanguageLevel,
  Profile,
  Verdict,
  WorkMode,
} from "@/lib/job-search/types";
import { EMPTY_PROFILE, newId } from "@/lib/job-search/types";

export function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

export function str(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

export function strList(value: unknown, max = 16): string[] {
  if (!Array.isArray(value)) return [];
  return value.map(str).filter(Boolean).slice(0, max);
}

export function clampScore(value: unknown, fallback = 0): number {
  const n = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(0, Math.min(100, Math.round(n)));
}

const LEVELS: LanguageLevel[] = [
  "native",
  "fluent",
  "professional",
  "conversational",
  "basic",
];

const GATES: LanguageGate[] = ["pass", "flag", "reject"];

const DIM_KEYS: FitDimension["key"][] = [
  "skills",
  "experience",
  "culture",
  "location",
  "career",
  "compensation",
];

const DIM_LABELS: Record<FitDimension["key"], string> = {
  skills: "Skills",
  experience: "Experience",
  culture: "Culture",
  location: "Location",
  career: "Career alignment",
  compensation: "Compensation",
};

export function verdictFor(score: number, gate: LanguageGate): Verdict {
  if (gate === "reject") return "reject";
  if (score >= 80) return "strong";
  if (score >= 62) return "stretch";
  if (score >= 45) return "weak";
  return "reject";
}

export function normalizeFit(value: unknown): Fit {
  const raw = asRecord(value);
  const gate = GATES.includes(raw.languageGate as LanguageGate)
    ? (raw.languageGate as LanguageGate)
    : "pass";
  const score = clampScore(raw.score);
  const dimensions: FitDimension[] = DIM_KEYS.map((key) => {
    const found = Array.isArray(raw.dimensions)
      ? raw.dimensions.map(asRecord).find((d) => d.key === key)
      : undefined;
    return {
      key,
      label: DIM_LABELS[key],
      score: clampScore(found?.score),
      note: str(found?.note),
    };
  });
  const gaps: FitGap[] = Array.isArray(raw.gaps)
    ? raw.gaps
        .map(asRecord)
        .map((g) => ({
          keyword: str(g.keyword),
          supported: Boolean(g.supported),
          note: str(g.note),
        }))
        .filter((g) => g.keyword)
        .slice(0, 16)
    : [];
  return {
    score,
    verdict: verdictFor(score, gate),
    languageGate: gate,
    languageNote: str(raw.languageNote),
    dimensions,
    strengths: strList(raw.strengths, 8),
    gaps,
    summary: str(raw.summary),
  };
}

function normalizeLevel(value: unknown): LanguageLevel {
  const v = str(value).toLowerCase();
  return LEVELS.includes(v as LanguageLevel) ? (v as LanguageLevel) : "professional";
}

function normalizeModes(value: unknown): WorkMode[] {
  const allowed: WorkMode[] = ["remote", "hybrid", "onsite"];
  return strList(value, 4).flatMap((item) => {
    const v = item.toLowerCase() as WorkMode;
    return allowed.includes(v) ? [v] : [];
  });
}

export function normalizeProfile(value: unknown, fallback: Profile = EMPTY_PROFILE): Profile {
  const raw = asRecord(value);
  const experience = Array.isArray(raw.experience)
    ? raw.experience
        .map(asRecord)
        .map((role) => ({
          id: str(role.id) || newId(),
          company: str(role.company),
          title: str(role.title),
          location: str(role.location),
          start: str(role.start),
          end: str(role.end) || "Present",
          bullets: strList(role.bullets, 8),
        }))
        .filter((role) => role.company || role.title)
        .slice(0, 12)
    : fallback.experience;

  const skills = Array.isArray(raw.skills)
    ? raw.skills
        .map((item) => {
          if (typeof item === "string") return { name: item.trim(), evidence: "" };
          const rec = asRecord(item);
          return { name: str(rec.name), evidence: str(rec.evidence) };
        })
        .filter((item) => item.name)
        .slice(0, 40)
    : fallback.skills;

  const languages: Language[] = Array.isArray(raw.languages)
    ? raw.languages
        .map(asRecord)
        .map((item) => ({ name: str(item.name), level: normalizeLevel(item.level) }))
        .filter((item) => item.name)
        .slice(0, 12)
    : fallback.languages;

  const education = Array.isArray(raw.education)
    ? raw.education
        .map(asRecord)
        .map((item) => ({
          id: str(item.id) || newId(),
          school: str(item.school),
          credential: str(item.credential),
          year: str(item.year),
          notes: str(item.notes),
        }))
        .filter((item) => item.school || item.credential)
        .slice(0, 8)
    : fallback.education;

  const links = Array.isArray(raw.links)
    ? raw.links
        .map(asRecord)
        .map((item) => ({ label: str(item.label) || "Link", url: str(item.url) }))
        .filter((item) => item.url)
        .slice(0, 6)
    : fallback.links;

  return {
    fullName: str(raw.fullName) || fallback.fullName,
    headline: str(raw.headline) || fallback.headline,
    email: str(raw.email) || fallback.email,
    phone: str(raw.phone) || fallback.phone,
    location: str(raw.location) || fallback.location,
    links,
    summary: str(raw.summary) || fallback.summary,
    targetRoles: strList(raw.targetRoles, 8).length
      ? strList(raw.targetRoles, 8)
      : fallback.targetRoles,
    workModes: normalizeModes(raw.workModes).length
      ? normalizeModes(raw.workModes)
      : fallback.workModes,
    locations: strList(raw.locations, 8).length ? strList(raw.locations, 8) : fallback.locations,
    salaryNote: str(raw.salaryNote) || fallback.salaryNote,
    languages,
    skills,
    experience,
    education,
    dealBreakers: strList(raw.dealBreakers, 10).length
      ? strList(raw.dealBreakers, 10)
      : fallback.dealBreakers,
    documents: fallback.documents,
  };
}

const STATUSES: AppStatus[] = [
  "ready",
  "sent",
  "interviewing",
  "offer",
  "rejected",
  "withdrawn",
  "no-response",
];

export function normalizeStatus(value: unknown): AppStatus | null {
  return STATUSES.includes(value as AppStatus) ? (value as AppStatus) : null;
}

export function wordCount(text: string): number {
  const words = text.trim().split(/\s+/).filter(Boolean);
  return words.length;
}

export function estimateCvPages(words: number): number {
  if (words < 220) return 1;
  if (words <= 760) return 2;
  return Math.max(3, Math.ceil(words / 360));
}

export function estimateLetterPages(words: number): number {
  if (words <= 430) return 1;
  return Math.max(2, Math.ceil(words / 400));
}

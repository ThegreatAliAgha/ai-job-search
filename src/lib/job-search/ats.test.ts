import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { exploreAts, type AtsInput } from "./ats.ts";
import type { Profile } from "./types.ts";

const profile: Profile = {
  fullName: "Mara Ellison",
  headline: "Senior product designer",
  email: "mara.ellison@example.com",
  phone: "+1 416 555 0148",
  location: "Toronto, Ontario",
  links: [],
  summary: "Product designer. Led a design system and user research. WCAG checks on the component list.",
  targetRoles: ["Senior Product Designer"],
  workModes: ["hybrid"],
  locations: ["Toronto"],
  salaryNote: "",
  languages: [{ name: "English", level: "native" }],
  skills: [
    { name: "Design systems", evidence: "Owned the claims library." },
    { name: "Figma", evidence: "Daily file owner." },
    { name: "User research", evidence: "Monthly sessions with adjusters." },
  ],
  experience: [
    {
      id: "exp-1",
      company: "Northwind Mutual",
      title: "Senior Product Designer",
      location: "Toronto",
      start: "2021",
      end: "Present",
      bullets: ["Led the design system and cut duplicate components from 86 to 31."],
    },
  ],
  education: [],
  dealBreakers: [],
  documents: [],
};

const cvText = [
  profile.fullName,
  "Senior product designer · design systems",
  `${profile.email} · ${profile.phone} · Toronto`,
  "",
  "Owns design systems and research.",
  "",
  "Experience",
  "Senior Product Designer — Northwind Mutual (2021 — Present)",
  "• Led the design system used by four squads.",
  "",
  "Education",
  "OCAD University — BDes, 2016",
  "",
  "Skills",
  "Design systems, Figma, User research",
].join("\n");

function input(overrides: Partial<AtsInput> = {}): AtsInput {
  return {
    profile,
    posting:
      "We are hiring a senior product designer to own the design system. Required: Figma, design systems, user research. User research is weekly. Figma is daily.",
    jobTitle: "Senior Product Designer",
    cvText,
    dates: ["2021 — Present"],
    roleTitles: ["Senior Product Designer"],
    profileTitles: ["Senior Product Designer"],
    singleColumn: true,
    leftOut: ["motion design"],
    ...overrides,
  };
}

describe("exploreAts", () => {
  it("passes parse checks and treats a skills-only term as a note", () => {
    const report = exploreAts(input());
    const byId = Object.fromEntries(report.techniques.map((item) => [item.id, item]));
    assert.equal(byId["text-layer"].status, "pass");
    assert.equal(byId["contact-in-body"].status, "pass");
    assert.equal(byId["standard-headings"].status, "pass");
    assert.equal(byId["single-column"].status, "pass");
    assert.equal(byId["plain-dates"].status, "pass");
    assert.equal(byId["no-stuffing"].status, "pass");
    assert.match(byId["no-stuffing"].finding, /motion design/);
    assert.equal(byId["words-in-sentences"].status, "note");
    assert.match(byId["words-in-sentences"].finding, /Figma/);
    assert.equal(report.fixes, 0);
  });

  it("flags a missing email, a creative heading, a bad date, and a borrowed title", () => {
    const report = exploreAts(
      input({
        cvText: "Career journey\nJordan Lee\nDesigned motion systems.\n",
        dates: ["Summer — now"],
        roleTitles: ["Senior Product Designer"],
        profileTitles: ["Junior Designer"],
        singleColumn: false,
        leftOut: [],
      }),
    );
    const byId = Object.fromEntries(report.techniques.map((item) => [item.id, item]));
    assert.equal(byId["text-layer"].status, "fix");
    assert.equal(byId["standard-headings"].status, "fix");
    assert.equal(byId["plain-dates"].status, "fix");
    assert.equal(byId["single-column"].status, "fix");
    assert.equal(byId["title-honesty"].status, "fix");
  });

  it("asks for the posting acronym when the work is already on the profile", () => {
    const report = exploreAts(
      input({
        posting: "The advisor owns the OHS program. OHS leadership is required.",
        jobTitle: "Advisor",
        profile: {
          ...profile,
          skills: [{ name: "Occupational health and safety", evidence: "Inspections and incident reviews." }],
        },
        cvText: [
          profile.fullName,
          profile.email,
          profile.phone,
          "",
          "Experience",
          "Advisor — Plant (2021 — Present)",
          "• Ran the occupational health and safety program.",
          "",
          "Education",
          "BSc",
          "",
          "Skills",
          "Occupational health and safety",
        ].join("\n"),
        dates: ["2021 — Present"],
        roleTitles: ["Advisor"],
        profileTitles: ["Advisor"],
        leftOut: [],
      }),
    );
    const exact = report.techniques.find((item) => item.id === "exact-form");
    assert.equal(exact?.status, "fix");
    assert.match(exact?.finding ?? "", /OHS/);
  });

  it("does not tell you to invent a term the profile lacks", () => {
    const report = exploreAts(
      input({
        posting: "SQL is required. SQL is used weekly.",
        cvText: "",
        dates: [],
        roleTitles: [],
      }),
    );
    const words = report.techniques.find((item) => item.id === "words-in-sentences");
    assert.equal(words?.status, "note");
    assert.doesNotMatch(words?.finding ?? "", /SQL/);
    assert.equal(report.techniques.find((item) => item.id === "text-layer")?.status, "note");
  });
});

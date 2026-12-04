import { finishPacket, latexCv, latexLetter } from "@/lib/job-search/packet";
import type {
  Application,
  Fit,
  InterviewSession,
  Job,
  Portal,
  Profile,
  Template,
  UpskillPlan,
} from "@/lib/job-search/types";

const profile: Profile = {
  fullName: "Mara Ellison",
  headline: "Senior product designer",
  email: "mara.ellison@example.com",
  phone: "+1 416 555 0148",
  location: "Toronto, Ontario",
  links: [{ label: "Portfolio", url: "https://example.com/mara" }],
  summary:
    "Product designer with eight years shipping design systems and multi-step flows for regulated and marketplace products. Most recently led the claims design system at Northwind Mutual and mentored three designers.",
  targetRoles: ["Senior Product Designer", "Design Systems Lead"],
  workModes: ["hybrid", "remote"],
  locations: ["Toronto", "Canada remote"],
  salaryNote: "Targeting 140–160k CAD base. Will not anchor on a number the posting does not publish.",
  languages: [
    { name: "English", level: "native" },
    { name: "French", level: "professional" },
  ],
  skills: [
    { name: "Design systems", evidence: "Owned Northwind's claims components from 2022 to 2025." },
    { name: "Figma", evidence: "Daily file owner for the claims and billing libraries." },
    { name: "User research", evidence: "Ran monthly sessions with claims adjusters and members." },
    { name: "Prototyping", evidence: "Clickable flows used in usability tests before build." },
    { name: "Workshop facilitation", evidence: "Quarterly prioritisation workshops with product and engineering." },
    { name: "Accessibility", evidence: "Brought WCAG 2.2 AA into the component checklist." },
    { name: "Stakeholder management", evidence: "Presented design rationale to legal and claims ops." },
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
        "Mentored three product designers and set the critique agenda.",
      ],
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
        "Shipped a tracking view that reduced 'where is my load' tickets by 22% in one quarter.",
      ],
    },
    {
      id: "exp-kite",
      company: "Studio Kite",
      title: "Junior Designer",
      location: "Ottawa",
      start: "2016",
      end: "2018",
      bullets: [
        "Produced marketing sites and early product mockups for local software clients.",
        "Learned to write interface copy with the content lead on two retainers.",
      ],
    },
  ],
  education: [
    {
      id: "edu-ocad",
      school: "OCAD University",
      credential: "BDes, Digital Futures",
      year: "2016",
      notes: "",
    },
  ],
  dealBreakers: ["Unpaid trial projects", "Roles that cannot employ someone already based in Canada"],
  documents: [
    {
      id: "doc-sample",
      label: "Sample CV",
      text: "Seeded sample. Not a real person.",
    },
  ],
};

const fitClearmap: Fit = {
  score: 86,
  verdict: "strong",
  languageGate: "pass",
  languageNote: "English is required and declared native. French is an asset and declared professional.",
  dimensions: [
    { key: "skills", label: "Skills", score: 90, note: "Design systems, Figma, research, and accessibility are all evidenced." },
    { key: "experience", label: "Experience", score: 88, note: "Eight years, with system ownership in a regulated product." },
    { key: "culture", label: "Culture", score: 74, note: "Posting stresses pairing with engineering, which matches Northwind." },
    { key: "location", label: "Location", score: 92, note: "Toronto hybrid is inside the stated locations." },
    { key: "career", label: "Career alignment", score: 90, note: "Senior IC design systems is the stated target." },
    { key: "compensation", label: "Compensation", score: 70, note: "Posted range overlaps the target. No invented market data." },
  ],
  strengths: [
    "Direct design-system ownership",
    "Regulated-product context",
    "Bilingual English and French",
  ],
  gaps: [
    {
      keyword: "advanced motion design",
      supported: false,
      note: "The posting lists motion as a plus. The profile has no motion work. Leave it out.",
    },
  ],
  summary:
    "Strong match for a senior design-systems role in Toronto. Do not claim motion design.",
};

const fitFeld: Fit = {
  score: 34,
  verdict: "reject",
  languageGate: "reject",
  languageNote: "The posting requires German at C1. German is not declared at any level. Hard reject.",
  dimensions: [
    { key: "skills", label: "Skills", score: 60, note: "Craft overlaps, but the language bar fails first." },
    { key: "experience", label: "Experience", score: 55, note: "Manager scope is a stretch even before language." },
    { key: "culture", label: "Culture", score: 40, note: "Not assessed past the language gate." },
    { key: "location", label: "Location", score: 20, note: "Berlin onsite is outside stated locations." },
    { key: "career", label: "Career alignment", score: 30, note: "Management track was not requested." },
    { key: "compensation", label: "Compensation", score: 0, note: "No salary published. Nothing to benchmark." },
  ],
  strengths: ["Systems craft would transfer if the language bar were met"],
  gaps: [{ keyword: "German C1", supported: false, note: "Not on the profile. Do not imply it." }],
  summary: "Language gate rejects this posting. Do not draft.",
};

const fitLumen: Fit = {
  score: 71,
  verdict: "stretch",
  languageGate: "pass",
  languageNote: "English only. Declared native.",
  dimensions: [
    { key: "skills", label: "Skills", score: 68, note: "Product design matches. SQL analytics is a gap." },
    { key: "experience", label: "Experience", score: 80, note: "Level matches. Domain is logistics-adjacent via Harbor Lane." },
    { key: "culture", label: "Culture", score: 66, note: "Small team, broad scope." },
    { key: "location", label: "Location", score: 84, note: "Canada remote is acceptable." },
    { key: "career", label: "Career alignment", score: 64, note: "Less systems-focused than the target title." },
    { key: "compensation", label: "Compensation", score: 50, note: "No range posted. Do not invent one." },
  ],
  strengths: ["Marketplace and logistics exposure at Harbor Lane", "Research habit"],
  gaps: [
    {
      keyword: "SQL",
      supported: false,
      note: "Posting wants light analytics in SQL. Not in the profile. Name it as a gap.",
    },
  ],
  summary: "Worth a conversation if you want a broader product role. Do not add SQL to the CV.",
};

const fitPaper: Fit = {
  score: 48,
  verdict: "weak",
  languageGate: "pass",
  languageNote: "English. No second language required.",
  dimensions: [
    { key: "skills", label: "Skills", score: 42, note: "Brand and campaign craft dominate. Product systems are secondary." },
    { key: "experience", label: "Experience", score: 40, note: "They want a visual designer for campaigns, not a product IC." },
    { key: "culture", label: "Culture", score: 55, note: "Studio environment. Little evidence of product squads." },
    { key: "location", label: "Location", score: 90, note: "Toronto." },
    { key: "career", label: "Career alignment", score: 30, note: "Moves away from the stated target." },
    { key: "compensation", label: "Compensation", score: 35, note: "Posted band sits below the stated target." },
  ],
  strengths: ["Location is easy"],
  gaps: [{ keyword: "brand campaigns", supported: false, note: "Only early studio work. Do not inflate it into a campaign career." }],
  summary: "Weak career fit. Location is the only strong dimension.",
};

const jobs: Job[] = [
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
    fit: fitClearmap,
    description:
      "Clearmap builds mapping tools for municipal planners. We are hiring a senior product designer to own the design system and the planner workspace. You will pair with engineering, run research with city staff, and keep the component library accessible to WCAG 2.2 AA. Required: 6+ years product design, Figma, design systems ownership, user research. English required. French is an asset. Nice to have: advanced motion design. Hybrid in Toronto, two days on site. Base salary 145–165k CAD.",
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
    fit: fitFeld,
    description:
      "Feld & Co is a Berlin fintech. The design manager leads five designers and sits with the founders. German C1 is required for customer workshops and for writing in-product copy. English is used internally. Onsite in Berlin. We did not publish a salary.",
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
    fit: fitLumen,
    description:
      "Lumen Rail helps freight operators see delayed cars. The product designer owns the dispatcher console end to end. You will interview dispatchers, prototype in Figma, and answer basic usage questions with SQL. Required: product design, prototyping, user research. SQL for light analytics is required. English. Canada remote. Salary not listed.",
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
    fit: fitPaper,
    description:
      "Paperbound is a brand studio. The visual designer produces campaign concepts, packaging, and social art for consumer clients. Required: brand campaigns, typography, art direction. Product design is not the job. Onsite in Toronto. Salary 70–85k CAD.",
  },
];

const cv: Application["cv"] = {
  headline: "Senior product designer · design systems",
  summary:
    "Product designer with eight years on marketplace and regulated products. I lead design systems, research with the people who use the product, and partner with engineering on accessibility. At Northwind Mutual the claims library dropped from 86 components to 31, and first-notice-of-loss completion moved from 61 percent to 78 percent. I am looking for a senior individual contributor role that owns both a system and one primary workflow, in Toronto or remote across Canada.",
  experience: [
    {
      company: "Northwind Mutual",
      title: "Senior Product Designer",
      dates: "2021 — Present",
      bullets: [
        "Led the claims design system used by four squads and cut duplicate components from 86 to 31.",
        "Redesigned first-notice-of-loss; completion moved from 61% to 78% over two quarters.",
        "Put WCAG 2.2 AA checks on the component checklist and paired weekly with engineering on portal defects.",
        "Mentored three designers and ran the critique.",
      ],
    },
    {
      company: "Harbor Lane",
      title: "Product Designer",
      dates: "2018 — 2021",
      bullets: [
        "Designed bilingual English and French onboarding for a freight marketplace.",
        "Set a research cadence of six customer calls a month with ops and support.",
        "Shipped a tracking view that reduced 'where is my load' tickets by 22% in a quarter.",
      ],
    },
    {
      company: "Studio Kite",
      title: "Junior Designer",
      dates: "2016 — 2018",
      bullets: [
        "Produced early product mockups and marketing sites for local software clients.",
      ],
    },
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
    "French",
  ],
};

const coverLetter = `Dear Clearmap hiring team,

Your planner workspace is the kind of primary flow I want to own next. At Northwind Mutual I led the claims design system four squads shared, and I took first-notice-of-loss from 61% completion to 78%. The work was less about a new visual style and more about making a regulated task finishable.

I would start at Clearmap the same way: sit with the component library, pair with engineering on the accessibility defects that actually block planners, and run research with city staff before redrawing the workspace. French is an asset I already use at a professional level from Harbor Lane's bilingual marketplace. I will not pretend to advanced motion design. If motion becomes part of the system, I would learn it on the job rather than list it now.

The posted band of 145–165k CAD overlaps what I am targeting. I am based in Toronto and can be on site two days a week.

Sincerely,
Mara Ellison`;

const reviewer = {
  companyNotes: [
    "Clearmap's posting is about municipal planners, a design system, and WCAG 2.2 AA. Nothing else about the company was verified.",
    "Motion design is listed as nice to have. It is not on the profile.",
  ],
  critiques: [
    "The first draft mentioned motion prototyping. That line is not supported and was cut.",
    "The letter led with tools. It should lead with the workflow she would own.",
  ],
  changes: [
    "Removed the unsupported motion claim from the CV and the letter.",
    "Opened the letter on the planner workspace and the claims completion result.",
    "Left SQL and brand-campaign language out. They belong to other postings.",
  ],
};

const jobClearmap = jobs[0];
const packet = finishPacket({
  profile,
  job: jobClearmap,
  cv,
  coverLetter,
  reviewerChanges: reviewer.changes,
});

const application: Application = {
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
  followUpBody: "",
};

const interview: InterviewSession = {
  id: "int-clearmap",
  jobId: "job-clearmap",
  stage: "Hiring manager",
  brief:
    "They will test whether you have actually owned a system, and whether you notice the motion gap without stuffing it.",
  questions: [
    {
      q: "Tell me about a design system you owned, and what you refused to add.",
      why: "Ownership plus judgment. The component cut from 86 to 31 is the evidence.",
      story: "Northwind claims library. Name the constraint, the cut, and who used it.",
    },
    {
      q: "How would you approach the planner workspace in the first thirty days?",
      why: "Forward-looking. Research with city staff before redrawing.",
      story: "Library audit, accessibility defects, six staff sessions.",
    },
  ],
  company: ["Municipal planning tools.", "Hybrid Toronto.", "Do not invent headcount or funding."],
  messages: [
    {
      role: "interviewer",
      text: "Walk me through a system you owned. What did you cut, and why?",
    },
    {
      role: "you",
      text: "At Northwind I owned the claims library. We had 86 components and four squads inventing local ones. I cut it to 31 by merging duplicates and writing a checklist. The first-notice flow was the proof: completion went from 61% to 78%.",
    },
  ],
};

const upskill: UpskillPlan = {
  generatedAt: "2026-03-06T14:00:00.000Z",
  gaps: [
    {
      skill: "SQL for product questions",
      why: "Lumen Rail requires light analytics. It is not on the profile.",
      plan: "Learn just enough SQL to answer a usage question. Do not put it on the CV until you have done it on a real table.",
    },
    {
      skill: "Motion in product UI",
      why: "Clearmap lists it as a plus. There is no evidence yet.",
      plan: "One small prototype with a purpose, not a reel of decoration. Add it only after it ships or is tested.",
    },
  ],
  weeks: [
    {
      week: "Week 1",
      focus: "SQL basics on a public dataset",
      actions: ["SELECT, WHERE, GROUP BY", "Answer one question about a funnel", "Write down what you still cannot do"],
    },
    {
      week: "Week 2",
      focus: "A single motion study",
      actions: ["Prototype one transition that explains state", "Test it with two people", "Keep it off the CV unless the test taught you something you can defend"],
    },
  ],
};

export const SAMPLE_PORTALS: Portal[] = [
  { id: "careers", name: "Company career pages", queryHint: "official careers pages", enabled: true },
  { id: "greenhouse", name: "Greenhouse", queryHint: "boards.greenhouse.io", enabled: true },
  { id: "lever", name: "Lever", queryHint: "jobs.lever.co", enabled: true },
  { id: "indeed", name: "Indeed", queryHint: "public Indeed listings", enabled: false },
  { id: "linkedin", name: "LinkedIn", queryHint: "public LinkedIn listings only", enabled: false },
  { id: "wellfound", name: "Wellfound", queryHint: "wellfound.com", enabled: false },
];

export const SAMPLE_TEMPLATES: Template[] = [
  {
    id: "ats",
    kind: "cv",
    name: "ATS single column",
    notes: "One column. Contact details as literal text. No icons. Hold the CV to two pages.",
  },
  {
    id: "letter",
    kind: "letter",
    name: "One-page letter",
    notes: "Three short paragraphs, forward-looking, signature on page one.",
  },
];

export const sampleState = {
  usingSample: true,
  profile,
  jobs,
  applications: [application],
  interviews: [interview],
  portals: SAMPLE_PORTALS,
  templates: SAMPLE_TEMPLATES,
  activeTemplateId: "ats",
  upskill,
};

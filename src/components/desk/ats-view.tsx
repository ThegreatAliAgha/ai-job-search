import { useMemo, useState } from "react";
import { ATS_REJECTED, exploreAts, type AtsInput, type AtsStatus } from "@/lib/job-search/ats";
import { cvPlainText } from "@/lib/job-search/packet";
import { useDesk } from "@/lib/job-search/store";
import type { Application, Job, Profile } from "@/lib/job-search/types";
import type { DeskNav } from "@/components/desk/nav";
import { Panel, Button } from "@/components/desk/ui";
import { sampleState } from "@/lib/job-search/sample";

const STATUS_LABEL: Record<AtsStatus, string> = {
  pass: "Pass",
  fix: "Fix",
  note: "Note",
};

function statusClass(status: AtsStatus): string {
  if (status === "pass") return "text-good";
  if (status === "fix") return "text-bad";
  return "text-muted";
}

export function atsInput(profile: Profile, job: Job | null, application: Application | null, singleColumn: boolean): AtsInput {
  return {
    profile,
    posting: job?.description ?? "",
    jobTitle: job?.title ?? "",
    cvText: application ? cvPlainText(profile, application.cv) : "",
    dates: application?.cv.experience.map((role) => role.dates) ?? [],
    roleTitles: application?.cv.experience.map((role) => role.title) ?? [],
    profileTitles: profile.experience.map((role) => role.title),
    singleColumn,
    leftOut: job?.fit?.gaps.map((gap) => gap.keyword) ?? [],
  };
}

export function AtsPanel({ input, compact = false }: { input: AtsInput; compact?: boolean }) {
  const report = useMemo(() => exploreAts(input), [input]);
  const shown = compact ? report.techniques.filter((item) => item.status !== "pass") : report.techniques;
  const groups = [...new Set(shown.map((item) => item.group))];
  return (
    <div className="space-y-4">
      <p className="text-sm text-muted">
        {report.fixes} to fix · {report.notes} notes · {report.techniques.length - report.fixes - report.notes} passed.
        A parser stores the text it can extract. A recruiter searches that text. A person then reads the same file.
      </p>
      {groups.map((group) => (
        <div key={group}>
          <h3 className="text-sm font-medium">{group}</h3>
          <ul className="mt-2 space-y-3">
            {shown
              .filter((item) => item.group === group)
              .map((item) => (
                <li key={item.id}>
                  <p className="text-sm">
                    <span className={statusClass(item.status)}>{STATUS_LABEL[item.status]}</span>
                    <span className="ml-2 font-medium">{item.name}</span>
                  </p>
                  <p className="mt-0.5 text-sm">{item.finding}</p>
                  {compact ? null : <p className="mt-0.5 text-sm text-muted">{item.why}</p>}
                  <p className="mt-0.5 text-sm text-muted">{item.move}</p>
                </li>
              ))}
          </ul>
        </div>
      ))}
      {compact ? null : (
        <div>
          <h3 className="text-sm font-medium">Do not</h3>
          <ul className="mt-2 list-disc space-y-1 pl-4 text-sm text-muted">
            {ATS_REJECTED.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export function AtsView({ nav }: { nav: DeskNav }) {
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
  const [picked, setPicked] = useState(nav.job);
  const job =
    sourceJobs.find((item) => item.id === picked) ??
    sourceJobs.find((item) => item.id === nav.job) ??
    sourceJobs.find((item) => sourceApplications.some((app) => app.jobId === item.id)) ??
    sourceJobs[0] ??
    null;
  const application = sourceApplications.find((item) => item.jobId === job?.id) ?? null;
  const template = templates.find((item) => item.id === (application?.templateId || activeTemplateId));
  const singleColumn = !template || /one column|single/i.test(`${template.name} ${template.notes}`);
  const input = atsInput(sourceProfile, job, application, singleColumn);

  return (
    <div className="space-y-5">
      <div>
        <p className="text-sm text-muted">/ats</p>
        <h1 className="font-serif text-4xl font-medium tracking-tight">ATS techniques</h1>
        <p className="mt-2 max-w-xl text-sm text-muted">
          What still works is a file the parser can read, the posting’s words in a bullet you can defend, and no title you did not hold. Keyword stuffing is not one of the techniques.
        </p>
      </div>
      {sourceJobs.length ? (
        <div className="flex flex-wrap gap-2">
          {sourceJobs.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setPicked(item.id)}
              className={`min-h-11 rounded-md px-3 text-sm ${item.id === job?.id ? "bg-accent text-accent-fg" : "border border-line bg-card"}`}
            >
              {item.company}
            </button>
          ))}
        </div>
      ) : null}
      {demo ? (
        <p className="max-w-xl text-sm text-muted">
          This pass is Mara Ellison’s sample packet, not your file. Clearmap is the one with a drafted CV. Feld, Lumen, and Paperbound show the same rules before a draft exists.
        </p>
      ) : null}
      <Panel
        kicker={demo ? "Sample" : application ? "Against the packet" : job ? "No packet yet" : "Rules"}
        title={job ? `${job.title} · ${job.company}` : "How an ATS actually screens"}
        action={
          demo ? (
            <Button tone="quiet" onClick={() => loadSample()}>
              Use this sample
            </Button>
          ) : null
        }
      >
        <AtsPanel input={input} />
      </Panel>
    </div>
  );
}

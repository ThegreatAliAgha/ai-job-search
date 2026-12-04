import { format } from "date-fns";
import { Alert, Button, Score, statusLabel, VerdictMark } from "@/components/desk/ui";
import type { DeskNav } from "@/components/desk/nav";
import { useDesk } from "@/lib/job-search/store";
import { profileGaps, profileReady } from "@/lib/job-search/types";

const STEPS = [
  { view: "setup" as const, cmd: "/setup", text: "Build your profile from documents, a pasted CV, or an interview." },
  { view: "scrape" as const, cmd: "/scrape", text: "Search public postings that match the profile, and drop anything you cannot verify." },
  { view: "rank" as const, cmd: "/rank", text: "Batch-score a scrape into a shortlist." },
  { view: "apply" as const, cmd: "/apply", text: "Evaluate fit, then draft, review, and check a tailored CV and cover letter." },
  { view: "interview" as const, cmd: "/interview", text: "Build a stage-specific prep pack and run a mock." },
  { view: "outcome" as const, cmd: "/outcome", text: "Record the result, keep what you sent, and draft a follow-up." },
];

export function PipelineView({ nav }: { nav: DeskNav }) {
  const profile = useDesk((s) => s.profile);
  const jobs = useDesk((s) => s.jobs);
  const applications = useDesk((s) => s.applications);
  const usingSample = useDesk((s) => s.usingSample);
  const loadSample = useDesk((s) => s.loadSample);
  const ready = profileReady(profile);
  const gaps = profileGaps(profile);

  const rows = jobs.map((job) => {
    const application = applications.find((item) => item.jobId === job.id);
    return { job, application };
  });

  return (
    <div className="space-y-6">
      <div className="max-w-2xl">
        <p className="text-sm text-muted">Six commands</p>
        <h1 className="mt-1 font-serif text-4xl font-medium tracking-tight">From an empty profile to a tracked result.</h1>
        <p className="mt-3 max-w-xl text-base leading-normal text-muted">
          The desk evaluates a posting, tailors a CV, writes the letter, and keeps a record. It does not invent employers, tools, or languages.
        </p>
      </div>

      {usingSample ? (
        <Alert tone="warn">
          Sample candidate, Mara Ellison. Nothing here is your history. Reset when you want an empty desk.
        </Alert>
      ) : null}

      {!ready ? (
        <Alert>
          Profile still needs {gaps.join(", ")}. You can open the sample desk to see a finished run, or start with /setup.
        </Alert>
      ) : (
        <Alert tone="good">
          {profile.fullName} · {profile.targetRoles.join(", ") || profile.headline}
        </Alert>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        {STEPS.map((step, index) => (
          <button
            key={step.cmd}
            type="button"
            onClick={() => nav.go(step.view)}
            className="rounded-xl border border-line bg-card p-4 text-left transition-opacity duration-150 hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <p className="text-sm tabular-nums text-muted">0{index + 1}</p>
            <p className="mt-1 font-medium">{step.cmd}</p>
            <p className="mt-1 text-sm leading-normal text-muted">{step.text}</p>
          </button>
        ))}
      </div>

      <div className="flex flex-wrap gap-2">
        <Button tone="quiet" onClick={() => loadSample()}>
          Open the sample desk
        </Button>
        <Button tone="quiet" onClick={() => nav.go("report")}>
          /html-report
        </Button>
        <Button tone="quiet" onClick={() => nav.go("upskill")}>
          /upskill
        </Button>
      </div>

      <section>
        <h2 className="font-serif text-2xl font-medium">Tracker</h2>
        {rows.length === 0 ? (
          <p className="mt-2 text-sm text-muted">
            No postings yet. Scrape a market, or paste one listing into Apply.
          </p>
        ) : (
          <ul className="mt-3 overflow-hidden rounded-xl border border-line">
            {rows.map(({ job, application }) => (
              <li key={job.id} className="border-b border-line bg-card last:border-b-0">
                <button
                  type="button"
                  onClick={() => nav.go("apply", job.id)}
                  className="flex w-full items-start gap-3 p-4 text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent"
                >
                  {job.fit ? <Score value={job.fit.score} /> : <span className="grid size-12 place-items-center text-xs text-muted">—</span>}
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-baseline gap-x-2">
                      <span className="font-medium">{job.company}</span>
                      <span className="text-sm text-muted">{job.title}</span>
                    </span>
                    <span className="mt-1 flex flex-wrap gap-x-3 text-sm text-muted">
                      <span>{job.location || "Location unknown"}</span>
                      <span>{application ? statusLabel(application.status) : job.fit ? "Scored" : "Scraped"}</span>
                      {job.fit ? <VerdictMark verdict={job.fit.verdict} /> : null}
                      <span className="tabular-nums">{format(new Date(job.addedAt), "d MMM")}</span>
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

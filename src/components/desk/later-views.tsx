import { useMemo, useState } from "react";
import { format } from "date-fns";
import { CvSheet, LetterSheet } from "@/components/desk/packet-view";
import { Alert, Button, Field, Panel, TextArea, fieldClass, statusLabel } from "@/components/desk/ui";
import type { DeskNav } from "@/components/desk/nav";
import {
  buildInterview,
  compactProfile,
  draftFollowUp,
  mockTurn,
  planUpskill,
  proposeFromMail,
} from "@/lib/job-search/ai";
import { useDesk } from "@/lib/job-search/store";
import type { AppStatus } from "@/lib/job-search/types";
import { INTERVIEW_STAGES, newId, profileReady } from "@/lib/job-search/types";

const STATUSES: AppStatus[] = ["ready", "sent", "interviewing", "offer", "rejected", "withdrawn", "no-response"];

export function InterviewView({ nav }: { nav: DeskNav }) {
  const profile = useDesk((s) => s.profile);
  const jobs = useDesk((s) => s.jobs);
  const interviews = useDesk((s) => s.interviews);
  const saveInterview = useDesk((s) => s.saveInterview);
  const appendInterview = useDesk((s) => s.appendInterview);
  const [jobId, setJobId] = useState(nav.job || jobs[0]?.id || "");
  const [stage, setStage] = useState<string>(INTERVIEW_STAGES[1]);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [answer, setAnswer] = useState("");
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
      const result = await buildInterview({
        data: {
          profile: compactProfile(profile),
          posting: job.description,
          stage,
          company: job.company,
          title: job.title,
        },
      });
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
        messages: [{ role: "interviewer", text: result.opener }],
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
    appendInterview(session.id, [{ role: "you", text: said }]);
    setBusy("Interviewer is responding…");
    setError("");
    try {
      const result = await mockTurn({
        data: {
          profile: compactProfile(profile),
          stage,
          role: `${job.title} at ${job.company}`,
          answer: said,
          history: [...session.messages, { role: "you", text: said }],
        },
      });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      appendInterview(session.id, [
        { role: "interviewer", text: result.reply || "Say more about what you personally did.", coach: result.coach },
      ]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "The mock stalled.");
    } finally {
      setBusy("");
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <p className="text-sm text-muted">/interview</p>
        <h1 className="font-serif text-4xl font-medium tracking-tight">Interview</h1>
      </div>
      {error ? <Alert tone="bad">{error}</Alert> : null}
      {busy ? <Alert>{busy}</Alert> : null}
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Role">
          <select className={fieldClass} value={jobId} onChange={(e) => setJobId(e.target.value)}>
            <option value="">Select a posting</option>
            {jobs.map((item) => (
              <option key={item.id} value={item.id}>
                {item.company} — {item.title}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Stage">
          <select className={fieldClass} value={stage} onChange={(e) => setStage(e.target.value)}>
            {INTERVIEW_STAGES.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </Field>
      </div>
      <Button disabled={!job || Boolean(busy)} onClick={() => void build()}>
        Build prep pack
      </Button>
      {!jobs.length ? (
        <Button tone="quiet" onClick={() => nav.go("scrape")}>
          Add a posting first
        </Button>
      ) : null}
      {session ? (
        <div className="grid gap-4 lg:grid-cols-[1fr_1fr]">
          <Panel title={session.stage} kicker="Prep">
            <p className="text-sm leading-normal">{session.brief}</p>
            <ul className="mt-3 space-y-3">
              {session.questions.map((item) => (
                <li key={item.q}>
                  <p className="font-medium">{item.q}</p>
                  <p className="text-sm text-muted">{item.why}</p>
                  <p className="text-sm">Use: {item.story}</p>
                </li>
              ))}
            </ul>
            {session.company.length ? (
              <ul className="mt-3 list-disc pl-4 text-sm text-muted">
                {session.company.map((note) => (
                  <li key={note}>{note}</li>
                ))}
              </ul>
            ) : null}
          </Panel>
          <Panel title="Mock">
            <div className="space-y-3">
              {session.messages.map((message, index) => (
                <div key={`${message.role}-${index}`}>
                  <p className="text-sm font-medium">{message.role === "you" ? "You" : "Interviewer"}</p>
                  <p className="text-sm leading-normal">{message.text}</p>
                  {message.coach ? <p className="mt-1 text-sm text-muted">Coach: {message.coach}</p> : null}
                </div>
              ))}
            </div>
            <TextArea className="mt-3 min-h-24" value={answer} onChange={(e) => setAnswer(e.target.value)} placeholder="Your answer" />
            <Button className="mt-3" disabled={!answer.trim() || Boolean(busy)} onClick={() => void send()}>
              Send answer
            </Button>
          </Panel>
        </div>
      ) : null}
    </div>
  );
}

export function OutcomeView() {
  const applications = useDesk((s) => s.applications);
  const jobs = useDesk((s) => s.jobs);
  const profile = useDesk((s) => s.profile);
  const patchApplication = useDesk((s) => s.patchApplication);
  const [id, setId] = useState(applications[0]?.id ?? "");
  const application = applications.find((item) => item.id === id) ?? null;
  const job = jobs.find((item) => item.id === application?.jobId) ?? null;
  const [note, setNote] = useState("");
  const [status, setStatus] = useState<AppStatus>("sent");
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");

  async function followUp() {
    if (!application || !job) return;
    setBusy("Drafting a short follow-up…");
    setError("");
    try {
      const result = await draftFollowUp({
        data: {
          profileName: profile.fullName,
          company: job.company,
          title: job.title,
          status,
          note,
        },
      });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      patchApplication(application.id, {
        status,
        outcomeNote: note,
        followUpSubject: result.subject,
        followUpBody: result.body,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not draft the note.");
    } finally {
      setBusy("");
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <p className="text-sm text-muted">/outcome</p>
        <h1 className="font-serif text-4xl font-medium tracking-tight">Outcome</h1>
        <p className="mt-2 text-sm text-muted">Record what happened. The packet you sent stays attached.</p>
      </div>
      {error ? <Alert tone="bad">{error}</Alert> : null}
      {busy ? <Alert>{busy}</Alert> : null}
      {applications.length === 0 ? (
        <p className="text-sm text-muted">No drafted applications yet.</p>
      ) : (
        <>
          <Field label="Application">
            <select
              className={fieldClass}
              value={id}
              onChange={(e) => {
                setId(e.target.value);
                const next = applications.find((item) => item.id === e.target.value);
                if (next) {
                  setStatus(next.status);
                  setNote(next.outcomeNote);
                }
              }}
            >
              {applications.map((item) => {
                const match = jobs.find((jobItem) => jobItem.id === item.jobId);
                return (
                  <option key={item.id} value={item.id}>
                    {match?.company ?? "Unknown"} — {match?.title ?? "Role"}
                  </option>
                );
              })}
            </select>
          </Field>
          <Field label="Status">
            <select className={fieldClass} value={status} onChange={(e) => setStatus(e.target.value as AppStatus)}>
              {STATUSES.map((item) => (
                <option key={item} value={item}>
                  {statusLabel(item)}
                </option>
              ))}
            </select>
          </Field>
          <Field label="What happened">
            <TextArea value={note} onChange={(e) => setNote(e.target.value)} />
          </Field>
          <div className="flex flex-wrap gap-2">
            <Button
              tone="quiet"
              onClick={() => application && patchApplication(application.id, { status, outcomeNote: note })}
            >
              Save outcome
            </Button>
            <Button disabled={!application || Boolean(busy)} onClick={() => void followUp()}>
              Draft follow-up
            </Button>
          </div>
          {application?.followUpBody ? (
            <Panel title={application.followUpSubject || "Follow-up"}>
              <p className="whitespace-pre-wrap text-sm leading-normal">{application.followUpBody}</p>
            </Panel>
          ) : null}
        </>
      )}
    </div>
  );
}

export function UpskillView() {
  const profile = useDesk((s) => s.profile);
  const jobs = useDesk((s) => s.jobs);
  const upskill = useDesk((s) => s.upskill);
  const setUpskill = useDesk((s) => s.setUpskill);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const gapText = jobs
    .flatMap((job) => job.fit?.gaps.map((gap) => `${job.company}: ${gap.keyword} — ${gap.note}`) ?? [])
    .join("\n");

  async function build() {
    setError("");
    if (!gapText) {
      setError("Score a few postings first. The plan is built from gaps that actually showed up.");
      return;
    }
    setBusy("Mapping the gaps to a short plan…");
    try {
      const result = await planUpskill({
        data: { profile: compactProfile(profile), gaps: gapText },
      });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setUpskill({ generatedAt: new Date().toISOString(), gaps: result.gaps, weeks: result.weeks });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not build the plan.");
    } finally {
      setBusy("");
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <p className="text-sm text-muted">/upskill</p>
        <h1 className="font-serif text-4xl font-medium tracking-tight">Skill gaps</h1>
        <p className="mt-2 max-w-xl text-sm text-muted">
          A gap stays a gap until you have evidence. The plan will not tell you to paste a keyword onto the CV.
        </p>
      </div>
      {error ? <Alert tone="bad">{error}</Alert> : null}
      {busy ? <Alert>{busy}</Alert> : null}
      <Button disabled={Boolean(busy)} onClick={() => void build()}>
        Build a plan from scored gaps
      </Button>
      {upskill ? (
        <div className="grid gap-3 lg:grid-cols-2">
          <Panel title="Gaps" kicker={format(new Date(upskill.generatedAt), "d MMM yyyy")}>
            <ul className="space-y-3">
              {upskill.gaps.map((gap) => (
                <li key={gap.skill}>
                  <p className="font-medium">{gap.skill}</p>
                  <p className="text-sm text-muted">{gap.why}</p>
                  <p className="text-sm">{gap.plan}</p>
                </li>
              ))}
            </ul>
          </Panel>
          <Panel title="Two weeks">
            <ul className="space-y-3">
              {upskill.weeks.map((week) => (
                <li key={week.week}>
                  <p className="font-medium">{week.week}</p>
                  <p className="text-sm">{week.focus}</p>
                  <ul className="mt-1 list-disc pl-4 text-sm text-muted">
                    {week.actions.map((action) => (
                      <li key={action}>{action}</li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
          </Panel>
        </div>
      ) : null}
    </div>
  );
}

export function ReportView() {
  const profile = useDesk((s) => s.profile);
  const jobs = useDesk((s) => s.jobs);
  const applications = useDesk((s) => s.applications);
  return (
    <div className="space-y-5">
      <div className="no-print flex items-end justify-between gap-3">
        <div>
          <p className="text-sm text-muted">/html-report</p>
          <h1 className="font-serif text-4xl font-medium tracking-tight">Report</h1>
        </div>
        <Button tone="quiet" onClick={() => window.print()}>
          Print
        </Button>
      </div>
      <p className="text-sm text-muted">
        {profile.fullName || "No profile yet"} · {applications.length} packet{applications.length === 1 ? "" : "s"} ·{" "}
        {jobs.length} posting{jobs.length === 1 ? "" : "s"}
      </p>
      {applications.length === 0 ? <p className="text-sm text-muted">Nothing archived yet.</p> : null}
      {applications.map((application) => {
        const job = jobs.find((item) => item.id === application.jobId);
        return (
          <section key={application.id} className="space-y-3">
            <h2 className="font-serif text-2xl">
              {job?.company ?? "Company"} — {job?.title ?? "Role"}
            </h2>
            <p className="text-sm text-muted">
              {statusLabel(application.status)}
              {job?.fit ? ` · fit ${job.fit.score}` : ""} · updated {format(new Date(application.updatedAt), "d MMM yyyy")}
            </p>
            <div className="grid gap-4 lg:grid-cols-2">
              <CvSheet profile={profile} cv={application.cv} />
              <LetterSheet profile={profile} letter={application.coverLetter} />
            </div>
          </section>
        );
      })}
    </div>
  );
}

export function PortalsView() {
  const portals = useDesk((s) => s.portals);
  const togglePortal = useDesk((s) => s.togglePortal);
  const addPortal = useDesk((s) => s.addPortal);
  const [name, setName] = useState("");
  const [hint, setHint] = useState("");

  return (
    <div className="space-y-5">
      <div>
        <p className="text-sm text-muted">/add-portal</p>
        <h1 className="font-serif text-4xl font-medium tracking-tight">Portals</h1>
        <p className="mt-2 max-w-xl text-sm text-muted">
          Enabled boards are named in the search. Login-walled sites often return nothing, which is better than a fake listing.
        </p>
      </div>
      <ul className="space-y-2">
        {portals.map((portal) => (
          <li key={portal.id} className="flex items-center justify-between gap-3 rounded-xl border border-line bg-card p-4">
            <span>
              <span className="font-medium">{portal.name}</span>
              <span className="mt-1 block text-sm text-muted">{portal.queryHint}</span>
            </span>
            <Button tone={portal.enabled ? "primary" : "quiet"} onClick={() => togglePortal(portal.id)}>
              {portal.enabled ? "On" : "Off"}
            </Button>
          </li>
        ))}
      </ul>
      <Panel title="Add a board">
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Name">
            <input className={fieldClass} value={name} onChange={(e) => setName(e.target.value)} />
          </Field>
          <Field label="What to search">
            <input className={fieldClass} value={hint} onChange={(e) => setHint(e.target.value)} />
          </Field>
        </div>
        <Button
          className="mt-3"
          disabled={!name.trim()}
          onClick={() => {
            addPortal({ id: newId(), name: name.trim(), queryHint: hint.trim() || name.trim(), enabled: true });
            setName("");
            setHint("");
          }}
        >
          Add portal
        </Button>
      </Panel>
    </div>
  );
}

export function TemplatesView() {
  const templates = useDesk((s) => s.templates);
  const activeTemplateId = useDesk((s) => s.activeTemplateId);
  const addTemplate = useDesk((s) => s.addTemplate);
  const setActiveTemplate = useDesk((s) => s.setActiveTemplate);
  const [name, setName] = useState("");
  const [notes, setNotes] = useState("");
  const [kind, setKind] = useState<"cv" | "letter">("cv");

  return (
    <div className="space-y-5">
      <div>
        <p className="text-sm text-muted">/add-template</p>
        <h1 className="font-serif text-4xl font-medium tracking-tight">Templates</h1>
        <p className="mt-2 max-w-xl text-sm text-muted">
          The active CV template is passed into the draft. Layout still has to land at two pages for the CV and one for the letter.
        </p>
      </div>
      <ul className="space-y-2">
        {templates.map((template) => (
          <li key={template.id} className="rounded-xl border border-line bg-card p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-medium">
                  {template.name} <span className="text-sm font-normal text-muted">{template.kind}</span>
                </p>
                <p className="text-sm text-muted">{template.notes}</p>
              </div>
              {template.kind === "cv" ? (
                <Button
                  tone={template.id === activeTemplateId ? "primary" : "quiet"}
                  onClick={() => setActiveTemplate(template.id)}
                >
                  {template.id === activeTemplateId ? "Active" : "Use"}
                </Button>
              ) : null}
            </div>
          </li>
        ))}
      </ul>
      <Panel title="Register a template">
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Name">
            <input className={fieldClass} value={name} onChange={(e) => setName(e.target.value)} />
          </Field>
          <Field label="Kind">
            <select className={fieldClass} value={kind} onChange={(e) => setKind(e.target.value as "cv" | "letter")}>
              <option value="cv">CV</option>
              <option value="letter">Cover letter</option>
            </select>
          </Field>
        </div>
        <div className="mt-3">
          <Field label="Rules">
            <TextArea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Margins, sections, what must stay on page one." />
          </Field>
        </div>
        <Button
          className="mt-3"
          disabled={!name.trim()}
          onClick={() => {
            addTemplate({ id: newId(), kind, name: name.trim(), notes: notes.trim() });
            setName("");
            setNotes("");
          }}
        >
          Add template
        </Button>
      </Panel>
    </div>
  );
}

export function GmailView() {
  const applications = useDesk((s) => s.applications);
  const jobs = useDesk((s) => s.jobs);
  const patchApplication = useDesk((s) => s.patchApplication);
  const [mail, setMail] = useState("");
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [proposals, setProposals] = useState<{ applicationId: string; status: AppStatus; reason: string }[]>([]);

  const pipeline = useMemo(
    () =>
      applications
        .map((application) => {
          const job = jobs.find((item) => item.id === application.jobId);
          return `${application.id} | ${job?.company ?? ""} | ${job?.title ?? ""} | ${application.status}`;
        })
        .join("\n"),
    [applications, jobs],
  );

  async function readMail() {
    setError("");
    setBusy("Reading the paste for status signals…");
    try {
      const result = await proposeFromMail({ data: { mail, pipeline } });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setProposals(
        result.proposals.flatMap((item) =>
          item.status ? [{ applicationId: item.applicationId, status: item.status, reason: item.reason }] : [],
        ),
      );
      if (!result.proposals.length) setError("No company in your pipeline was mentioned.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not read the mail.");
    } finally {
      setBusy("");
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <p className="text-sm text-muted">/gmail-sync</p>
        <h1 className="font-serif text-4xl font-medium tracking-tight">Mail signals</h1>
        <p className="mt-2 max-w-xl text-sm text-muted">
          Paste subjects and snippets. The desk proposes a status change. Nothing updates until you accept it.
        </p>
      </div>
      {error ? <Alert tone="bad">{error}</Alert> : null}
      {busy ? <Alert>{busy}</Alert> : null}
      <TextArea value={mail} onChange={(e) => setMail(e.target.value)} placeholder="Paste recruiter mail here." />
      <Button disabled={mail.trim().length < 20 || Boolean(busy)} onClick={() => void readMail()}>
        Propose updates
      </Button>
      <ul className="space-y-2">
        {proposals.map((item) => {
          const application = applications.find((row) => row.id === item.applicationId);
          const job = jobs.find((row) => row.id === application?.jobId);
          return (
            <li key={`${item.applicationId}-${item.status}`} className="rounded-xl border border-line bg-card p-4">
              <p className="font-medium">
                {job?.company ?? item.applicationId} → {statusLabel(item.status)}
              </p>
              <p className="text-sm text-muted">{item.reason}</p>
              <Button
                className="mt-2"
                tone="quiet"
                disabled={!application}
                onClick={() => application && patchApplication(application.id, { status: item.status })}
              >
                Accept
              </Button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function NotionView() {
  const jobs = useDesk((s) => s.jobs);
  const applications = useDesk((s) => s.applications);
  const [copied, setCopied] = useState(false);
  const markdown = [
    "# Pipeline",
    "",
    "| Company | Role | Status | Fit | Location |",
    "| --- | --- | --- | --- | --- |",
    ...jobs.map((job) => {
      const application = applications.find((item) => item.jobId === job.id);
      const status = application ? statusLabel(application.status) : job.fit ? "Scored" : "Scraped";
      return `| ${job.company} | ${job.title} | ${status} | ${job.fit?.score ?? ""} | ${job.location} |`;
    }),
  ].join("\n");

  return (
    <div className="space-y-5">
      <div>
        <p className="text-sm text-muted">/notion-sync</p>
        <h1 className="font-serif text-4xl font-medium tracking-tight">Notion export</h1>
        <p className="mt-2 max-w-xl text-sm text-muted">
          A read-only table. Copy it into a Notion page. This desk does not write to your workspace.
        </p>
      </div>
      <Button
        tone="quiet"
        onClick={() => {
          void navigator.clipboard.writeText(markdown).then(() => setCopied(true));
        }}
      >
        {copied ? "Copied" : "Copy markdown"}
      </Button>
      <pre className="overflow-x-auto rounded-xl border border-line bg-card p-4 text-sm leading-normal whitespace-pre-wrap">
        {markdown}
      </pre>
    </div>
  );
}

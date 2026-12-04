import { useState } from "react";
import { AtsPanel, atsInput } from "@/components/desk/ats-view";
import { CvSheet, LetterSheet } from "@/components/desk/packet-view";
import { Alert, Button, Field, Panel, Score, TextArea, VerdictMark, fieldClass } from "@/components/desk/ui";
import type { DeskNav } from "@/components/desk/nav";
import { compactProfile, draftApplication, evaluatePosting } from "@/lib/job-search/ai";
import { finishPacket, latexCv, latexLetter } from "@/lib/job-search/packet";
import { useDesk } from "@/lib/job-search/store";
import type { Application, Job } from "@/lib/job-search/types";
import { newId, profileGaps, profileReady } from "@/lib/job-search/types";

export function ApplyView({ nav }: { nav: DeskNav }) {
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
  const singleColumn =
    !packetTemplate || /one column|single/i.test(`${packetTemplate.name} ${packetTemplate.notes}`);
  const [paste, setPaste] = useState("");
  const [meta, setMeta] = useState({ title: "", company: "", url: "" });
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [override, setOverride] = useState(false);
  const [copied, setCopied] = useState("");

  async function evaluateExisting(target: Job) {
    setError("");
    if (!profileReady(profile)) {
      setError(`Profile is incomplete: ${profileGaps(profile).join(", ")}.`);
      return;
    }
    setBusy("Evaluating fit. Language requirements are checked before craft.");
    try {
      const result = await evaluatePosting({
        data: {
          profile: compactProfile(profile),
          posting: target.description,
          known: JSON.stringify({
            title: target.title,
            company: target.company,
            location: target.location,
            workMode: target.workMode,
            salary: target.salary,
          }),
        },
      });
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
      const result = await evaluatePosting({
        data: {
          profile: compactProfile(profile),
          posting: paste,
          known: JSON.stringify(meta),
        },
      });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      const id = newId();
      const next: Job = {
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
        addedAt: new Date().toISOString(),
        fit: result.fit,
      };
      addJob(next);
      nav.go("apply", id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Evaluation failed.");
    } finally {
      setBusy("");
    }
  }

  async function draft(target: Job) {
    if (!target.fit) return;
    if (target.fit.languageGate === "reject" && !override) {
      setError("The language gate rejected this posting. Tick the override if you still want a draft.");
      return;
    }
    setError("");
    setBusy("Drafting, then a reviewer pass. Unsupported keywords stay out.");
    const notes = templates
      .filter((item) => item.id === activeTemplateId || item.kind === "letter")
      .map((item) => `${item.name}: ${item.notes}`)
      .join("\n");
    try {
      const result = await draftApplication({
        data: {
          profile: compactProfile(profile),
          posting: target.description,
          fit: JSON.stringify(target.fit),
          templateNotes: notes,
          candidate: profile.fullName,
        },
      });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      if (!result.coverLetter || result.cv.experience.length === 0) {
        setError("The draft came back empty. Try again.");
        return;
      }
      const withFit = { ...target, fit: target.fit };
      const packet = finishPacket({
        profile,
        job: withFit,
        cv: result.cv,
        coverLetter: result.coverLetter,
        reviewerChanges: result.reviewer.changes,
      });
      const next: Application = {
        id: application?.id ?? newId(),
        jobId: target.id,
        createdAt: application?.createdAt ?? new Date().toISOString(),
        updatedAt: new Date().toISOString(),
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
        followUpBody: application?.followUpBody ?? "",
      };
      saveApplication(next);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Draft failed.");
    } finally {
      setBusy("");
    }
  }

  async function copy(label: string, text: string) {
    await navigator.clipboard.writeText(text);
    setCopied(label);
  }

  return (
    <div className="space-y-5">
      <div className="no-print">
        <p className="text-sm text-muted">/apply</p>
        <h1 className="font-serif text-4xl font-medium tracking-tight">
          {job ? job.title : "Apply"}
        </h1>
        {job ? (
          <p className="mt-2 text-sm text-muted">
            {job.company}
            {job.location ? ` · ${job.location}` : ""}
            {job.salary ? ` · ${job.salary}` : ""}
            {job.url ? (
              <>
                {" · "}
                <a className="underline" href={job.url} target="_blank" rel="noreferrer">
                  Posting
                </a>
              </>
            ) : null}
          </p>
        ) : (
          <p className="mt-2 max-w-xl text-sm text-muted">
            Paste a posting or open one from the tracker. Fit is scored before anything is written.
          </p>
        )}
      </div>

      {error ? <Alert tone="bad">{error}</Alert> : null}
      {busy ? <Alert>{busy}</Alert> : null}

      {!job ? (
        <Panel title="Paste a posting" className="no-print">
          <div className="grid gap-3 sm:grid-cols-3">
            <Field label="Title">
              <input className={fieldClass} value={meta.title} onChange={(e) => setMeta({ ...meta, title: e.target.value })} />
            </Field>
            <Field label="Company">
              <input className={fieldClass} value={meta.company} onChange={(e) => setMeta({ ...meta, company: e.target.value })} />
            </Field>
            <Field label="URL">
              <input className={fieldClass} value={meta.url} onChange={(e) => setMeta({ ...meta, url: e.target.value })} />
            </Field>
          </div>
          <div className="mt-3">
            <Field label="Full text">
              <TextArea value={paste} onChange={(e) => setPaste(e.target.value)} />
            </Field>
          </div>
          <Button className="mt-3" disabled={paste.trim().length < 40 || Boolean(busy)} onClick={() => void evaluatePaste()}>
            Evaluate fit
          </Button>
          {jobs.length ? (
            <ul className="mt-4 space-y-2">
              {jobs.slice(0, 6).map((item) => (
                <li key={item.id}>
                  <button type="button" className="text-sm underline" onClick={() => nav.go("apply", item.id)}>
                    {item.company} — {item.title}
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
        </Panel>
      ) : (
        <>
          <div className="no-print flex flex-wrap gap-2">
            <Button tone="quiet" disabled={Boolean(busy)} onClick={() => void evaluateExisting(job)}>
              {job.fit ? "Re-score fit" : "Evaluate fit"}
            </Button>
            <Button
              disabled={!job.fit || Boolean(busy) || (job.fit.languageGate === "reject" && !override)}
              onClick={() => void draft(job)}
            >
              Draft CV and letter
            </Button>
            {application ? (
              <Button
                tone="quiet"
                onClick={() =>
                  patchApplication(application.id, {
                    status: "sent",
                    sentAt: new Date().toISOString(),
                  })
                }
              >
                Mark sent
              </Button>
            ) : null}
            <Button tone="ghost" onClick={() => window.print()}>
              Print packet
            </Button>
          </div>

          {job.fit?.languageGate === "reject" ? (
            <div className="no-print">
              <Alert tone="bad">{job.fit.languageNote || "A required language is not on your profile."}</Alert>
              <label className="mt-2 flex min-h-11 items-center gap-2 text-sm">
                <input type="checkbox" checked={override} onChange={(e) => setOverride(e.target.checked)} />
                Draft anyway. I know the language gate failed.
              </label>
            </div>
          ) : null}
          {job.fit?.languageGate === "flag" ? (
            <Alert tone="warn">{job.fit.languageNote}</Alert>
          ) : null}

          {job.fit ? (
            <Panel
              className="no-print"
              kicker="Fit"
              title={job.fit.summary || "Evaluation"}
              action={
                <div className="flex items-center gap-2">
                  <VerdictMark verdict={job.fit.verdict} />
                  <Score value={job.fit.score} />
                </div>
              }
            >
              <ul className="grid gap-2 sm:grid-cols-2">
                {job.fit.dimensions.map((dim) => (
                  <li key={dim.key} className="rounded-md border border-line px-3 py-2">
                    <p className="flex justify-between text-sm font-medium">
                      <span>{dim.label}</span>
                      <span className="tabular-nums">{dim.score}</span>
                    </p>
                    <p className="text-sm text-muted">{dim.note}</p>
                  </li>
                ))}
              </ul>
              {job.fit.gaps.length ? (
                <div className="mt-4">
                  <p className="text-sm font-medium">Gaps — not stuffed</p>
                  <ul className="mt-2 space-y-1 text-sm text-muted">
                    {job.fit.gaps.map((gap) => (
                      <li key={gap.keyword}>
                        {gap.keyword}: {gap.note}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </Panel>
          ) : (
            <p className="no-print text-sm text-muted">Not scored yet.</p>
          )}

          {application ? (
            <>
              <div className="no-print grid gap-3 lg:grid-cols-2">
                <Panel title="Reviewer">
                  <p className="text-sm font-medium">Company notes</p>
                  <ul className="mt-1 list-disc space-y-1 pl-4 text-sm text-muted">
                    {application.reviewer.companyNotes.map((note) => (
                      <li key={note}>{note}</li>
                    ))}
                  </ul>
                  <p className="mt-3 text-sm font-medium">Critique</p>
                  <ul className="mt-1 list-disc space-y-1 pl-4 text-sm text-muted">
                    {application.reviewer.critiques.map((note) => (
                      <li key={note}>{note}</li>
                    ))}
                  </ul>
                  <p className="mt-3 text-sm font-medium">What changed</p>
                  <ul className="mt-1 list-disc space-y-1 pl-4 text-sm">
                    {application.reviewer.changes.map((note) => (
                      <li key={note}>{note}</li>
                    ))}
                  </ul>
                </Panel>
                <Panel title="Verification">
                  <ul className="space-y-2">
                    {application.checklist.map((item) => (
                      <li key={item.label} className="text-sm">
                        <span className={item.ok ? "text-good" : "text-bad"}>{item.ok ? "Pass" : "Fix"}</span>
                        <span className="ml-2 font-medium">{item.label}</span>
                        <span className="mt-0.5 block text-muted">{item.detail}</span>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-3 text-sm text-muted">
                    ATS text-layer score {application.ats.score}. Covered: {application.ats.covered.slice(0, 6).join(", ") || "—"}.
                    Gaps left out: {application.ats.gaps.slice(0, 6).join(", ") || "—"}.
                  </p>
                  {application.layout.notes.map((note) => (
                    <p key={note} className="mt-1 text-sm text-muted">
                      {note}
                    </p>
                  ))}
                </Panel>
                <Panel className="lg:col-span-2" title="ATS techniques" kicker="Placement, not a secret score">
                  <AtsPanel compact input={atsInput(profile, job, application, singleColumn)} />
                  <Button tone="ghost" className="mt-2 px-0" onClick={() => nav.go("ats", job.id)}>
                    Open the full set
                  </Button>
                </Panel>
              </div>
              <div className="grid gap-4 lg:grid-cols-2">
                <CvSheet profile={profile} cv={application.cv} />
                <LetterSheet profile={profile} letter={application.coverLetter} />
              </div>
              <div className="no-print space-y-2">
                <div className="flex flex-wrap gap-2">
                  <Button tone="quiet" onClick={() => void copy("cv", application.latexCv)}>
                    Copy CV LaTeX
                  </Button>
                  <Button tone="quiet" onClick={() => void copy("letter", application.latexLetter)}>
                    Copy letter LaTeX
                  </Button>
                  {copied ? <span className="self-center text-sm text-muted">Copied {copied}.</span> : null}
                </div>
                <p className="text-sm text-muted">
                  This desk renders a print-ready packet and the LaTeX source. It does not compile lualatex in the browser. Print uses your own PDF dialog.
                </p>
              </div>
            </>
          ) : null}
        </>
      )}
    </div>
  );
}

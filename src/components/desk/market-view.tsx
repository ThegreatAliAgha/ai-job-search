import { useState } from "react";
import { Alert, Button, Field, Panel, Score, TextArea, VerdictMark, fieldClass } from "@/components/desk/ui";
import type { DeskNav } from "@/components/desk/nav";
import { compactProfile, rankJobs, scrapeMarket } from "@/lib/job-search/ai";
import { useDesk } from "@/lib/job-search/store";
import { newId, profileGaps, profileReady } from "@/lib/job-search/types";

export function ScrapeView({ nav }: { nav: DeskNav }) {
  const profile = useDesk((s) => s.profile);
  const jobs = useDesk((s) => s.jobs);
  const portals = useDesk((s) => s.portals);
  const addJob = useDesk((s) => s.addJob);
  const [query, setQuery] = useState(nav.q);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [note, setNote] = useState("");
  const [manual, setManual] = useState({ title: "", company: "", url: "", location: "", description: "" });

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
      const result = await scrapeMarket({
        data: {
          profile: compactProfile(profile),
          query,
          portals: enabled.map((portal) => `${portal.name}: ${portal.queryHint}`),
        },
      });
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
          addedAt: new Date().toISOString(),
          fit: null,
        });
        added += 1;
      }
      setNote(
        result.jobs.length === 0
          ? "No verifiable posting came back. Paste a listing below, or broaden the query."
          : `Kept ${added} new posting${added === 1 ? "" : "s"}. Duplicates were dropped.`,
      );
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
      addedAt: new Date().toISOString(),
      fit: null,
    });
    setManual({ title: "", company: "", url: "", location: "", description: "" });
    setError("");
    nav.go("apply", id);
  }

  return (
    <div className="space-y-5">
      <div>
        <p className="text-sm text-muted">/scrape</p>
        <h1 className="font-serif text-4xl font-medium tracking-tight">Find postings</h1>
        <p className="mt-2 max-w-xl text-sm text-muted">
          Search uses the enabled portals. A result without a real URL is discarded. You can also paste a listing yourself.
        </p>
      </div>
      {error ? <Alert tone="bad">{error}</Alert> : null}
      {busy ? <Alert>{busy}</Alert> : null}
      {note ? <Alert tone="good">{note}</Alert> : null}

      <Panel title="Search" action={<Button tone="ghost" onClick={() => nav.go("portals")}>Portals</Button>}>
        <Field label="Query" hint="Optional. Role, city, or a constraint.">
          <input className={fieldClass} value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Senior designer, Toronto, hybrid" />
        </Field>
        <p className="mt-3 text-sm text-muted">
          On: {portals.filter((portal) => portal.enabled).map((portal) => portal.name).join(", ") || "none"}
        </p>
        <Button className="mt-3" disabled={Boolean(busy)} onClick={() => void scrape()}>
          Search
        </Button>
      </Panel>

      <Panel title="Paste a posting">
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Title">
            <input className={fieldClass} value={manual.title} onChange={(e) => setManual({ ...manual, title: e.target.value })} />
          </Field>
          <Field label="Company">
            <input className={fieldClass} value={manual.company} onChange={(e) => setManual({ ...manual, company: e.target.value })} />
          </Field>
          <Field label="Location">
            <input className={fieldClass} value={manual.location} onChange={(e) => setManual({ ...manual, location: e.target.value })} />
          </Field>
          <Field label="URL">
            <input className={fieldClass} value={manual.url} onChange={(e) => setManual({ ...manual, url: e.target.value })} />
          </Field>
        </div>
        <div className="mt-3">
          <Field label="Listing text">
            <TextArea value={manual.description} onChange={(e) => setManual({ ...manual, description: e.target.value })} />
          </Field>
        </div>
        <Button className="mt-3" tone="quiet" onClick={addManual}>
          Add and open in Apply
        </Button>
      </Panel>

      <ul className="space-y-2">
        {jobs.map((job) => (
          <li key={job.id}>
            <button type="button" onClick={() => nav.go("apply", job.id)} className="flex w-full items-start gap-3 rounded-xl border border-line bg-card p-4 text-left">
              {job.fit ? <Score value={job.fit.score} /> : <span className="grid size-12 place-items-center text-xs text-muted">New</span>}
              <span>
                <span className="font-medium">{job.title}</span>
                <span className="mt-1 block text-sm text-muted">
                  {job.company} · {job.source} {job.fit ? "· scored" : ""}
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function RankView({ nav }: { nav: DeskNav }) {
  const profile = useDesk((s) => s.profile);
  const jobs = useDesk((s) => s.jobs);
  const setFit = useDesk((s) => s.setFit);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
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
      const result = await rankJobs({
        data: {
          profile: compactProfile(profile),
          jobs: batch.map((job) => ({
            id: job.id,
            title: job.title,
            company: job.company,
            location: job.location,
            description: job.description,
          })),
        },
      });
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

  return (
    <div className="space-y-5">
      <div>
        <p className="text-sm text-muted">/rank</p>
        <h1 className="font-serif text-4xl font-medium tracking-tight">Shortlist</h1>
        <p className="mt-2 max-w-xl text-sm text-muted">
          Strong is 80 and above. Stretch is 62 to 79. Weak is 45 to 61. A missing required language is a reject even if the craft matches.
        </p>
      </div>
      {error ? <Alert tone="bad">{error}</Alert> : null}
      {busy ? <Alert>{busy}</Alert> : null}
      <Button disabled={Boolean(busy) || unscored.length === 0} onClick={() => void score()}>
        Score next {Math.min(6, unscored.length) || 0} unscored
      </Button>
      <ul className="overflow-hidden rounded-xl border border-line">
        {ranked.length === 0 ? (
          <li className="bg-card p-4 text-sm text-muted">Nothing to rank yet.</li>
        ) : (
          ranked.map((job) => (
            <li key={job.id} className="border-b border-line bg-card last:border-b-0">
              <button type="button" onClick={() => nav.go("apply", job.id)} className="flex w-full items-start gap-3 p-4 text-left">
                {job.fit ? <Score value={job.fit.score} /> : <span className="grid size-12 place-items-center text-xs text-muted">—</span>}
                <span className="min-w-0">
                  <span className="font-medium">{job.company}</span>
                  <span className="ml-2 text-sm text-muted">{job.title}</span>
                  <span className="mt-1 flex flex-wrap items-center gap-2 text-sm">
                    {job.fit ? <VerdictMark verdict={job.fit.verdict} /> : <span className="text-muted">Not scored</span>}
                    {job.fit?.languageGate === "flag" ? <span className="text-warn">Language flag</span> : null}
                    {job.fit?.languageGate === "reject" ? <span className="text-bad">Language gate</span> : null}
                  </span>
                  {job.fit?.summary ? <span className="mt-1 block text-sm leading-normal text-muted">{job.fit.summary}</span> : null}
                </span>
              </button>
            </li>
          ))
        )}
      </ul>
    </div>
  );
}

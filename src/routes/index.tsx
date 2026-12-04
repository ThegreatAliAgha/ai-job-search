import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  FileText,
  Flag,
  GraduationCap,
  LayoutDashboard,
  ListOrdered,
  MessagesSquare,
  Search,
  UserRound,
} from "lucide-react";
import { ApplyView } from "@/components/desk/apply-view";
import { AtsView } from "@/components/desk/ats-view";
import {
  GmailView,
  InterviewView,
  NotionView,
  OutcomeView,
  PortalsView,
  ReportView,
  TemplatesView,
  UpskillView,
} from "@/components/desk/later-views";
import { RankView, ScrapeView } from "@/components/desk/market-view";
import type { DeskNav } from "@/components/desk/nav";
import { PipelineView } from "@/components/desk/pipeline";
import { SetupView } from "@/components/desk/setup-view";
import { Button } from "@/components/desk/ui";
import { useDesk } from "@/lib/job-search/store";
import { isView, profileReady, type ViewId } from "@/lib/job-search/types";

type DeskSearch = { view: ViewId; job: string; q: string };

const NAV: { view: ViewId; label: string; icon: typeof Search }[] = [
  { view: "pipeline", label: "Pipeline", icon: LayoutDashboard },
  { view: "setup", label: "Setup", icon: UserRound },
  { view: "scrape", label: "Scrape", icon: Search },
  { view: "rank", label: "Rank", icon: ListOrdered },
  { view: "apply", label: "Apply", icon: FileText },
  { view: "interview", label: "Interview", icon: MessagesSquare },
  { view: "outcome", label: "Outcome", icon: Flag },
  { view: "upskill", label: "Upskill", icon: GraduationCap },
];

const MORE: { view: ViewId; label: string }[] = [
  { view: "report", label: "Report" },
  { view: "portals", label: "Portals" },
  { view: "templates", label: "Templates" },
  { view: "ats", label: "ATS" },
  { view: "gmail", label: "Mail" },
  { view: "notion", label: "Notion" },
  { view: "expand", label: "Expand" },
];

const COMMANDS: { cmd: string; view: ViewId; blurb: string }[] = [
  { cmd: "/setup", view: "setup", blurb: "Build your profile from a CV, notes, or the record" },
  { cmd: "/scrape", view: "scrape", blurb: "Search portals for postings you can verify" },
  { cmd: "/rank", view: "rank", blurb: "Batch-score a scrape into a shortlist" },
  { cmd: "/apply", view: "apply", blurb: "Evaluate fit, then draft and review" },
  { cmd: "/ats", view: "ats", blurb: "Check parse, headings, and posting words without stuffing" },
  { cmd: "/interview", view: "interview", blurb: "Stage prep and a mock" },
  { cmd: "/outcome", view: "outcome", blurb: "Record the result and draft a follow-up" },
  { cmd: "/upskill", view: "upskill", blurb: "A plan for gaps that showed up" },
  { cmd: "/html-report", view: "report", blurb: "Printable dashboard of packets" },
  { cmd: "/gmail-sync", view: "gmail", blurb: "Propose status updates from pasted mail" },
  { cmd: "/notion-sync", view: "notion", blurb: "Copy a read-only pipeline table" },
  { cmd: "/expand", view: "expand", blurb: "Add competencies a source actually supports" },
  { cmd: "/add-portal", view: "portals", blurb: "Register a job board" },
  { cmd: "/add-template", view: "templates", blurb: "Register a CV or letter template" },
  { cmd: "/reset", view: "pipeline", blurb: "Wipe the profile or the whole desk" },
];

export const Route = createFileRoute("/")({
  validateSearch: (search: Record<string, unknown>): DeskSearch => ({
    view: isView(search.view) ? search.view : "pipeline",
    job: typeof search.job === "string" ? search.job : "",
    q: typeof search.q === "string" ? search.q : "",
  }),
  component: Desk,
});

function Desk() {
  const search = Route.useSearch();
  const navigate = useNavigate({ from: "/" });
  const profile = useDesk((s) => s.profile);
  const setHydrated = useDesk((s) => s.setHydrated);
  const resetAll = useDesk((s) => s.resetAll);
  const resetProfile = useDesk((s) => s.resetProfile);
  const [command, setCommand] = useState("");
  const [open, setOpen] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    void Promise.resolve(useDesk.persist.rehydrate()).finally(() => setHydrated(true));
  }, [setHydrated]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const typing = target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable);
      if (typing) return;
      if (event.key === "/") {
        event.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const nav = useMemo<DeskNav>(
    () => ({
      view: search.view,
      job: search.job,
      q: search.q,
      go: (view, job = "", q = "") => {
        void navigate({ search: { view, job, q } });
      },
    }),
    [navigate, search.job, search.q, search.view],
  );

  const matches = COMMANDS.filter((item) => item.cmd.startsWith(command.trim().split(/\s+/)[0]?.toLowerCase() || "/"));

  function runCommand(value: string) {
    const text = value.trim();
    if (!text) return;
    const [head, ...rest] = text.split(/\s+/);
    const cmd = head.toLowerCase();
    const found = COMMANDS.find((item) => item.cmd === cmd);
    if (!found) return;
    setCommand("");
    setOpen(false);
    if (cmd === "/reset") {
      setResetOpen(true);
      return;
    }
    nav.go(found.view, search.job && (found.view === "apply" || found.view === "ats") ? search.job : "", cmd === "/scrape" ? rest.join(" ") : "");
  }

  const view = search.view === "expand" ? "setup" : search.view;

  return (
    <div className="min-h-dvh bg-paper text-ink">
      <header className="no-print sticky top-0 z-20 border-b border-line bg-paper">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <button type="button" onClick={() => nav.go("pipeline")} className="text-left">
            <span className="font-serif text-xl font-medium tracking-tight">AI Job Search</span>
          </button>
          <p className="hidden text-sm text-muted sm:block">
            {profileReady(profile) ? profile.fullName : "No profile yet"}
          </p>
        </div>
        <nav className="flex gap-1 overflow-x-auto px-3 pb-2 md:hidden">
          {NAV.map((item) => (
            <button
              key={item.view}
              type="button"
              onClick={() => nav.go(item.view)}
              className={`min-h-11 shrink-0 rounded-md px-3 text-sm ${search.view === item.view ? "bg-accent text-accent-fg" : "text-ink"}`}
            >
              {item.label}
            </button>
          ))}
        </nav>
      </header>

      <div className="mx-auto grid max-w-6xl md:grid-cols-[200px_minmax(0,1fr)]">
        <aside className="no-print hidden px-3 py-6 md:block">
          <nav className="sticky top-24 space-y-1">
            {NAV.map((item) => {
              const Icon = item.icon;
              const active = search.view === item.view;
              return (
                <button
                  key={item.view}
                  type="button"
                  onClick={() => nav.go(item.view)}
                  className={`flex min-h-11 w-full items-center gap-2 rounded-md px-2 text-left text-sm ${active ? "bg-accent text-accent-fg" : "hover:bg-chip"}`}
                >
                  <Icon className="size-4" aria-hidden="true" />
                  {item.label}
                </button>
              );
            })}
            <div className="pt-4">
              {MORE.map((item) => (
                <button
                  key={item.view}
                  type="button"
                  onClick={() => nav.go(item.view)}
                  className={`flex min-h-11 w-full items-center rounded-md px-2 text-left text-sm ${search.view === item.view ? "bg-chip font-medium" : "text-muted hover:bg-chip hover:text-ink"}`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </nav>
        </aside>
        <main className="min-w-0 px-4 py-6 pb-40 md:px-6">
          {view === "pipeline" ? <PipelineView nav={nav} /> : null}
          {view === "setup" ? <SetupView /> : null}
          {view === "scrape" ? <ScrapeView nav={nav} /> : null}
          {view === "rank" ? <RankView nav={nav} /> : null}
          {view === "apply" ? <ApplyView nav={nav} /> : null}
          {view === "ats" ? <AtsView nav={nav} /> : null}
          {view === "interview" ? <InterviewView nav={nav} /> : null}
          {view === "outcome" ? <OutcomeView /> : null}
          {view === "upskill" ? <UpskillView /> : null}
          {view === "report" ? <ReportView /> : null}
          {view === "portals" ? <PortalsView /> : null}
          {view === "templates" ? <TemplatesView /> : null}
          {view === "gmail" ? <GmailView /> : null}
          {view === "notion" ? <NotionView /> : null}
        </main>
      </div>

      <form
        className="no-print fixed inset-x-0 bottom-0 z-30 border-t border-line bg-paper"
        onSubmit={(event) => {
          event.preventDefault();
          if (!command.trim()) return;
        runCommand(command);
        }}
      >
        <div className="mx-auto max-w-6xl px-4 py-3">
          {open && command.startsWith("/") ? (
            <ul className="mb-2 max-h-52 overflow-auto rounded-lg border border-line bg-card">
              {matches.map((item) => (
                <li key={item.cmd}>
                  <button
                    type="button"
                    className="flex min-h-11 w-full items-baseline gap-3 px-3 text-left text-sm hover:bg-chip"
                    onClick={() => runCommand(item.cmd)}
                  >
                    <span className="font-medium">{item.cmd}</span>
                    <span className="text-muted">{item.blurb}</span>
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
          <div className="flex items-center gap-2">
            <label className="sr-only" htmlFor="command">
              Command
            </label>
            <input
              id="command"
              ref={inputRef}
              value={command}
              onChange={(event) => {
                setCommand(event.target.value);
                setOpen(true);
              }}
              onFocus={() => setOpen(true)}
              placeholder="Type / for commands"
              className="min-h-11 min-w-0 flex-1 rounded-md border border-line bg-card px-3 text-base outline-none focus-visible:border-accent"
            />
            <Button type="submit">Run</Button>
          </div>
        </div>
      </form>

      {resetOpen ? (
        <div className="no-print fixed inset-0 z-40 grid place-items-end bg-ink/30 p-4 sm:place-items-center" role="presentation">
          <div role="alertdialog" aria-labelledby="reset-title" className="w-full max-w-md rounded-xl border border-line bg-card p-5">
            <h2 id="reset-title" className="font-serif text-2xl font-medium">
              Starting over
            </h2>
            <p className="mt-2 text-sm text-muted">
              Profile data lives in this browser. Wiping it cannot be undone.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Button
                tone="quiet"
                onClick={() => {
                  resetProfile();
                  setResetOpen(false);
                  nav.go("setup");
                }}
              >
                Wipe profile only
              </Button>
              <Button
                onClick={() => {
                  resetAll();
                  setResetOpen(false);
                  nav.go("pipeline");
                }}
              >
                Wipe everything
              </Button>
              <Button tone="ghost" onClick={() => setResetOpen(false)}>
                Cancel
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

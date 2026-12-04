import { useEffect, useState } from "react";
import { Alert, Button, Field, Panel, TextArea, fieldClass } from "@/components/desk/ui";
import { compactProfile, expandCompetencies, structureProfile } from "@/lib/job-search/ai";
import { useDesk } from "@/lib/job-search/store";
import type { Experience, LanguageLevel, Profile, WorkMode } from "@/lib/job-search/types";
import { EMPTY_PROFILE, newId, profileGaps, profileReady } from "@/lib/job-search/types";

const LEVELS: LanguageLevel[] = ["native", "fluent", "professional", "conversational", "basic"];
const MODES: WorkMode[] = ["remote", "hybrid", "onsite"];

function linesToSkills(value: string): Profile["skills"] {
  return value
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [name, ...rest] = line.split("|");
      return { name: name.trim(), evidence: rest.join("|").trim() };
    })
    .slice(0, 40);
}

function skillsToLines(skills: Profile["skills"]): string {
  return skills.map((skill) => (skill.evidence ? `${skill.name} | ${skill.evidence}` : skill.name)).join("\n");
}

export function SetupView() {
  const stored = useDesk((s) => s.profile);
  const hydrated = useDesk((s) => s.hydrated);
  const setProfile = useDesk((s) => s.setProfile);
  const addDocument = useDesk((s) => s.addDocument);
  const [draft, setDraft] = useState<Profile>(EMPTY_PROFILE);
  const [token, setToken] = useState(0);
  const [paste, setPaste] = useState("");
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [skillText, setSkillText] = useState("");
  const [expandText, setExpandText] = useState("");
  const [found, setFound] = useState<{ name: string; evidence: string }[]>([]);

  useEffect(() => {
    if (hydrated) {
      const profile = useDesk.getState().profile;
      setDraft(profile);
      setSkillText(skillsToLines(profile.skills));
    }
  }, [hydrated, token]);

  function patch(partial: Partial<Profile>) {
    setDraft((current) => ({ ...current, ...partial }));
  }

  async function structure() {
    setError("");
    setBusy("Reading the notes and keeping only what they support…");
    try {
      const result = await structureProfile({
        data: { notes: paste, existing: compactProfile(draft) },
      });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      const next = { ...result.profile, documents: draft.documents };
      setProfile(next);
      addDocument("Pasted notes", paste);
      setToken((value) => value + 1);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not structure the profile.");
    } finally {
      setBusy("");
    }
  }

  async function expand() {
    setError("");
    setBusy("Looking for competencies the text actually supports…");
    try {
      const result = await expandCompetencies({ data: { text: expandText } });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setFound(result.items);
      if (!result.items.length) setError("Nothing in that text was strong enough to add.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not read that text.");
    } finally {
      setBusy("");
    }
  }

  function addSkill(item: { name: string; evidence: string }) {
    setDraft((current) => {
      if (current.skills.some((skill) => skill.name.toLowerCase() === item.name.toLowerCase())) return current;
      return { ...current, skills: [...current.skills, item] };
    });
  }

  function updateExperience(id: string, partial: Partial<Experience>) {
    setDraft((current) => ({
      ...current,
      experience: current.experience.map((role) => (role.id === id ? { ...role, ...partial } : role)),
    }));
  }

  const gaps = profileGaps(draft);

  return (
    <div className="space-y-5">
      <div>
        <p className="text-sm text-muted">/setup</p>
        <h1 className="font-serif text-4xl font-medium tracking-tight">Profile</h1>
        <p className="mt-2 max-w-xl text-sm leading-normal text-muted">
          Paste a CV, or fill the record yourself. A command sends this text to the model. It stays in this browser until then. Review every line before you rely on it.
        </p>
      </div>

      {profileReady(draft) ? (
        <Alert tone="good">Ready for scrape, rank, and apply.</Alert>
      ) : (
        <Alert>Still needed: {gaps.join(", ")}.</Alert>
      )}
      {error ? <Alert tone="bad">{error}</Alert> : null}
      {busy ? <Alert>{busy}</Alert> : null}

      <Panel title="Paste a CV or notes" kicker="Structure">
        <TextArea
          value={paste}
          onChange={(event) => setPaste(event.target.value)}
          placeholder="Paste the CV, a LinkedIn about section, or rough notes. Dates and employers only."
        />
        <div className="mt-3 flex flex-wrap gap-2">
          <Button disabled={paste.trim().length < 40 || Boolean(busy)} onClick={() => void structure()}>
            Structure profile
          </Button>
          <Button
            tone="quiet"
            onClick={() => {
              setProfile(draft);
            }}
          >
            Save edits
          </Button>
        </div>
      </Panel>

      <Panel title="The record" kicker="Edit">
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Name">
            <input className={fieldClass} value={draft.fullName} onChange={(e) => patch({ fullName: e.target.value })} />
          </Field>
          <Field label="Headline">
            <input className={fieldClass} value={draft.headline} onChange={(e) => patch({ headline: e.target.value })} />
          </Field>
          <Field label="Email">
            <input className={fieldClass} value={draft.email} onChange={(e) => patch({ email: e.target.value })} />
          </Field>
          <Field label="Phone">
            <input className={fieldClass} value={draft.phone} onChange={(e) => patch({ phone: e.target.value })} />
          </Field>
          <Field label="Location">
            <input className={fieldClass} value={draft.location} onChange={(e) => patch({ location: e.target.value })} />
          </Field>
          <Field label="Target roles" hint="Comma separated">
            <input
              className={fieldClass}
              value={draft.targetRoles.join(", ")}
              onChange={(e) =>
                patch({
                  targetRoles: e.target.value
                    .split(",")
                    .map((item) => item.trim())
                    .filter(Boolean),
                })
              }
            />
          </Field>
        </div>
        <div className="mt-3">
          <Field label="Summary">
            <TextArea className="min-h-24" value={draft.summary} onChange={(e) => patch({ summary: e.target.value })} />
          </Field>
        </div>
        <div className="mt-3">
          <p className="mb-2 text-sm font-medium">Work mode</p>
          <div className="flex flex-wrap gap-2">
            {MODES.map((mode) => {
              const on = draft.workModes.includes(mode);
              return (
                <button
                  key={mode}
                  type="button"
                  onClick={() =>
                    patch({
                      workModes: on ? draft.workModes.filter((item) => item !== mode) : [...draft.workModes, mode],
                    })
                  }
                  className={`min-h-11 rounded-md border px-3 text-sm ${on ? "border-accent bg-accent text-accent-fg" : "border-line bg-card"}`}
                >
                  {mode}
                </button>
              );
            })}
          </div>
        </div>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <Field label="Preferred locations" hint="Comma separated">
            <input
              className={fieldClass}
              value={draft.locations.join(", ")}
              onChange={(e) =>
                patch({
                  locations: e.target.value
                    .split(",")
                    .map((item) => item.trim())
                    .filter(Boolean),
                })
              }
            />
          </Field>
          <Field label="Compensation note">
            <input className={fieldClass} value={draft.salaryNote} onChange={(e) => patch({ salaryNote: e.target.value })} />
          </Field>
        </div>
        <div className="mt-4 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm font-medium">Languages</p>
            <Button
              tone="quiet"
              onClick={() =>
                patch({ languages: [...draft.languages, { name: "", level: "professional" }] })
              }
            >
              Add language
            </Button>
          </div>
          <p className="text-sm text-muted">
            A posting that requires a language you have not declared is a hard reject. A higher level than you declared is a flag, not a silent drop.
          </p>
          {draft.languages.map((language, index) => (
            <div key={`${language.name}-${index}`} className="grid grid-cols-[1fr_auto] gap-2">
              <input
                className={fieldClass}
                value={language.name}
                placeholder="Language"
                onChange={(e) =>
                  patch({
                    languages: draft.languages.map((item, i) =>
                      i === index ? { ...item, name: e.target.value } : item,
                    ),
                  })
                }
              />
              <select
                className={fieldClass}
                value={language.level}
                onChange={(e) =>
                  patch({
                    languages: draft.languages.map((item, i) =>
                      i === index ? { ...item, level: e.target.value as LanguageLevel } : item,
                    ),
                  })
                }
              >
                {LEVELS.map((level) => (
                  <option key={level} value={level}>
                    {level}
                  </option>
                ))}
              </select>
            </div>
          ))}
        </div>
        <div className="mt-4">
          <Field label="Skills" hint="One per line. Name | evidence you can defend.">
            <TextArea
              className="min-h-28"
              value={skillText}
              onChange={(e) => {
                setSkillText(e.target.value);
                patch({ skills: linesToSkills(e.target.value) });
              }}
            />
          </Field>
        </div>
        <div className="mt-4 space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium">Experience</p>
            <Button
              tone="quiet"
              onClick={() =>
                patch({
                  experience: [
                    ...draft.experience,
                    { id: newId(), company: "", title: "", location: "", start: "", end: "", bullets: [] },
                  ],
                })
              }
            >
              Add role
            </Button>
          </div>
          {draft.experience.map((role) => (
            <div key={role.id} className="rounded-lg border border-line p-3">
              <div className="grid gap-2 sm:grid-cols-2">
                <input className={fieldClass} placeholder="Company" value={role.company} onChange={(e) => updateExperience(role.id, { company: e.target.value })} />
                <input className={fieldClass} placeholder="Title" value={role.title} onChange={(e) => updateExperience(role.id, { title: e.target.value })} />
                <input className={fieldClass} placeholder="Start" value={role.start} onChange={(e) => updateExperience(role.id, { start: e.target.value })} />
                <input className={fieldClass} placeholder="End" value={role.end} onChange={(e) => updateExperience(role.id, { end: e.target.value })} />
              </div>
              <textarea
                className={`${fieldClass} mt-2 min-h-24`}
                placeholder="One bullet per line"
                value={role.bullets.join("\n")}
                onChange={(e) => updateExperience(role.id, { bullets: e.target.value.split("\n") })}
              />
              <button
                type="button"
                className="mt-2 text-sm text-bad"
                onClick={() => patch({ experience: draft.experience.filter((item) => item.id !== role.id) })}
              >
                Remove role
              </button>
            </div>
          ))}
        </div>
        <div className="mt-4">
          <Field label="Deal-breakers" hint="Comma separated">
            <input
              className={fieldClass}
              value={draft.dealBreakers.join(", ")}
              onChange={(e) =>
                patch({
                  dealBreakers: e.target.value
                    .split(",")
                    .map((item) => item.trim())
                    .filter(Boolean),
                })
              }
            />
          </Field>
        </div>
        <div className="mt-4">
          <Button
            onClick={() => {
              setProfile(draft);
            }}
          >
            Save profile
          </Button>
        </div>
      </Panel>

      <Panel title="Expand from a syllabus or public profile" kicker="/expand">
        <TextArea
          value={expandText}
          onChange={(e) => setExpandText(e.target.value)}
          placeholder="Paste a course outline or a public bio. Only supported lines can be added."
        />
        <Button className="mt-3" tone="quiet" disabled={expandText.trim().length < 40 || Boolean(busy)} onClick={() => void expand()}>
          Find evidenced competencies
        </Button>
        <ul className="mt-3 space-y-2">
          {found.map((item) => (
            <li key={item.name} className="rounded-md border border-line p-3">
              <p className="font-medium">{item.name}</p>
              <p className="text-sm text-muted">{item.evidence}</p>
              <Button className="mt-2" tone="quiet" onClick={() => addSkill(item)}>
                Add to skills
              </Button>
            </li>
          ))}
        </ul>
      </Panel>
    </div>
  );
}

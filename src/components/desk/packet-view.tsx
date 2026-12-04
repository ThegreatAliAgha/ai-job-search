import type { Application, Profile } from "@/lib/job-search/types";

export function CvSheet({ profile, cv }: { profile: Profile; cv: Application["cv"] }) {
  return (
    <article className="packet rounded-md border border-line bg-card p-5 md:p-8">
      <header className="border-b border-line pb-4 text-center">
        <h3 className="font-serif text-3xl font-medium tracking-tight">{profile.fullName}</h3>
        <p className="mt-1 text-base">{cv.headline}</p>
        <p className="mt-2 text-sm text-muted">
          {[profile.email, profile.phone, profile.location].filter(Boolean).join(" · ")}
        </p>
        {profile.links.length ? (
          <p className="text-sm text-muted">{profile.links.map((link) => link.url).join(" · ")}</p>
        ) : null}
      </header>
      <section className="mt-4">
        <h4 className="text-sm font-medium tracking-wide text-muted">Profile</h4>
        <p className="mt-2 leading-normal">{cv.summary}</p>
      </section>
      <section className="mt-5">
        <h4 className="text-sm font-medium tracking-wide text-muted">Experience</h4>
        <div className="mt-3 space-y-4">
          {cv.experience.map((role) => (
            <div key={`${role.company}-${role.dates}`}>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="font-medium">
                  {role.title}
                  <span className="font-normal text-muted"> · {role.company}</span>
                </p>
                <p className="text-sm tabular-nums text-muted">{role.dates}</p>
              </div>
              <ul className="mt-2 list-disc space-y-1 pl-4 text-sm leading-normal">
                {role.bullets.map((bullet) => (
                  <li key={bullet}>{bullet}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
      {cv.education.length ? (
        <section className="mt-5">
          <h4 className="text-sm font-medium tracking-wide text-muted">Education</h4>
          <ul className="mt-2 space-y-1 text-sm">
            {cv.education.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </section>
      ) : null}
      {cv.skills.length ? (
        <section className="mt-5">
          <h4 className="text-sm font-medium tracking-wide text-muted">Skills</h4>
          <p className="mt-2 text-sm leading-normal">{cv.skills.join(", ")}</p>
        </section>
      ) : null}
    </article>
  );
}

export function LetterSheet({ profile, letter }: { profile: Profile; letter: string }) {
  return (
    <article className="packet rounded-md border border-line bg-card p-5 md:p-8">
      <p className="text-sm text-muted">
        {profile.fullName}
        <br />
        {profile.email}
        <br />
        {profile.location}
      </p>
      <div className="mt-6 space-y-4 leading-normal whitespace-pre-wrap">{letter}</div>
    </article>
  );
}

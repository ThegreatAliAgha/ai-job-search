# AI Job Search

A local-first desk for a careful job search. It scores a posting before it writes anything, and it will not invent experience you do not have.

![The desk, with the ATS pass open on a sample packet](docs/preview.png)

## What it does

| Command | What you get |
|---|---|
| `/setup` | A profile built from a CV, notes, or a short interview. Nothing is added that the source does not support. |
| `/scrape` | Public postings you can open and verify. Unverified listings are dropped. |
| `/rank` | A shortlist scored against the profile. |
| `/apply` | Fit first, including a language gate, then a tailored CV and a one-page letter. A reviewer pass cuts unsupported lines. |
| `/ats` | Whether a parser can read the file, and whether the posting’s words sit in a bullet you can defend. |
| `/interview` | A stage-specific prep pack and a mock. |
| `/outcome` | The result, the packet you sent, and a follow-up. |

The sample candidate is Mara Ellison. She is fictional. Load her from the pipeline when you want to see a finished packet before you enter your own record.

## ATS, without the tricks

The check is three questions.

1. Can the file be read? Name, email, and phone are typed words above Experience. Headings are Experience, Education, and Skills. One column. Dates include a year.
2. Can a recruiter find the posting’s words? Each term you actually have appears once in Skills and once inside a bullet. Two mentions is enough.
3. Can you defend it? A gap stays a gap. Titles are the titles you held. Acronyms are written in the form the posting uses, and only when the work is already on the profile.

White text, keyword dumps, sidebars, and scanned PDFs are treated as failures, not techniques.

## Run it

Node 22.

```bash
npm install
npm run dev
```

The desk opens on port 8080. Your profile, postings, and packets stay in the browser.

Live drafting needs `XAI_API_KEY` in the environment. Do not commit that key. Without it you can still paste a posting, score what you can by hand, and edit the packet.

```bash
npm run typecheck
npm test
npm run build
```

## Honesty rules

- Do not invent employers, titles, dates, degrees, tools, metrics, or languages.
- If a required language is missing, the gate rejects the posting. A level that is merely short of the ask is a flag, and the call is yours.
- Do not invent company facts. If a number is not in the posting or the profile, it is not a fact.

## License

[MIT](LICENSE)

# GH Prep (GH-300, GH-600)

Mobile-first web app for studying the GitHub Copilot (GH-300) exam: 14 infographics and 315 practice questions with explanations. Progress is stored locally in the browser; works offline after first load.

Study material originates from [ElmentorProgram/gh300](https://github.com/ElmentorProgram/gh300). Infographics 13–14 and practice tests 11–12 were added to cover skills from the Microsoft study guide (skills measured as of August 7, 2026) that the original material lacked: custom instructions, prompt files, sub-agents and agent sessions, Spark, Copilot CLI, org policies, audit log events, and seat management via the REST API.

## GH-600

Use the header switch to choose an exam. Progress is stored separately per exam. GH-600 (Developing in Agentic AI Systems) has 345 practice questions (tests 1–13 by domain, tests 14–15 as end-to-end project scenarios) and 14 infographics, covering all six domains in proportion to their exam weight.

Questions are original, written from the [official study guide](https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/gh-600), Microsoft Learn and GitHub Docs (checked 2026-11-26). Each one links to its source. Exam dump sites are deliberately not used. Edit `gh600/questions-d1.js` to `questions-d6.js` for questions (run `node scripts/check-gh600.mjs` to validate) and `scripts/build-gh600-infographics.mjs` for infographics, then run `node scripts/build-gh600-infographics.mjs`.

## Run locally

```sh
python -m http.server 8000   # then open http://localhost:8000
```

## Regenerate questions

```sh
node scripts/build-questions.mjs <path-to>/source/docs/practice
```

## Layout

- `index.html`, `app.js`, `style.css` — app
- `questions.js` — generated question data (tests 1–10)
- `questions-extra.js` — hand-written questions (tests 11–12); not touched by the build script
- `infographics/` — the 14 infographics
- `sw.js`, `manifest.webmanifest` — offline + installable (Add to Home Screen)

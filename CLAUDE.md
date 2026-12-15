# lume-cellar

lume-cellar's own docs are under `docs/`; read `docs/README.md` first. Everything else (the task, the
capabilities' priorities, the roadmap) is in `lume-backlog`, read through the `cantilevr` skills.

- Code is written from `docs/`: read the docs for what you're changing before changing it.
- A change to what a doc describes updates that doc in the same commit. If a doc and the code
  disagree, ask which is right; never pick one silently.
- A choice the docs don't settle is asked, never decided.
- A page's doc, and the patterns it follows, follow every change to that page.
- `AGENTS.md` is Next.js's, kept current by `next dev`: what it says about the installed Next.js
  applies here. Commit it when `next dev` changes it.
- An upgrade reminder from Next.js's CLI is told to the user, never acted on inside a task: upgrades
  come through Renovate's pull requests (`docs/conventions.md`, Renovate).

@AGENTS.md

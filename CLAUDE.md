# lume-cellar

lume-cellar's own docs are under `docs/`; read `docs/README.md` first. Everything else (the task, the
capabilities' priorities, the roadmap) is in `lume-backlog`, read through the `cantilevr` skills.

- Code is written from `docs/`: read the docs for what you're changing before changing it.
- A change to what a doc describes updates that doc in the same commit. If a doc and the code
  disagree, ask which is right; never pick one silently.
- A choice the docs don't settle is asked, never decided.
- A page's doc, and the patterns it follows, follow every change to that page.
- Next.js has changed since your training data: before writing code that uses it, read the guide in
  `node_modules/next/dist/docs/` for the installed version, and heed its deprecation notices.
- Next.js is upgraded only through Renovate's pull requests (`docs/conventions.md`, Renovate), never
  as part of a task.

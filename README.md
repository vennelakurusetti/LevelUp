# Level Up — Personal Study Tracker

A Pomodoro timer, task list, progress heatmap, coding-stats log, and reading/skills
tracker, built with Next.js + Tailwind. All data is stored in your browser's
localStorage — there's no backend, no database, no login, and nothing is sent
anywhere. It's entirely private to whatever browser/device you use it on.

## Run it locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Deploy for free (Vercel)

This is the easiest path since it's just a static-ish Next.js app with no server
dependencies or paid APIs.

1. Push this folder to a new GitHub repo (private is fine):
   ```bash
   cd study-tracker
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/<your-username>/study-tracker.git
   git push -u origin main
   ```
2. Go to https://vercel.com, sign in with GitHub, click **Add New → Project**,
   and import the repo. Leave all settings as default (Vercel auto-detects
   Next.js) and click **Deploy**.
3. You'll get a free `your-project.vercel.app` URL in about a minute. That's it —
   no environment variables, no database setup needed.

Alternative if you don't want GitHub involved at all: install the Vercel CLI
(`npm i -g vercel`) and run `vercel` from this folder — it'll deploy directly
from your machine.

## Add it to your phone's home screen

Once deployed, open the Vercel URL on your phone and use "Add to Home Screen"
(Safari) or "Install app" (Chrome). It'll behave like a lightweight app icon.

## Important: data lives per-browser

Since everything is saved to localStorage with no backend, your data on your
laptop's Chrome and your phone's Safari are **two separate datasets** — they
won't sync. If you want cross-device sync later, the natural next step is
adding a free Supabase project (Postgres + auth, generous free tier) — happy
to help wire that in when you're ready. For now this keeps things simple,
free, and instantly deployable.

## Tabs

- **Focus** — Pomodoro timer with adjustable focus/break/long-break lengths.
  Sessions are logged automatically and feed the Progress tab.
- **Tasks** — a daily to-do list with priority tags.
- **Progress** — a GitHub/LeetCode-style contribution heatmap plus
  day/week/month/year stat rollups and a focus-minutes chart.
- **Coding Stats** — manually log solved counts per platform (LeetCode,
  Codeforces, etc.) with an easy/medium/hard breakdown ring.
- **Learning** — log daily reading (English practice, news, books) and track
  the status of skills you're currently building.

## Resetting data

Data lives under a few localStorage keys prefixed `st-` (`st-pomodoro`,
`st-tasks`, `st-coding`, `st-learning`). Clearing your browser's site data for
this URL will reset everything.

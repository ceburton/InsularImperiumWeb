# Insular Imperium - Web

Web presence for **Insular Imperium** (Grid General): tactical turn-based strategy with Roman legions, naval warfare, legendary heroes, and undead escalation.

## What is live in this repo

- A heavily themed "Romestead" UI direction (marble, parchment, bronze, obsidian, wax-seal interactions)
- Animated landing portal with direct navigation to Features, War Room, and Media
- Long-form Features page with section-aware sticky navigation and hero portrait stat hovers
- War Room dashboard with four tactical tabs:
	- Field Reports (Roman and Orc unit classes)
	- Blue Heroes
	- Vampire Clan
	- Naval Fleet
- Detail overlays for units and heroes via reusable reveal components
- Next.js setup deployed on Vercel

## Routes

- `/` - Landing portal
- `/features` - Feature deep dive and section navigation
- `/dashboard` - Tactical War Room (tabs and dossier views)
- `/media` - Media and gallery placeholder

## Project structure

- `web/` - Next.js 16 application
- `web/src/app/` - App Router pages (`/`, `/features`, `/dashboard`, `/media`)
- `web/src/components/` - Reusable cards, detail panes, transitions
- `web/src/data/` - Game data for heroes, units, and ships
- `web/src/app/globals.css` - Global visual system and themed styles
- `web/public/assets/` - Game and marketing assets

## Run locally

**First-time setup** (install dependencies in the app folder):

```bash
cd web && npm install
```

From **repository root** (after setup):

```bash
npm run dev
```

Or from **`web/`**:

```bash
npm install   # if not done yet
npm run dev
```

Open `http://localhost:3000`.

## Scripts

Root scripts proxy into `web/`:

- `npm run dev` - Start local dev server
- `npm run build` - Build production output
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

## The password on the books

The reader, the audiobook pages, the podcast feeds and the MP3s need a password (`BOOK_PASSWORD`). How it works and how to turn it on: [docs/book-password.md](docs/book-password.md).

## Build and deploy

The app is deployed on **Vercel**. Push to the `main` branch to trigger automatic deployment. Preview deployments are off: `web/vercel.json` skips any build Vercel marks as a preview or that is not from `main` (and builds when it cannot tell), so test a branch locally (`npm run build && npm run start` in `web`) before merging.

To build locally:

```bash
npm run build
```

Vercel auto-detects the Next.js framework from the `web/` directory.

## Tech stack

- Next.js 16 (App Router)
- React 19
- Tailwind CSS 4
- Framer Motion
- TypeScript
- Vercel

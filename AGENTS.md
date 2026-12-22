# AGENTS.md: working on ninja.com.np with Codex

This repo is the source of the live portfolio at https://ninja.com.np.
Codex (CLI, IDE extension or app) reads this file automatically. Read it fully before editing.

## What the site is
- Plain static site. No build step, no framework, no npm install.
- `index.html` is the whole home page. Styles and scripts live in `assets/`:
  `style.css`, `main.js`, `motion-v3.*`, `motion-v4.*`, `game-launch.*`, `globe.js` (ES module).
- `demos/<slug>/index.html` are self-contained demo apps (one file each, inline CSS/JS).
- `assets/shots/<id>.jpg` are the project card screenshots. `media/img`, `media/video`, `media/globe` hold media.
- `media/CREDITS.md` lists where media came from.

## Branches (the pipeline)
- `hostinger-deploy` = what is live on ninja.com.np. Never commit half-done work here.
- `codex/<short-task-name>` = one branch per Codex task. Start one with `scripts/start-task.sh <name>`.
- `main` is old (GitHub Pages era). Do not work on it.
- Flow: start-task -> edit -> `scripts/check.sh` -> `scripts/preview.sh` -> commit -> `scripts/backup.sh` -> `scripts/ship.sh` (merges into hostinger-deploy, bumps cache version, pushes) -> upload to Hostinger.

## Rules that matter to the owner
- The name is always written **ninja** (one word, lowercase), never "nin ja".
- Location line: "Kathmandu, Nepal" with the small inline SVG Nepal flag. No emoji flags (they break on Windows).
- WhatsApp: +977-9841228768 (link `https://wa.me/9779841228768`).
- Tight spacing. No big gaps between sections (section padding is about `clamp(22px,2.8vw,40px)`).
- Wide video areas, smaller text, red hover accents.
- Real photos and real Nepali media only. No emoji, cartoon, clip-art, SVG-illustrated products or AI-looking stock.
- Do not add the owner's personal photos back. Portrait circles use `media/img/nhr-rider.jpg`.
- Roles include "Game Developer". Featured game: Nepal Highway Rush (`#game` section, `assets/game-launch.*`).

## Code gotchas
- Every local CSS/JS link in `index.html` has `?v=<version>`. When you change any asset, bump it
  (`scripts/bump-version.sh`), or the Hostinger CDN keeps serving the old file.
- Card screenshots load as `assets/shots/<id>.jpg?v=<version>`; bump that too when replacing one.
- Do not set `.nav-links` position on mobile (it is a fixed dropdown at <=860px).
- `main.js` `fit()` shrinks the hero portrait to compact when hero text gets wider. Check the hero on desktop and phone after text changes.
- `globe.js` is `type="module"`; keep it that way.
- Some media exists ONLY on the Hostinger server, not in git: `media/video/np-*.mp4`, `media/img/poster-np-*.jpg`, `media/video/cn-*.mp4` (Customize Nepal). Do not delete references to them because the files are missing locally.
- Prices in demos are in Rs.

## Before you say a task is done
1. `scripts/check.sh` passes (no missing local files, no "nin ja", versions consistent).
2. You opened the page with `scripts/preview.sh` and looked at it at desktop width and ~390px phone width.
3. Changes are committed on your `codex/...` branch with a clear message.
Do not run `scripts/ship.sh` unless the owner asked you to publish.

## Deploying to Hostinger (manual step, done by the owner or Claude)
Hosting is Hostinger, folder `public_html`. After `ship.sh` pushes `hostinger-deploy`:
upload only the changed site files (never `AGENTS.md`, `scripts/`, `.codex/`, `.git/`) with hPanel File Manager.
New folders must get permission 755 or the site returns 404. Bump `?v=` so the CDN serves fresh files.

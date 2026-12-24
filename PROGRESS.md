# Progress Tracker — Krikbuzz Live

> Used to resume seamlessly across quota limits or new chat sessions.  
> Always read `SPEC.md`, `PROGRESS.md`, `git status`, and `git log -n 10 --oneline` when resuming.

## Current Phase
**Phase 1 — Skeleton, Health, Auth, Roles, Tests & First Deploy Prep (In Progress)**

## Phase 0 Decisions (Approved 2026-12-24)
- [x] Match script length: **20 overs per innings**
- [x] Over numbering: **1-based** (`over: 1` = `0.1–0.6`)
- [x] `POST /api/matches/:id/ask`: **public** with per-IP rate limit
- [x] Wireframes approved (`docs/WIREFRAMES.md`)
- [x] Gemini model: `GEMINI_MODEL=gemini-3.5-flash-lite` (never `gemini-2.5-flash`; check current API docs before Phase 5/6)
- [x] Leaderboard: **cumulative per user per match** (`cycle` stays on `predictions`; retention never deletes leaderboard totals)

## Phase 1 Checklist
- [ ] Update `ARCHITECTURE.md`, `.env.example`, `PROGRESS.md` with Phase 0 changes and commit
- [ ] Scaffold root `package.json`, `client/package.json`, `render.yaml`, Vite config
- [ ] Build server config, DB connector, `User` model, `auth` & `rateLimit` middleware, `errorHandler`, `validation`
- [ ] Build `GET /api/health`, `POST /api/auth/signup`, `POST /api/auth/login`, `GET /api/auth/me` (helper)
- [ ] Build `scripts/seed.js` for env-driven admin user seeding
- [ ] Build Phase 1 React + Vite shell with approved design tokens, fonts, Lucide icons, sticky header, over strip placeholder, tabs, and Auth modal
- [ ] Write & run Vitest + Supertest tests (health, signup forces fan, duplicate email 409, login 200/401, login rate limit 429, 401/403 middleware)
- [ ] Build client and verify Express serves `/api/health`, auth, and built SPA from same origin
- [ ] Update `README.md`, `ARCHITECTURE.md`, `PROGRESS.md`, commit & push
- [ ] Guide user through Render first deploy + MongoDB Atlas env vars (live link verification)

## Done & Verified
- Phase 0 docs committed and pushed to `origin/main`.
- Phase 0 approved with revisions listed above.

## Next Exact Step
Commit updated Phase 0 docs, then scaffold Phase 1 server & client packages.

## Open Problems
- None.

## Waiting On From User
- Will be needed at end of Phase 1 for live Render deploy: MongoDB Atlas M0 URI, `JWT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` configured in Render dashboard (and local `.env`). Do not paste secrets in chat.

## Running Log: What Broke & How It Was Fixed
*(Empty — no code executed yet in Phase 0.)*

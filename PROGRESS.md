# Progress Tracker — Krikbuzz Live

> Used to resume seamlessly across quota limits or new chat sessions.  
> Always read `SPEC.md`, `PROGRESS.md`, `git status`, and `git log -n 10 --oneline` when resuming.

## Current Phase
**Phase 1 — Skeleton, Health, Auth, Roles, Tests & First Deploy (Local Verified — Waiting on Atlas URI & Render Deploy)**

## Phase 0 Decisions (Approved 2026-12-24)
- [x] Match script length: **20 overs per innings**
- [x] Over numbering: **1-based** (`over: 1` = `0.1–0.6`)
- [x] `POST /api/matches/:id/ask`: **public** with per-IP rate limit
- [x] Wireframes approved (`docs/WIREFRAMES.md`)
- [x] Gemini model: `GEMINI_MODEL=gemini-3.5-flash-lite` (never `gemini-2.5-flash`; check current API docs before Phase 5/6)
- [x] Leaderboard: **cumulative per user per match** (`cycle` stays on `predictions`; retention never deletes leaderboard totals)

## Phase 1 Checklist
- [x] Update `ARCHITECTURE.md`, `.env.example`, `PROGRESS.md` with Phase 0 changes and commit
- [x] Scaffold root `package.json`, `client/package.json`, `render.yaml`, `vitest.config.js`, `client/vite.config.js`
- [x] Build server config, DB connector, `User` model, `auth` & `rateLimit` middleware, `errorHandler`, `validation`
- [x] Build `GET /api/health`, `POST /api/auth/signup`, `POST /api/auth/login`, `GET /api/auth/me`
- [x] Build `server/services/seedAdmin.js` and `scripts/seed.js` for env-driven admin user seeding
- [x] Build Phase 1 React + Vite shell with approved design tokens, fonts, Lucide icons, sticky header, over strip, tabs, and Auth modal
- [x] Write & run Vitest + Supertest tests (`tests/auth.test.js`: 10/10 passing)
- [x] Upgrade `mongoose` to `9.13.6` to resolve 2 critical driver advisories (`npm audit --omit=dev` → 0 vulns)
- [x] Build client (`npm run build:client`) and verify Express serves `/api/health`, SPA fallback, security headers, and JSON 404 on same origin
- [x] Update `README.md`, `ARCHITECTURE.md`, `PROGRESS.md`, commit & push
- [ ] **Manual / External:** Create MongoDB Atlas M0 URI + Render Web Service (using `render.yaml`) and verify live `GET /api/health` + signup/login against real MongoDB Atlas

## Done & Verified
- Phase 0 docs committed and pushed with all user decisions.
- All 10 automated tests in `tests/auth.test.js` pass.
- Production client build succeeds (`client/dist`).
- Same-origin Express smoke test passed (`/api/health` 200, `/` 200, SPA fallback 200, `/api/nope` 404, security headers set, `X-Powered-By` disabled).
- `npm audit --omit=dev` (server) and `npm --prefix client audit` both report **0 vulnerabilities**.

## Next Exact Step
Wait for user to deploy Phase 1 on Render with MongoDB Atlas env vars (and optionally share the live URL, or say `continue` to verify live health & move to Phase 2). Do **NOT** start Phase 2 until Phase 1 live link is verified or user directs otherwise.

## Open Problems
- Live MongoDB Atlas connection and live Render URL are **NOT VERIFIED** yet because no `.env` or Atlas URI exists locally.
- Root `devDependencies` (Vitest/Supertest) still show audit notices (0 production vulnerabilities). Will address during Phase 8 hardening.

## Waiting On From User
1. MongoDB Atlas free M0 cluster connection string (`MONGODB_URI`) with network access allowed for Render (`0.0.0.0/0` or Render egress IPs).
2. Render Web Service created from `https://github.com/subhash446/krikbuzz-live` (Blueprint `render.yaml` or manual Node web service) with env vars: `MONGODB_URI`, `JWT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `GEMINI_MODEL=gemini-3.5-flash-lite`.
3. Reply with the **live Render URL** once deployed (do NOT paste secrets in chat) so we can verify `/api/health`, signup/login, and then start Phase 2.

## Running Log: What Broke & How It Was Fixed
- **`mongoose@8.9.5` flagged 2 critical advisories in `mongodb` driver during `npm audit --omit=dev`:** Upgraded to `mongoose@9.13.6`, re-ran `npm test` (10/10 pass) and `npm audit --omit=dev` (`found 0 vulnerabilities`).

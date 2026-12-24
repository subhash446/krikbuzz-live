# Krikbuzz Live

A real-time cricket match centre with AI commentary, guarded match Q&A, live over predictions, and moderated fan chat.

Built as a single deployable Node.js + Express + `ws` + MongoDB Atlas + React/Vite service.

> **Current Phase:** Phase 1 — Skeleton, Health, Auth, Roles, Tests (local verified; live Render deploy awaiting Atlas URI & Render setup).  
> **Live URL:** *(will be added once Render service is deployed)*  
> **Architecture & Data Model:** [ARCHITECTURE.md](ARCHITECTURE.md)  
> **Wireframes:** [docs/WIREFRAMES.md](docs/WIREFRAMES.md)  
> **Full Specification:** [SPEC.md](SPEC.md)

## Feature Status

| Phase | Feature | Status |
|---|---|---|
| 0 | Architecture plan, data model, wireframes, risk log | Done (approved with revisions) |
| 1 | Project skeleton, `/api/health`, auth & roles, tests, first Render deploy | Code & tests done — awaiting Atlas URI + Render deploy |
| 2 | Data model, seeded simulator, pure scoring engine, matches & balls API | Pending |
| 3 | WebSocket fan-out, `since=<seq>` reconnect replay, 50-client load test | Pending |
| 4 | Over predictions, server-side locking, idempotent scoring, cumulative leaderboard | Pending |
| 5 | Fan chat, rate limit (`5/10s`), AI moderation (EN/HI/Hinglish) + fallback | Pending |
| 6 | Async batched AI commentary with cache + guarded Ask the Match | Pending |
| 7 | UI polish, 360px/1280px screenshot audit, accessibility pass | Pending |
| 8 | Hardening, live contract tests, security/secrets scan, final docs | Pending |
| 9 | G2: AI innings summary (3 highlights, verified numbers, cached) | Pending |
| 10 | Bonus: Offline PWA (manifest, icons, service worker) | Pending |
| 11 | Bonus: Voice "Ask the match" (Web Speech API + mute toggle) | Pending |
| 12 | Bonus: Wicket Web Push notifications (opt-in, VAPID, cooldown) | Pending |
| 13 | G1: Two-instance scaling with Redis pub/sub, sim lock, shared rate limit | Pending |

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   npm --prefix client install
   ```
2. Copy `.env.example` to `.env` and fill in your values (never commit `.env`):
   - `MONGODB_URI` (MongoDB Atlas free M0 connection string)
   - `JWT_SECRET` (random string, 32+ characters)
   - `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME`
3. Seed admin (and optional test fan if `TEST_FAN_EMAIL`/`TEST_FAN_PASSWORD` are set):
   ```bash
   npm run seed
   ```
4. Run automated tests:
   ```bash
   npm test
   ```
5. Build client & start production server (same origin):
   ```bash
   npm run build:client
   npm start
   ```
   Or for local dev with hot reload: run `npm run dev` (port `3000`) and `npm --prefix client run dev` (port `5173`, proxies `/api` and `/ws`).

## Test Logins (Configured via Environment)

Test account credentials are never committed to source control. Seeded accounts use `ADMIN_EMAIL`/`ADMIN_PASSWORD` (role: `admin`) and optional `TEST_FAN_EMAIL`/`TEST_FAN_PASSWORD` (role: `fan`) from your environment variables.

## AI Usage Log

| Date | Phase | Tool / Model | What AI Helped With | Verified / Reviewed By |
|---|---|---|---|---|
| 2026-12-23 | 0 | Antigravity (Gemini) | Drafted `ARCHITECTURE.md`, `docs/WIREFRAMES.md`, `.env.example`, `.gitignore`, `README.md`, `PROGRESS.md` | User approved with revisions (2026-12-24) |
| 2026-12-24 | 1 | Antigravity (Gemini) | Scaffolded Express server, Mongoose `User` model, JWT/bcrypt auth, role & rate-limit middleware, seed script, `render.yaml`, React shell with design tokens, and Vitest/Supertest suite; upgraded Mongoose to `9.13.6` after `npm audit` | Verified via `npm test` (10/10 pass), `npm run build:client`, same-origin smoke test, `npm audit --omit=dev` (0 vulns) |

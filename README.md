# Krikbuzz Live

A real-time cricket match centre with AI commentary, guarded match Q&A, live over predictions, and moderated fan chat.

Built as a single deployable Node.js + Express + `ws` + MongoDB Atlas + React/Vite service.

> **Current Phase:** Phase 0 — Plan only (complete, awaiting user approval before Phase 1).  
> **Live URL:** *(will be added in Phase 1)*  
> **Architecture & Data Model:** [ARCHITECTURE.md](ARCHITECTURE.md)  
> **Wireframes:** [docs/WIREFRAMES.md](docs/WIREFRAMES.md)  
> **Full Specification:** [SPEC.md](SPEC.md)

## Feature Status

| Phase | Feature | Status |
|---|---|---|
| 0 | Architecture plan, data model, wireframes, risk log | Done (awaiting approval) |
| 1 | Project skeleton, `/api/health`, auth & roles, tests, first Render deploy | Pending |
| 2 | Data model, seeded simulator, pure scoring engine, matches & balls API | Pending |
| 3 | WebSocket fan-out, `since=<seq>` reconnect replay, 50-client load test | Pending |
| 4 | Over predictions, server-side locking, idempotent scoring, live leaderboard | Pending |
| 5 | Fan chat, rate limit (`5/10s`), AI moderation (EN/HI/Hinglish) + fallback | Pending |
| 6 | Async batched AI commentary with cache + guarded Ask the Match | Pending |
| 7 | UI polish, 360px/1280px screenshot audit, accessibility pass | Pending |
| 8 | Hardening, live contract tests, security/secrets scan, final docs | Pending |
| 9 | G2: AI innings summary (3 highlights, verified numbers, cached) | Pending |
| 10 | Bonus: Offline PWA (manifest, icons, service worker) | Pending |
| 11 | Bonus: Voice "Ask the match" (Web Speech API + mute toggle) | Pending |
| 12 | Bonus: Wicket Web Push notifications (opt-in, VAPID, cooldown) | Pending |
| 13 | G1: Two-instance scaling with Redis pub/sub, sim lock, shared rate limit | Pending |

## Local Setup (Planned for Phase 1)

1. Clone the repo and install dependencies (`npm install`).
2. Copy `.env.example` to `.env` and fill in your local values (never commit `.env`).
3. Run tests and dev server (commands will be added in Phase 1).

## Test Logins (Configured via Environment)

Test account credentials are never committed to source control. Once Phase 1 is deployed, test fan and admin login instructions will reference environment-seeded accounts.

## AI Usage Log

| Date | Phase | Tool / Model | What AI Helped With | Verified / Reviewed By |
|---|---|---|---|---|
| 2026-12-23 | 0 | Antigravity (Gemini) | Drafted `ARCHITECTURE.md`, `docs/WIREFRAMES.md`, `.env.example`, `.gitignore`, `README.md`, `PROGRESS.md` | Pending user approval |

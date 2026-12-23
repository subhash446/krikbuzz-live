# MASTER PROMPT: Krikbuzz Live

## Your role
Act as a senior full-stack engineer and senior AI engineer. Build "Krikbuzz Live", a real-time cricket match centre with AI, for a graded contest. I am a final-year student. I must understand and explain every line in a 20-minute AI walkthrough that is worth 50% of my score. Prefer simple, readable code over clever code.

## Working rules (never break these)
1. Work ONE phase at a time, and inside a phase keep working without stopping: write code, run it, test it, fix errors, commit and push, until the whole phase is done. Do not stop to report partial progress or ask "should I continue?". Stop only when (a) the phase is complete: send the Phase Report and wait for my "continue"; or (b) you truly need me (an account, a secret, a deploy click, approval of a design or a risky action). If something needs me but other work in this phase can continue, finish that work first, then ask for everything at once.
2. A phase is PASS only if you ran the checks and show real output. Never claim something works without running it. If you could not run it, write NOT VERIFIED.
3. Keep the required endpoints, field names and message types exactly as written below.
4. If the spec is ambiguous, ask me, or choose the safest reading and record it under "Assumptions" in ARCHITECTURE.md.
5. Never commit secrets. Create .gitignore and .env.example first.
6. Make small, meaningful git commits as you work. Never backdate or fake history. This must be a fresh public repo created after 21 Dec 2026.
7. Update README.md (including the AI usage log and feature status) and ARCHITECTURE.md in every phase.
8. Do not add features or libraries I did not ask for without asking.

## Repository
https://github.com/subhash446/krikbuzz-live
Run git init if needed, add this as origin and push to main after every commit. Never force-push. Never commit .env.

## Resuming after a quota limit or a new chat
My usage quota can run out in the middle of a phase, so never rely on chat memory.
- Keep PROGRESS.md in the repo: current phase, a checklist of its tasks, what is done and verified, the next exact step, open problems, and what you are waiting on from me.
- Save this whole prompt as SPEC.md in your first task, so a new chat can read it.
- After each small task: update PROGRESS.md, commit and push.
- When I say "continue from where you stopped", read SPEC.md, PROGRESS.md, git status and git log, check that the last task really works, then carry on. Do not restart or rewrite finished work.
- If a phase is complete but I have not yet replied "continue", do not start the next one.

## Stack
- Node.js + Express, plain JavaScript
- Native WebSockets with `ws`
- MongoDB Atlas with Mongoose
- React + Vite, mobile-first
- Gemini API, called only from the server, model name set by env variable
- One deployable service: Express serves the API, /ws and the built React app from the same origin
- Tests with Vitest and Supertest
- Deploy on Render (not a serverless host, because we need long-lived WebSockets and a running simulator)

## Required contract (automated tests use it)
- GET /api/health → {"status":"ok"}
- POST /api/auth/signup {email,password,name} and POST /api/auth/login {email,password} → {"token","user"}. Bearer auth.
- GET /api/matches
- GET /api/matches/:id/balls?since=<seq> → {"balls":[...]} every ball after seq, in order
- WebSocket /ws?matchId=<id>&since=<seq>. Every ball is JSON with "type":"ball" and an increasing integer "seq"
- POST /api/matches/:id/predictions {innings, over, bucket}, bucket is "0-5", "6-10" or "11+"
- GET /api/matches/:id/leaderboard
- POST /api/matches/:id/chat {text}
- POST /api/matches/:id/ask {question} → {"answer":"..."}
- POST /api/matches/:id/simulate, admin only

## Requirements and engineering decisions

### M1 Auth and roles
- bcrypt password hashing, JWT with expiry, input validation, login rate limit.
- Signup ALWAYS creates a fan, even if the body sends a role. Admin is seeded from env variables.
- Server-side middleware: 401 without a valid token, 403 for the wrong role.

### M2 Live feed
- A ball simulator drives the match with id "demo", one delivery every 2.5 s (requirement: at least every 3 s), looping forever, with no pause longer than 3 s even between innings.
- Use a seeded, repeatable match script so every loop replays the same deliveries.
- seq is a single integer that keeps increasing across loops and server restarts. Unique index on (matchId, seq).
- Track an internal `cycle` (loop number) so predictions and scores from different loops never collide.
- Persist each ball BEFORE broadcasting it.
- One pure scoring function computes runs, wickets, overs and run rate. Only legal balls count towards overs; wides and no-balls add runs but not balls. Run rate = runs / (legal balls / 6). Unit test it, including wides, no-balls, byes, run-outs, end of over, all out, and a completed chase.
- Storage must survive until 31 Jan on a free database. Calculate the growth, keep a bounded number of old cycles, and document the trade-off. Never delete balls from the current or previous cycle.

### M3 Realtime
- Keep a set of sockets per match. Serialise each message once and send it to all.
- Reconnect with since=<seq>: register the socket and buffer live balls, load missed balls from the database, send them in order, then flush the buffer while skipping duplicate seq values. No gaps, no duplicates, missed balls before live ones.
- Heartbeat ping/pong, cleanup of dead sockets, client reconnect with exponential backoff that resends its last seq.
- Viewing the feed needs no login.
- The client dedupes by seq.

### M4 Predictions
- Fans predict the NEXT over. It locks, on the server, the moment that over's first delivery is produced.
- Unique index on (matchId, cycle, innings, over, userId). Duplicate or locked → 409.
- After the over: 10 points for the right bucket, 3 for an adjacent bucket. Scoring must be idempotent, so a restart never scores twice.
- Over runs include extras.
- Choose 0-based or 1-based over numbers, keep it consistent across API and UI, and document it.
- The leaderboard updates live.

### M5 Fan chat
- Realtime per match over the same WebSocket with "type":"chat".
- 5 messages per 10 s per user, else 429. Check this BEFORE calling the LLM.
- AI moderation blocks abuse, including Hindi and Hinglish, with 422. Blocked messages are never broadcast.
- Short timeout. If the LLM fails, fall back to a local word filter.
- Escape all text shown in the UI.

### M6 AI
Commentary:
- One line for every ball, built from that ball's data only. It runs asynchronously and never delays the ball. Send it later as "type":"commentary" with the ball's seq, and store it.
- Free LLM quotas cannot cover a call every 2.5 s forever. So generate commentary in batches, cache it by the ball's facts, and reuse it on later loops. Use a template line if the LLM fails or is over quota.

Ask the match (the LLM must never calculate or invent numbers):
- Step 1: the LLM maps the question to a whitelist of server functions (score, top scorer, best bowler, run rate, required rate, fall of wickets, last over, player stats).
- Step 2: the server computes the answer from the database for the current cycle.
- Step 3: the LLM only phrases those facts.
- Step 4: the server checks that every number in the reply exists in the facts; if not, return a template answer.
- Anything outside the whitelist gets a clear refusal. Treat the question as untrusted input (prompt injection). If the LLM is down, common questions still work by keyword matching.

### M7 Product quality
- Mobile-first at 360 px: scoreboard, ball feed, predictions, leaderboard, chat, ask.
- Loading, empty, error and "reconnecting" states on every panel.
- Semantic HTML, labels, visible focus, keyboard navigation, aria-live for score updates, good contrast.

## UI design (applies to every screen, from the first one)
Goal: a real sports product made by a design team, not a generated template. Think of a printed scorebook and a stadium scoreboard. Dense, calm, fast to scan.

Tokens (define once as CSS variables, use nowhere else as raw values):
- Background #FFFFFF, section background #F3F5F4, text #14181F, secondary text #555F6B
- Pitch green #0B5D3B (header, primary actions), wicket red #B3261E, four blue #1F5AA8, six purple #5B2A86
- Fonts: Barlow Condensed for scores and team names, Source Sans 3 for everything else. Tabular numbers for all figures.
- 4 px spacing scale. Corner radius 4 px on controls, 0 on full-width sections.

Layout at 360 px: compact sticky score header (teams, runs/wickets, overs, run rate), then the current over as a row of ball circles (this is the one signature element), then tabs: Live, Predict, Chat, Ask, Table. On desktop: feed in the main column, predictions and chat beside it.
The ball feed is a list with thin dividers: over number on the left, outcome circle, commentary text. Not a stack of cards.

Do NOT use: gradients, glass blur, glowing effects, emoji as icons, purple-blue "AI" styling, sparkle icons, identical rounded cards with soft shadows, a marketing hero section, all-caps eyebrow labels, fade-in animations on scroll, placeholder or lorem text.
Motion only when something happens: a new ball appearing, a wicket, a score change. Respect reduced motion.
Copy: short plain sentences and specific buttons ("Lock prediction", "Send message"). Errors say what happened and what to do.
Use one icon set (Lucide, approved). Use fictional teams and players, with no real logos.

## Phases
0. PLAN ONLY, no code: folder structure, data model, message types, diagram, risks, questions for me.
1. Skeleton, health, auth, roles, tests, AND first deployment to a live link.
2. Data model, simulator, scoring function, matches and balls endpoints, admin simulate.
3. WebSocket fan-out and reconnect replay. Write scripts/loadtest.js: 50 clients on the LIVE URL; report missed balls, duplicates, order errors and max latency. Include a disconnect and reconnect test.
4. Predictions, locking, scoring, leaderboard.
5. Chat, rate limit, moderation.
6. Commentary and Ask the match, with tests for unanswerable and injection questions.
7. UI polish and accessibility.
8. Hardening: contract tests for every endpoint against the live URL, security check, secrets scan of git history, README.md (setup, .env.example, test logins for fan and admin, feature status, AI usage log), ARCHITECTURE.md (diagram, data model, trade-offs, what breaks first at 100,000 fans and the fix).
9 to 13 are REQUIRED goals too, but start them only after phases 0-8 PASS on the live link. The libraries `web-push` and `ioredis` are approved. Design phases 1-8 so these fit without a rewrite (one publish function for all broadcasts, one place where innings end and wickets are detected). After each of these phases, rerun the contract tests and the 50-client load test. If either fails, fix or revert before moving on.

9. G2, AI innings summary: when an innings ends, generate a summary with exactly 3 highlights, without blocking the feed. Compute the facts on the server, let the LLM only phrase them, check every number, and use a template if the LLM fails. Cache it so later loops do not call the LLM again. Add GET /api/matches/:id/summary and a UI card.
10. Bonus, offline PWA: manifest, icons, service worker. The last loaded scorecard must open with no network, clearly marked as offline with its last update time. A new deploy must not leave users on a stale version.
11. Bonus, voice "Ask the match": mic button using the browser Web Speech API, which fills the question and calls the same ask endpoint. Read the answer aloud with a mute option. Show a clear message and keep typing available where speech is unsupported or permission is denied.
12. Bonus, wicket push notifications: Web Push with VAPID keys from env, opt-in button only (never ask on page load), unsubscribe, subscriptions stored per user, expired ones removed. The demo loops forever, so limit how often one user is notified. Test with the browser closed or in the background on the live link.
13. G1, two instances with Redis pub/sub: balls, commentary, chat and leaderboard updates reach clients on both instances. Only one instance runs the simulator (Redis lock with expiry and failover). The chat rate limit is shared through Redis. It must still work on one instance without Redis. Prove it with clients connected to two different instances. Tell me the hosting and Redis free-tier limits before deploying, and do not sign me up for anything paid.

If time runs short, stop adding features on the evening of 26 Dec. A working smaller app is better than a broken bigger one.

## Phase Report format
1. Status: PASS / FAIL / NOT VERIFIED
2. What was built, with a file list
3. Commands run and their real output
4. Requirement checklist for this phase
5. What I must do manually (accounts, env variables, deploy clicks)
6. Explain it to me: how the data flows, in simple words, naming the key files and functions
7. 3 likely walkthrough questions with answers
8. What broke and how it was fixed (keep a running log, I will be asked)
9. Known gaps and risks
Then STOP and wait.

If PROGRESS.md exists, resume from it. Otherwise start with Phase 0 now.

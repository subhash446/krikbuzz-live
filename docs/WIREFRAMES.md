# Krikbuzz Live — Phase 0 Wireframes

> **Design direction:** Printed scorebook meets stadium scoreboard. Dense, calm, high-contrast, fast to scan.  
> **Strict exclusions:** No gradients, glass blur, glows, emoji icons, AI purple-blue styling, sparkles, stacked rounded cards with shadows, marketing hero, all-caps eyebrow labels, or placeholder text.

---

## Design Tokens (single CSS variable file)

| Token | Value | Use |
|---|---|---|
| `--bg-page` | `#FFFFFF` | Main background |
| `--bg-section` | `#F3F5F4` | Strips, table headers, subtle bands |
| `--text-primary` | `#14181F` | Scores, body, headings |
| `--text-secondary` | `#555F6B` | Meta, timestamps, helper text |
| `--pitch-green` | `#0B5D3B` | Sticky score header, primary buttons, active tab underline |
| `--wicket-red` | `#B3261E` | Wicket circle, wicket text, destructive error text |
| `--four-blue` | `#1F5AA8` | Four (4) outcome circle |
| `--six-purple` | `#5B2A86` | Six (6) outcome circle |
| `--border` | `#D7DDD9` | Thin 1px horizontal dividers |
| Display font | `Barlow Condensed` | Scores, team codes, numbers in header |
| Body font | `Source Sans 3` | Commentary, forms, chat, labels (tabular-nums on all figures) |
| Spacing | `4px` scale | 4, 8, 12, 16, 20, 24px |
| Radius | `4px` controls, `0px` full-width sections | Flat architectural look |
| Icons | `Lucide` (16px/18px, stroke 1.75) | Only icon set |

---

## 1. Mobile (360 px) — Live Tab

```text
+----------------------------------+
| [#0B5D3B Pitch Green Header]     |  <-- Sticky, 0px radius, full width
| DCH vs CMN              [Sign in]|  <-- User icon + short button (or initials)
| 48/1  (3.2 ov)      CRR 14.40    |  <-- Barlow Condensed, tabular-nums, aria-live
| * Live                    [Ring] |  <-- Status dot (solid=Live, amber=Reconnecting)
+----------------------------------+
| Current over (Over 4)            |  <-- #F3F5F4 strip, 0px radius
|  ( 4 )  ( 1 )  ( • )  ( 6 )  ( ) |  <-- Signature row of ball circles:
|  blue   plain  dot    purple next|      filled by outcome, empty outline for remaining
|  Rohan 24(11)   Arjun 1/18       |  <-- Active batter / bowler compact line
+----------------------------------+
| [Live] Predict  Chat  Ask  Table |  <-- 5-tab bar, 2px green underline on active
+----------------------------------+
| 3.2   ( 1 )  Pushed into cover,  |  <-- Flat list, 1px #D7DDD9 divider
|              quick single taken. |      NO card borders, NO shadows
+----------------------------------+
| 3.1   ( 4 )  Wide half-volley    |
|              cracked past point. |
+----------------------------------+
| 2.6   ( W )  Caught at mid-off   |  <-- Red circle (#B3261E)
|              trying to clear.    |
+----------------------------------+
| 2.5   ( 0 )  Tight length, back  |
|              to the bowler.      |
+----------------------------------+
| 2.4   ( 6 )  Lofted straight     |  <-- Purple circle (#5B2A86)
|              over long-on.       |
+----------------------------------+
| 2.3  (Wd)   Drifts down leg.     |  <-- Outlined muted circle for extra
+----------------------------------+
```

*Note: When a new ball arrives, its row slides in briefly (subtle, respects `prefers-reduced-motion`). On a wicket, the header briefly highlights the red badge. Commentary fills in smoothly on the same row without shifting layout height.*

---

## 2. Mobile (360 px) — Predict Tab

```text
+----------------------------------+
| [Sticky Score Header + Over Row] |
+----------------------------------+
|  Live [Predict] Chat  Ask  Table |
+----------------------------------+
| Next over: Innings 1, Over 5     |  <-- Clear 1-based label
| Includes extras. Locks at 4.1.   |  <-- Plain helper sentence
|                                  |
| Total runs in Over 5             |
| +--------+  +--------+  +------+ |
| |  0-5   |  |  6-10  |  |  11+ | |  <-- 4px radius toggle buttons, min 44px height
| +--------+  +--------+  +------+ |
|                                  |
| [       Lock prediction        ] |  <-- Full-width #0B5D3B primary button
|                                  |
| Your predictions (this cycle)    |  <-- #F3F5F4 band divider
| -------------------------------- |
| Over 4   6-10   Pending          |  <-- Flat rows, thin dividers
| Over 3   0-5    Actual: 4  +10   |
| Over 2   6-10   Actual: 12  +3   |
| Over 1   11+    Actual: 4   +0   |
+----------------------------------+
```

- **When locked (first ball of Over N produced):** button disabled, message: *"Over 4 is locked because delivery 3.1 has started. Pick Over 5 instead."*
- **When signed out:** replaces form action with *"Sign in to lock a prediction."* + `[Sign in]` button.
- **When server returns 409:** inline red note directly under buttons explaining duplicate or locked state.

---

## 3. Mobile (360 px) — Chat Tab

```text
+----------------------------------+
| [Sticky Score Header + Over Row] |
+----------------------------------+
|  Live  Predict [Chat] Ask  Table |
+----------------------------------+
| Fan chat                     500 |  <-- Quiet count, no badges
| -------------------------------- |
| Priya  18:42                     |  <-- Secondary muted name + tabular time
| Great powerplay from Hawks.      |  <-- Escaped plain text, flat divider
| -------------------------------- |
| Vikram  18:42                    |
| Need a wicket right here.        |
| -------------------------------- |
| Ananya  18:43                    |
| That straight six was clean.     |
| -------------------------------- |
| [ Write a message...           ] |  <-- Sticky bottom composer, 4px radius
| [         Send message         ] |  <-- Clear specific button (rate limit: 5/10s)
+----------------------------------+
```

- **429 rate limit:** *"You sent 5 messages in 10 seconds. Wait a moment and try again."*
- **422 moderation block:** *"That message was blocked by moderation and was not posted. Please keep chat respectful."*

---

## 4. Mobile (360 px) — Ask Tab (Voice added in Phase 11)

```text
+----------------------------------+
| [Sticky Score Header + Over Row] |
+----------------------------------+
|  Live  Predict  Chat [Ask] Table |
+----------------------------------+
| Ask about the current match      |
| Numbers come straight from the   |
| live scorecard.                  |
|                                  |
| [ Ask e.g. Who is top scorer?  ] |  <-- Input with label + [Mic] button in P11
| [         Ask question         ] |
|                                  |
| Quick questions:                 |  <-- Flat bordered chips (4px radius)
| [Score] [Top scorer] [Last over] |
| [Run rate] [Best bowler]         |
| -------------------------------- |
| Q: Who is the top scorer?        |
| A: Rohan Kulkarni leads with 24  |  <-- Plain text answer, [Mute] toggle in P11
|    runs off 11 balls (2 fours,   |      NO purple AI glow, NO sparkle icon
|    1 six).                       |
|    Source: live match stats      |
+----------------------------------+
```

- **Out-of-scope / injection refusal:** *"I can only answer stats questions about the current match (score, top scorer, best bowler, run rate, required rate, fall of wickets, last over, or player stats)."*

---

## 5. Mobile (360 px) — Table Tab (Leaderboard + Scorecard Summary)

```text
+----------------------------------+
| [Sticky Score Header + Over Row] |
+----------------------------------+
|  Live  Predict  Chat  Ask [Table]|
+----------------------------------+
| Prediction table (Cycle 2)       |
| -------------------------------- |
| #   Name          Exact  Pts     |  <-- #F3F5F4 header, tabular-nums
| 1   Priya           2     26     |
| 2   Rakesh          1     19     |
| 3   You             1     13     |
| -------------------------------- |
| Batting — Deccan Hawks           |  <-- Printed scorebook layout
| Batter          R   B  4s  6s SR |
| R. Kulkarni*   24  11   2   1 218|
| K. Menon       12   7   1   0 171|
| M. Deshmukh    10   4   2   0 250|
| -------------------------------- |
| Bowling — Coastal Mariners       |
| Bowler          O   R   W   Econ |
| A. Nair         2.0 18  1   9.00 |
| S. Verma        1.2 28  0  21.00 |
+----------------------------------+
```

*(In Phase 9, an **Innings summary** band with exactly 3 bullet highlights appears cleanly above the batting table once an innings ends.)*

---

## 6. Desktop (1280 px) — Two-Column Match Centre

```text
+------------------------------------------------------------------------------+
| [#0B5D3B Pitch Green Sticky Header — full width, 0px radius]                 |
| DCH 48/1 (3.2 ov)  CRR 14.40   vs CMN  |  Innings 1   * Live  [Priya | Out]  |
+------------------------------------------------------------------------------+
| Current over (Over 4):  (4) (1) (•) (6) ( ) ( )   | Rohan 24(11) | Arjun 1/18|
+-------------------------------------------------+----------------------------+
| Main Column (~65% width)                        | Side Column (~35% width)   |
| [Live Feed]  [Scorecard]  [Ask]                 | [Predict]  [Chat]  [Table] |
| ----------------------------------------------- | -------------------------- |
| 3.2  (1)  Pushed into cover, single taken.      | Next over: Inn 1, Over 5   |
| ----------------------------------------------- | [ 0-5 ]  [ 6-10 ]  [ 11+ ] |
| 3.1  (4)  Wide half-volley cracked past point.  | [    Lock prediction     ] |
| ----------------------------------------------- | -------------------------- |
| 2.6  (W)  Caught at mid-off trying to clear.    | Prediction table (Cycle 2) |
| ----------------------------------------------- | 1  Priya              26   |
| 2.5  (0)  Tight length, back to bowler.         | 2  Rakesh             19   |
| ----------------------------------------------- | -------------------------- |
| 2.4  (6)  Lofted straight over long-on.         | Fan chat                   |
| ----------------------------------------------- | Priya: Great powerplay.    |
| 2.3 (Wd)  Drifts down leg.                      | Vikram: Need a wicket.     |
|                                                 | [ Message... ] [Send msg]  |
+-------------------------------------------------+----------------------------+
```

---

## 7. Required UI States (Every Panel)

| State | Visual & Copy Example |
|---|---|
| **Reconnecting** | Thin amber-bordered notice strip under sticky header: *"Connection lost. Reconnecting to live feed…"* (never clears already-shown score/balls). |
| **Offline (Phase 10)** | Solid neutral strip under header: *"Offline — showing scorecard saved at 18:40."* |
| **Loading** | Plain muted text + subtle neutral hairline bar: *"Loading deliveries…"* (no flashy shimmer). |
| **Empty** | *"No deliveries recorded yet. Waiting for the first ball."* / *"No predictions locked for this cycle yet."* / *"No chat messages yet. Say hello."* |
| **Error** | Clear red left-border note (4px) explaining what happened and what to do: *"Could not load leaderboard. Check your connection and try again."* + `[Retry]` button. |
| **Auth Modal / Dialog** | Clean flat white dialog (4px radius, 1px border, dark backdrop — no glass blur). Toggle between **Sign in** and **Create account**. Email, password, name inputs with visible `<label>` and focus ring (`2px solid #0B5D3B`, `offset 2px`). |

---

## 8. Accessibility Checklist (Applied from Phase 1)

- Semantic HTML: `<header>`, `<main>`, `<nav>`, `<section>`, `<button>`, `<table>`, `<label htmlFor=...>`.
- `aria-live="polite"` on score summary so screen readers announce runs/wickets without interrupting.
- Tab bar uses `role="tablist"`, `role="tab"`, `aria-selected`, arrow-key navigation.
- All text contrast ≥ 4.5:1 (`#14181F` on `#FFFFFF` ≈ 17.5:1; `#FFFFFF` on `#0B5D3B` ≈ 7.9:1; `#555F6B` on `#FFFFFF` ≈ 6.4:1).
- Visible `:focus-visible` outlines on every interactive element.
- `prefers-reduced-motion: reduce` disables ball/wicket transitions.
- Minimum touch target `44×44px` on mobile controls.

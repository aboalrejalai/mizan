---
goal: Turn the stage into a live demo where every judge's phone follows one real-time outage from a single QR
status: Done
risk: high
date_created: 2026-12-08
branch: feat/002-mizan-ui
series:
part:
milestone: https://github.com/aboalrejalai/mizan/milestone/3
---
<!-- status: Planned | In progress | In review | Approved | Shipped | Completed | Deprecated | On Hold
     Same branch as plan 002: both ship in one pull request. -->


# Mizan live demo (v0.3.0)

## Overview
**Now:** The 0.2.0 screens follow a scripted story clock (9:00 to 13:00) that lives in one browser. The judges' phones are not connected, and the stage is dark.
**After:** The presenter starts the outage on a light `/stage`. Every time shown is the real wall-clock time of the demo. Judges scan one QR, open `/join`, and the server gives each phone its own simulated customer. Each phone follows the outage live: notice, status, restore, the credit or validity extension computed from the real outage duration, and a verifiable certificate.
**For the owner:** No fake 9:00 AM. What the judges see on their phones is what happened in the room, at the time it happened.

### Goals
- One QR, any number of phones, each with its own customer (postpaid, prepaid, remote worker, in turn).
- Every timestamp and duration comes from the real clock.
- Runs from one laptop with no deploy; phones reach it over the LAN or a temporary tunnel.

### Non-Goals
- No deploy to a public link (the 0.1.0 `workers.dev` deployment was retired).
- No real operator data, SMS or push notifications.

## 1. Requirements and constraints
- **REQ-001**: Names and line numbers are generated and masked; no real person or number.
- **REQ-002**: Only the presenter can start, update, restore or reset the outage (presenter key).
- **REQ-003**: Credit and validity extension are computed by `src/core/engine` from the real outage duration and the current rules.
- **CON-001**: Light mode only, the stage included.
- **CON-002**: Must work on venue Wi-Fi or a phone hotspot.

## 2. Decisions
- **D1**: Reuse the 0.1.0 Durable Object room and reducer (`worker/room.ts`, `src/core/room`) instead of a new realtime service.
- **D2**: Run the Worker locally through `@cloudflare/vite-plugin`; no deploy needed.
- **D3**: The server assigns the persona on join, rotating postpaid, prepaid, remote worker.

## 4. Tasks
<!-- Task ids continue from plan 002 (TASK-024 to TASK-039). -->

- [x] TASK-040 #40: Remove dark mode; make the stage light
  - Done: the stage uses the light Saudi Soft theme; no dark variant remains anywhere
  - Check: `grep -rl "dark" src/features/stage src/pages/stage` → no dark theme; open `/stage` → light
  - Files: `src/features/stage/**`, `src/pages/stage/**`, `src/components/map/IncidentMap.tsx`
- [x] TASK-041 (high) #46: Live Durable Object room with the real clock
  - Done: the stage drives the room; cut, update and restore carry real timestamps; every connected screen gets the new state
  - Check: `bun run dev`, open `/stage` and `/join` in two tabs, start the outage → the join tab shows the outage with the current time within 2 seconds
  - Files: `worker/**`, `wrangler.jsonc`, `src/live/**`, `src/story/story.tsx`, `scripts/live-smoke.ts`
  - Risk: without the presenter key check, anyone in the hall with the link could control the demo
- [x] TASK-042 #41: One QR join with rotating personas
  - Done: the stage QR opens `/join`; each phone gets the next persona with a generated name and masked line number, kept on reload
  - Check: open `/join` in three fresh browser profiles → postpaid, prepaid, remote worker, each with a different name
  - Files: `src/App.tsx` (join route), `src/pages/join/**`, `src/features/stage/StageQr.tsx`, `src/live/model.ts`
- [x] TASK-043 #42: The phone follows the live outage
  - Done: notice, live status, restore with credit (postpaid) or validity extension (prepaid) from the real duration, and a certificate that verifies
  - Check: run an outage for 2 minutes → the restore message names about 2 minutes; the certificate QR opens `/verify/:id` → verified
  - Files: `src/pages/app/**`, `src/features/phone/**`
- [x] TASK-044 #43: Phone access over LAN or a tunnel
  - Done: the QR uses an address phones can reach (LAN IP or tunnel URL); the runbook explains both
  - Check: a real phone on the same Wi-Fi scans the stage QR → `/join` loads
  - Files: `vite.config.ts`, `docs/demo-runbook.md`
- [x] TASK-045 #44: Presentation deck
  - Done: a short deck for the pitch: problem with evidence, the live demo, business model, risks
  - Check: owner reviews the deck end to end
  - Files: `docs/pitch/**`
- [x] TASK-046 #45: Repository documentation
  - Done: README, LICENSE, SECURITY, CONTRIBUTING, CODE_OF_CONDUCT, CHANGELOG, architecture, demo runbook, research notes split from `IDEA.md`, issue and pull request templates, CI workflow, plans 002 and 003
  - Check: every relative link in the docs points to a file that exists
  - Files: `README.md`, `LICENSE`, `SECURITY.md`, `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `CHANGELOG.md`, `docs/**`, `.github/**`, `.agents/plans/00{2,3}-*.plan.md`, `.gitignore`
- Checkpoint: `bun test && bun run typecheck && bun run build` pass. Owner: full rehearsal with three real phones, under 4 minutes.

## 6. Risks
| ID | Risk | Impact | Mitigation |
|----|------|--------|------------|
| RISK-001 | Venue Wi-Fi isolates clients, so phones cannot reach the laptop | High | Phone hotspot, or a temporary tunnel (TASK-044) |
| RISK-002 | A tunnel host is refused by the Vite dev server | Med | Allow the host in `server.allowedHosts` |
| RISK-003 | A long real outage makes the demo slow | Med | The presenter restores after a minute or two; durations are real but short |
| RISK-004 | Many judges join at once | Low | The room broadcasts one state; tested with several tabs |

## 9. Implementation Log
- TASK-046 · docs written and every relative link checked to exist · evidence: none · deviation: `docs/demo-script.md` now points to `docs/demo-runbook.md`
- TASK-040 · `grep -rn "dark:" src` → no matches; `/stage` checked in the browser → light · deviation: dark mode removed from the whole site at the owner's request (2026-12-08), not only the stage: `.dark` tokens, every `dark:` class in `components/ui`, the dark map style and the `stage-dark` map views
- TASK-041 · `bun scripts/live-smoke.ts` → all live checks passed (phone followed the presenter in 3 ms with the real start time; a phone socket gets "presenter only") · deviation: the room is a new `Live` Durable Object (`worker/live.ts`) and the shared model is `src/live/`; the presenter is any socket opened from this laptop (localhost) or holding the presenter key
- TASK-042 · `/join` opened in fresh tabs → postpaid, prepaid, remote in turn, each with its own name and masked line, kept on reload · deviation: certificate numbers for joined phones start at MZC-2026-007001 so they never collide with the Yasmin line certificates
- TASK-043 · browser walk at 375×812: join → stage steps 1–7 → the phone got the notice, the restore screen with the real duration and credit, and certificate MZC-2026-007003, which `/verify/MZC-2026-007003` shows as valid · deviation: stage, console, ops and verify screens also moved to the real clock (`heroFacts` in `src/features/incident/data.ts`) so no screen contradicts the phones
- TASK-044 · the stage QR shows `10.228.246.101:5173/join` (LAN IP from `vite.config.ts`); `PUBLIC_URL` overrides it for a tunnel; runbook steps 5–7 updated · real-phone scan left for the owner's rehearsal
- TASK-045 · `docs/pitch/Mizan-Telethon-2026.pptx` and `docs/pitch/slides-content.md`; the Google Slides deck filled with the same content · team name and members left for the owner
- Checkpoint · `bun test` → 46 pass; `bunx tsc -b` → pass; `bun run build` → built · owner rehearsal with three real phones still to do

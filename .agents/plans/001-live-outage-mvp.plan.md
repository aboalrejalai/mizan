---
goal: Build the "Live Outage" hackathon MVP of Mizan, where the judges live one outage on their own phones
status: In review
risk: high
date_created: 2026-12-07
branch: feat/001-live-outage-mvp
series:
part:
milestone: https://github.com/aboalrejalai/mizan/milestone/1
---
<!-- status: Planned | In progress | In review | Approved | Shipped | Completed | Deprecated | On Hold
     The kickoff line runs this plan: the kickoff-implement skill builds it task by task, then invokes kickoff-review;
     the kickoff-ship skill merges it once the owner says "اعتمد". Any agent working this plan uses those skills. -->


# Mizan MVP: the Live Outage demo

## Overview
**Now:** The repo has only the idea (`IDEA.md`). There is no code.
**After:** One web app with four screens that share one live outage: the big screen, the judges' phones, the operator dashboard, and the certificate check page. It runs on Cloudflare at a public link.
**For the owner:** You press one button and a cable is cut on the big screen. The judges' phones get the message, the prepaid counter freezes, the scale balances when service returns, and a judge checks a certificate by scanning it.

### The Problem
Slides cannot make judges feel an outage. Mizan's value is a chain of moments (notice, freeze, entitlement, certificate, audit log). The MVP turns each claim in `IDEA.md` into a moment the judges live on their own phones, driven by one shared event stream.

### Goals
- One outage, triggered live, reaches every connected screen in under 2 seconds.
- The judges join from their phones by scanning a QR code, with no sign-up.
- A certificate can be checked by a second phone, and a changed certificate fails the check.
- The full demo runs in 4 minutes, and still runs from one laptop if the venue internet fails.

### Non-Goals
- No real network, billing or SMS integration. All data is simulated and says so.
- No real operator brand. The operator is "مشغّل تجريبي" (Demo Operator).
- No user accounts, no database, no real push notifications.
- No production hardening (load, multi-tenant, admin roles).

## 1. Requirements and constraints
- **REQ-001**: The entitlement rule is data (JSON), not code, and a change to it recomputes every line live.
- **REQ-002**: Every screen is Arabic first (RTL). Customer messages also have English.
- **REQ-003**: The verify page shows only what the certificate holds (no phone number, no name).
- **REQ-004**: Any number that is not measured (for example call savings) is labelled "مثال توضيحي" (illustration) on screen.
- **CON-001**: MVP only. Keep libraries and process to the minimum (owner rule).
- **CON-002**: No imitation of stc, Mobily, Zain or any real brand.
- **CON-003**: Identity: navy base, amber for outage, calm green reserved for the moment the scale balances. Font: IBM Plex Sans Arabic.

### Critical User Journeys
- **CUJ-1: Judge joins**: Given the big screen shows a QR code; When a judge scans it; Then their phone opens the room with one persona (postpaid, prepaid, or remote worker).
- **CUJ-2: Outage**: Given judges are joined; When the presenter cuts the cable; Then the map darkens and every phone shows the outage message with cause, repair window and next update time.
- **CUJ-3: Restore**: Given an outage is running; When the presenter restores service; Then phones show the restore message with what was not charged or extended, and the scale balances.
- **CUJ-4: Certificate**: Given service is restored; When the remote-worker judge opens the certificate and another judge scans its QR; Then the verify page shows "verified" with the same times.
- **CUJ-5: Operator decides**: Given the operator dashboard is open; When a judge changes the rule (for example excludes "third-party cut"); Then entitlements on every screen change and the audit log records the change.

## 2. Decisions
- **D1**: One plan, not a series, because the owner asked for the MVP with minimum process. Kept under 40 tasks.
- **D2**: One Cloudflare Worker serves the app and the live room. A Durable Object holds each room's state and broadcasts over WebSocket. Rejected: a separate Node server (needs hosting) and a hosted realtime service (new account and vendor).
- **D3**: One shared core (`src/core/`): the room reducer, the entitlement engine and the messages are pure TypeScript used by the Worker and by the browser. This is what makes the offline fallback cheap.
- **D4**: The map is our own SVG, not real map tiles. Full control of animation, no network dependency on stage.
- **D5**: The phone "message" is a full-screen takeover with sound and flash, plus vibration where the browser supports it (not iPhone). Rejected: real push notifications (needs permission and home-screen install).
- **D6**: Certificates are signed with Ed25519 through the platform Web Crypto API. The QR holds the certificate id; the verify page checks the signature on the server.
- **D7**: Libraries kept to: React, Vite, Tailwind, the Cloudflare Vite plugin, Motion (spring physics for the scale), and a QR code generator. The platform has no QR generator and no spring animation helper.

### Technical Plan
```
 presenter keys ─┐
                 ▼
  /screen  ◄──► Worker ──► Durable Object "room" (state = reduce(events))
  /join    ◄──►   │            │ broadcast state to all sockets
  /operator◄──►   │            ▼
  /verify/:id ──► /api/cert/:id  (sign on restore, verify on read)

  src/core/ (shared): sim data · engine(rules) · messages(ar/en) · room reducer
  Offline mode: same reducer in the browser, tabs synced by BroadcastChannel
```
State owner: the Durable Object. Screens never keep their own copy beyond the last state they received. Control events need the presenter key; judges' phones can only send `join`, and the operator screen can send `set_rule`.

## 3. Dependencies
- **DEP-001**: react, react-dom, vite, typescript, tailwindcss: TASK-001
- **DEP-002**: @cloudflare/vite-plugin, wrangler (dev only): TASK-001
- **DEP-003**: motion: TASK-014
- **DEP-004**: qrcode (or the smallest maintained equivalent): TASK-012
- **DEP-005**: IBM Plex Sans Arabic from Google Fonts: TASK-001

## 4. Tasks
<!-- kickoff-implement finds tasks by the exact "- [ ] TASK-NNN" prefix. One entry per task: the line, then Done, Check and Files (or Kind and Files); a (high) task adds Risk. -->

### Phase 1: Foundation and core logic
- [x] TASK-001 #1: App skeleton on Cloudflare with four route stubs, RTL and the font
  - Done: `/screen`, `/join`, `/operator` and `/verify/:id` each render a titled stub in RTL with IBM Plex Sans Arabic; the Worker serves the app
  - Check: `bun run build` → pass; `bun run dev` then open each route → its stub title shows
  - Files: `package.json`, `vite.config.ts`, `wrangler.jsonc`, `tsconfig*.json`, `index.html`, `src/main.tsx`, `src/app/**`, `worker/index.ts`
- [x] TASK-002 #2: Identity: colour tokens, the Mizan logo, and a `/brand` page
  - Done: tokens for navy, amber, balance-green and text in light and dark; SVG logo where the dot of ن is the scale's pivot; `/brand` shows logo, colours, type scale
  - Check: `bun run build` → pass; open `/brand` → logo and all tokens visible
  - Files: `src/styles/**`, `src/brand/**`, `src/app/routes/brand.tsx`
  - Owner: approve the logo and colours before Phase 4
- [x] TASK-003 [P] #3: Simulated neighbourhood data
  - Done: a fixed seed gives the Demo Operator, one neighbourhood with towers and a cable path, about 120 lines (postpaid and prepaid with validity dates), and 3 persona lines
  - Check: `bun test src/core/sim` → pass (same seed gives same data; 3 personas, both billing types present)
  - Files: `src/core/sim/**`
- [x] TASK-004 [P] #4: Entitlement engine driven by JSON rules
  - Done: `computeEntitlements(outage, lines, rules)` returns, per line, not-charged minutes (postpaid) or validity extension (prepaid); rules support minimum duration, excluded causes, and a 30-day repeat counter
  - Check: `bun test src/core/engine` → pass, including the `IDEA.md` example (4 h cable cut → 4 h not charged; prepaid extended by the outage time) and an excluded cause giving zero
  - Files: `src/core/engine/**`, `src/core/rules/default.json`
- [x] TASK-005 [P] #5: Customer messages in Arabic and English
  - Done: notice, scheduled update and restore messages built from the outage and each line's entitlement, matching the tone in `IDEA.md`
  - Check: `bun test src/core/messages` → pass (restore text names the hours not charged; English and Arabic both produced)
  - Files: `src/core/messages/**`
- Checkpoint: `bun test && bun run build` pass. Owner: open `/brand` and approve the identity.

### Phase 2: The live room (backbone)
- [x] TASK-006 #6: Room reducer and event types
  - Done: events `join`, `cut`, `update`, `restore`, `set_rule`, `reset` fold into one room state (outage, lines, entitlements, messages sent, audit log); every event adds an audit entry
  - Check: `bun test src/core/room` → pass (replaying the demo script gives the expected final state; `set_rule` recomputes entitlements)
  - Files: `src/core/room/**`
- [x] TASK-007 (high) #7: Durable Object room with WebSocket and the presenter key
  - Done: `/api/room/:code/ws` joins a room; the object applies events and broadcasts state to every socket; `cut`, `update`, `restore`, `reset` are refused without the presenter key; `set_rule` only from the operator role
  - Check: `bun run dev` then `bun scripts/room-smoke.ts` → `ok: 2 clients got state after cut; event without key refused`
  - Files: `worker/room.ts`, `worker/index.ts`, `wrangler.jsonc`, `scripts/room-smoke.ts`
  - Risk: without the key check, anyone in the hall with the link could cut or reset the demo on stage
- [x] TASK-008 #8: `useRoom` hook with reconnect
  - Done: screens get live state from the room, reconnect after a dropped socket, and show a small "reconnecting" badge
  - Check: `bun test src/app/room` → pass; in the browser, stop and restart `bun run dev` → the badge shows, then state returns
  - Files: `src/app/room/**`
- [x] TASK-009 #9: Presenter controls on the big screen
  - Done: keyboard keys and a hidden panel send cut, update, restore and reset with the presenter key from the URL
  - Check: open `/screen?key=...` and `/join` in two tabs; press the cut key → the `/join` tab shows "outage" within 2 seconds
  - Files: `src/app/routes/screen.tsx`, `src/app/presenter/**`
- Checkpoint: `bun test && bun scripts/room-smoke.ts` pass. Owner: open the big screen and your phone on the dev link, press cut, see your phone change.

### Phase 3: The judges' phones
- [x] TASK-010 #10: Join by QR with a persona
  - Done: the big screen shows a QR to `/join?room=CODE`; each phone gets the next persona (postpaid, prepaid, remote worker) and keeps it on reload
  - Check: open `/join?room=TEST` in three private tabs → three different persona cards
  - Files: `src/app/routes/join.tsx`, `src/app/phone/persona/**`, `src/app/routes/screen.tsx`
- [x] TASK-011 #11: Full-screen incoming message with sound and flash
  - Done: notice, update and restore messages take over the phone screen with sound, flash, and vibration where supported; an AR/EN switch
  - Check: with a joined tab, press cut then restore on `/screen` → the tab shows the notice, then the restore message with the hours not charged
  - Files: `src/app/phone/message/**`, `public/sounds/**`
  - Owner: try it on your own iPhone and say if it feels like a real message
- [x] TASK-012 #12: Prepaid freeze and postpaid bill line
  - Done: the prepaid persona's validity counter visibly freezes during the outage and shows the extension after restore; the postpaid persona sees the bill line "لم تُحتسب فترة الانقطاع"
  - Check: run cut → wait 10 s → restore; the prepaid tab counter did not move during the outage and then shows `+` the outage time
  - Files: `src/app/phone/prepaid/**`, `src/app/phone/postpaid/**`
- Checkpoint: `bun test && bun run build` pass. Owner: join with your phone, live one outage end to end.

### Phase 4: The big screen
- [x] TASK-013 #13: SVG neighbourhood map with the cable cut
  - Done: towers and line dots from the sim data; on cut, a digger crosses the cable, the area turns amber and the dots go out one by one; on restore they come back
  - Check: open `/screen`, press cut → animation plays and the dark-dot count equals the affected-lines count shown in the corner
  - Files: `src/app/screen/map/**`
- [x] TASK-014 #14: The scale (الميزان)
  - Done: two pans, "what was lost" and "what was returned"; each entitlement paid tilts it with spring motion; it settles level and turns balance-green on restore
  - Check: run cut → restore → the scale ends level and green; `bun test src/app/screen/scale` → pass (tilt is 0 when returned equals lost)
  - Files: `src/app/screen/scale/**`
  - Owner: judge the motion: does it feel like a real scale?
- [x] TASK-015 #15: Timeline scrubber with "today" vs "with Mizan"
  - Done: dragging from 9:00 to 13:00 replays the outage; a split shows "today" (silence, rising calls and complaints) against "with Mizan"; illustrative numbers carry the label "مثال توضيحي"
  - Check: drag the scrubber to 11:00 → the update message shows on the Mizan side; the label is visible on every unmeasured number
  - Files: `src/app/screen/timeline/**`, `src/app/routes/screen.tsx`
- Checkpoint: `bun run build` passes. Owner: watch the big screen run one full outage.

### Phase 5: The outage certificate
- [x] TASK-016 (high) #16: Sign and serve certificates
  - Done: on restore, each affected line gets a certificate (case id, service, area, start, end, duration) signed with an Ed25519 key kept as a Worker secret; `GET /api/cert/:id` returns it with its signature check
  - Check: `bun test src/core/cert` → pass (valid signature verifies; one changed field fails); `bun scripts/room-smoke.ts --cert` → `ok: cert verified`
  - Files: `src/core/cert/**`, `worker/cert.ts`, `worker/index.ts`, `scripts/room-smoke.ts`, `.dev.vars.example`
  - Risk: a leaked or committed key lets anyone forge "verified" certificates, which breaks the main trust claim in front of the judges
- [x] TASK-017 #17: Certificate view with QR on the phone
  - Done: the remote-worker persona opens its certificate after restore, with a QR pointing to `/verify/:id`, printable
  - Check: after restore, open the certificate in the remote-worker tab → QR shows and decodes to the verify link
  - Files: `src/app/phone/certificate/**`
- [x] TASK-018 #18: Verify page
  - Done: `/verify/:id` shows the certificate fields and "موثقة" when the signature is valid, or "غير صالحة" when not; no name or phone number shown
  - Check: open a real id → "موثقة"; open a made-up id → "غير صالحة"
  - Files: `src/app/routes/verify.tsx`
- Checkpoint: `bun test` passes. Owner: scan the certificate with a second phone.

### Phase 6: The operator dashboard
- [x] TASK-019 #19: Dashboard with live numbers and the audit log
  - Done: affected lines, messages sent, entitlements paid, and the audit log table, all live from the room
  - Check: run cut → restore → counts match the room state; the log has one row per event
  - Files: `src/app/routes/operator.tsx`, `src/app/operator/**`
- [x] TASK-020 #20: Rule editor
  - Done: minimum duration and excluded causes can be changed; the change goes out as `set_rule`, recomputes everywhere, and is logged
  - Check: exclude "third-party cut" during an outage → entitlements drop to zero on all screens and the log shows the change
  - Files: `src/app/operator/rules/**`
- [x] TASK-021 #21: Export the audit log
  - Done: a "ready for the regulator" print view (save as PDF) and a CSV download of the log
  - Check: click export → the print view opens with all rows; the CSV row count equals the log rows
  - Files: `src/app/operator/export/**`
- Checkpoint: `bun test && bun run build` pass. Owner: change a rule live and export the log.

### Phase 7: Ready for the stage
- [x] TASK-022 #22: Offline fallback
  - Done: if the room cannot connect, the presenter switches to local mode; the same reducer runs in the browser and tabs on the laptop sync by BroadcastChannel; on-screen phone mockups stand in for the judges' phones
  - Check: stop the dev server, open `/screen?local=1` and `/operator?local=1` → cut and restore still work in both tabs
  - Files: `src/app/room/**`, `src/app/screen/mockups/**`
- [x] TASK-023 (high) #23: Deploy to Cloudflare and write the demo script
  - Done: the app is live on a workers.dev link with the presenter key and signing key set as secrets; `docs/demo-script.md` gives the 4-minute run second by second; README has run and deploy steps
  - Check: `bunx wrangler deploy` → URL printed; `bun scripts/room-smoke.ts --url <deployed>` → `ok`
  - Files: `wrangler.jsonc`, `docs/demo-script.md`, `README.md`
  - Risk: a secret set wrong or missing blanks the certificate check or opens the controls on the live link
  - Owner: sign in to Cloudflare for the deploy, then do one full rehearsal on real phones
- Checkpoint: `bun test && bun run build` pass, deployed smoke test `ok`. Owner: full rehearsal with three phones, timed under 4 minutes.

## 6. Risks
| ID | Risk | Impact | Mitigation |
|----|------|--------|------------|
| RISK-001 | Venue internet fails during the demo | High | Offline mode (TASK-022), rehearsed. Local mode issues no certificates (key is server-side): if offline, show the certificate from a phone hotspot or skip that moment |
| RISK-002 | iPhone blocks sound until a tap and has no vibration | Med | "Join" button tap unlocks audio; flash is the main signal |
| RISK-003 | A judge expects real network data | Med | Screens and script say "simulated data" up front, as `IDEA.md` does |
| RISK-004 | Secrets leak into the repo | High | Only `.dev.vars.example` is committed; `.dev.vars` is in `.gitignore` |
| RISK-005 | Vite re-optimizes dependencies while running and loads two copies of React (blank page) | High | `optimizeDeps.include` pins react, motion, uqr; start the demo from a fresh `bun run dev` or the deployed link |
| RISK-006 | The new `workers.dev` link showed a "Safety warning" page in Chrome (agent browser) although the server answers 200 | High | Owner opens the link on his own phone before the demo; if phones warn too, put the Worker on a custom domain |
| ASM-001 | Judges will scan a QR with their phones | | Mockups on screen cover judges who do not join |

### Non-Functional Requirements
- **Security and privacy**: presenter key and signing key are Worker secrets; no personal data exists (all simulated).
- **Performance**: an event reaches every screen in under 2 seconds on venue Wi-Fi.
- **Rollout and rollback**: a demo link only; redeploy the previous version to roll back.

## 7. Open questions
- Hackathon date and team size. Default: one builder, all phases in order.

## 8. Rollback
- Each task is one commit; revert the commit. For the live link, `bunx wrangler rollback` returns to the previous deploy.

## 8.5 Plan Review
Plan review: not run (owner asked for the MVP with the minimum process; 2026-12-07)

## 9. Implementation Log
- TASK-001 · #1 · `bun run build` → pass (client + worker built); browser on `bun run dev`: /screen, /join, /operator, /verify/abc123 each show their stub title, `/api/health` → `{"ok":true}` · evidence: none · deviation: added `.claude/launch.json`, `.gitignore`, `src/styles/index.css`, `bun.lock` (setup files the task needs); tiny in-house path router instead of a router library (CON-001)
- TASK-002 · #2 · `bun run build` → pass; browser `/brand` → logo (tilted and level), 7 colour tokens and type scale visible · evidence: .agents/plans/evidence/001/task-002-brand.jpg · deviation: also edited `src/app/App.tsx` to add the route
  - Owner action: approve the logo and colours (asked at the Phase 1 checkpoint)
- TASK-003 · #3 · `bun test src/core/sim` → pass (4 tests: same seed same world, 120 lines both billing types, 3 personas on the cut cable, demo operator) · evidence: none · deviation: none
- TASK-004 · #4 · `bun test src/core/engine` → pass (7 tests incl. IDEA.md 4 h example, prepaid +240 min, excluded cause → 0, below minimum → 0, repeat counter) · evidence: none · deviation: none
- TASK-005 · #5 · `bun test src/core/messages` → pass (5 tests: Arabic/English times and durations, notice has cause + window + next update, restore names "4 ساعات", ineligible makes no promise) · evidence: none · deviation: none
- Checkpoint Phase 1 · `bun test && bun run build` → 16 pass, 0 fail; build pass · owner check of `/brand` pending (logo and colours)
- TASK-006 · #6 · `bun test src/core/room` → pass (5 tests: demo script replay → restored, personas postpaid/prepaid/remote, 45 lines, 240 min each; audit per applied event; set_rule recomputes; reset keeps members) · evidence: none · deviation: none
  - Decision: entitlements are derived from (outage, rules, story clock), never stored in room state, so a rule change recomputes everywhere.
- TASK-007 · #7 · `bun run dev` + `bun scripts/room-smoke.ts` → `ok: 2 clients got state after cut (5 ms); event without key refused` · evidence: none · deviation: added `worker/env.ts` (shared Env type) and `.dev.vars.example` early (planned in TASK-016); `.dev.vars` is git-ignored
  - Decision: the operator role also needs the presenter key (the dashboard is opened from the presenter laptop and handed to a judge); members can only `join`, and only as themselves.
  - Decision: the smoke script already has a `--cert` mode, used by TASK-016.
- TASK-008 · #8 · `bun test src/app/room` → pass (3 tests: url with role/key/member, backoff 0.5→5 s, reconnect after a drop with status sequence connecting→open→reconnecting→open) · evidence: none · deviation: the browser half of the check (restart dev server → badge → state returns) needs a screen that uses the hook, so it runs with TASK-009
- TASK-009 · #9 · browser: `/screen?room=T9&key=…` + `/join?room=T9`; pressed C → join tab h1 = "outage · عطل" within 1 s; key removed from the address bar · evidence: .agents/plans/evidence/001/task-009-screen-cut.jpg · deviation: added `src/app/lib/storage.ts` and a minimal `/join` wiring (full join page is TASK-010)
  - TASK-008 browser half: stopped the dev server → join tab badge "إعادة الاتصال…"; restarted → badge gone, state "outage" returned (room state survives in Durable Object storage).
- Checkpoint Phase 2 · `bun test && bun scripts/room-smoke.ts` → 24 pass, 0 fail; `ok: 2 clients got state after cut`
- TASK-010 · #10 · browser, room T10: three phones (main tab + two iframes with fresh member ids) tapped "انضم" → personas `postpaid | prepaid (kept on reload) | remote (kept on reload)`; big screen shows the join QR and "3 منضم" · evidence: .agents/plans/evidence/001/task-010-screen-qr.jpg, task-010-phone-persona.jpg · deviation: added `uqr` (QR library, planned for TASK-017) and `src/app/ui/Qr.tsx` here because the join QR needs it; `src/app/phone/Phone.tsx` holds the phone layout used by TASK-011/012
  - Note: one desktop browser shares localStorage, so the "three private tabs" check used iframes with a fresh member id each.
  - Deviation: the phone component files for TASK-011/012 (message, sound, prepaid, postpaid, CSS motion) are in this commit too, because `Phone.tsx` imports them and every commit must build; TASK-011/012 commits carry their checks and fixes.
- TASK-011 · #11 · browser, room T11 (mobile 375×812): presenter cut → phone takeover `notice` with "السبب: قطع كيبل من طرف ثالث. الإصلاح المتوقع بين 12:00 ظهرًا و1:00 ظهرًا. التحديث القادم 11:00 صباحًا."; restore → takeover `restore` "لم نحتسب عليك 4 ساعات في فاتورتك." · evidence: .agents/plans/evidence/001/task-011-notice.jpg, task-011-restore.jpg · deviation: the chime is made with Web Audio, so no `public/sounds/**` file; channel label shows "رسالة نصية" for home lines and "إشعار التطبيق عبر Wi-Fi" for mobile lines (IDEA.md risk: a phone with no service gets no SMS); signal bars set to LTR
  - Owner action: try it on your own iPhone (tap "انضم" first so sound is allowed).
- TASK-012 · #12 · browser, room T11: prepaid phone counter `data-validity` 2076418 at cut and 2076418 after 10 s (frozen, "❄︎ متوقفة وقت العطل"); after restore 2090817 (+14400 s ≈ +4 ساعات, badge "+4 ساعات"); postpaid bill line "لم تُحتسب فترة الانقطاع (4 ساعات) −2.22", total 396.78 · evidence: .agents/plans/evidence/001/task-011-restore.jpg · deviation: code landed in the TASK-010 commit (see there)
- Checkpoint Phase 3 · `bun test && bun run build` → 24 pass, 0 fail; build pass · owner check on a real phone pending
- TASK-013 · #13 · browser `/screen?room=T13` at 1600×900: pressed C → digger crosses, cable C2 turns amber dashed, glow over 3 towers; `[data-off]` dots = 45 = corner count "45 خطًا متأثرًا"; after restore `[data-off]` = 0 (dots relight green) · evidence: .agents/plans/evidence/001/task-013-map-cut.jpg · deviation: added `motion` here (planned for TASK-014) since the digger uses it
- TASK-014 · #14 · `bun test src/app/screen/scale` → 5 pass (tilt 0 when returned = lost, full tilt when nothing returned); browser: during outage `data-tilt`=14 toward the lost pan; after restore returned hours count up and the scale ends `data-tilt`=0, `data-balanced`=true, green, caption "اعتدل الميزان: أُدّي الحق قبل أن يُطلب" · evidence: .agents/plans/evidence/001/task-014-scale-balanced.jpg · deviation: none
  - Owner action: judge the motion on the big screen (does it feel like a real scale?).
- TASK-015 · #15 · `bun test src/app/screen/timeline` → 3 pass; browser: dragged scrubber to 660 (11:00) → Mizan column shows "رسالة التحديث في موعدها", Today column has no restore yet; both call counters carry "مثال توضيحي"; whole stage now fits one 16:9 screen · evidence: .agents/plans/evidence/001/task-014-scale-balanced.jpg · deviation: added `timeline.test.ts` for the feeds; screen layout (`src/app/routes/screen.tsx`) committed here because it wires map, scale and timeline together; scale digits switched to Western numerals for consistency
- Checkpoint Phase 4 · `bun run build` → pass; `bun test` → 32 pass, 0 fail · owner to watch one full outage on the big screen
- TASK-016 · #16 · `bun test src/core/cert` → 4 pass (valid signature verifies; one changed field fails; other key fails; junk rejected); `bun scripts/room-smoke.ts --cert` → `ok: cert verified` (and a changed id does not verify) · evidence: none · deviation: certificates are self-contained (id = payload + signature), so the server stores nothing and `GET /api/cert/:id` verifies statelessly; added `scripts/gen-cert-key.ts`; `RoomState.certificates` added to `src/core/room` (set by the server on restore, cleared on cut)
  - Risk handled: the private key is only in `.dev.vars` (git-ignored, checked with `git check-ignore`) and later in a Cloudflare secret; `.dev.vars.example` has a placeholder.
- TASK-017 · #17 · Chrome, room T18 (2 simulated phones + this one = remote persona): cut + restore → restore message has "شهادة الانقطاع" → certificate shows case O-2026-4 · L076, home internet, حي الريحان, 8 ديسمبر 2026, 9:00 صباحًا → 1:00 ظهرًا, 4 ساعات; QR 128×128 decodes to `http://localhost:5173/verify/<id>` (398 chars); print button uses the browser print/PDF · evidence: .agents/plans/evidence/001/task-017-certificate.jpg · deviation: QR fixed to not shrink in flex rows (`src/app/ui/Qr.tsx`); `vite.config.ts` now pre-bundles react, motion and uqr
  - Incident: the dev server re-optimized dependencies mid-session (new libraries), which loaded two copies of React and left pages blank in both browsers. Fixed by clearing `node_modules/.vite` and pinning `optimizeDeps.include`. Recorded under Risks.
- TASK-018 · #18 · Chrome: real id → `data-verify=valid` "موثقة" with the same fields and no phone number on the page; same id with `min` changed to 480 → "غير صالحة" and no fields; made-up id → API `{"valid":false,"reason":"malformed"}` · evidence: .agents/plans/evidence/001/task-018-verify-valid.jpg · deviation: none
- Checkpoint Phase 5 · `bun test` → 36 pass, 0 fail; `bun scripts/room-smoke.ts --cert` → ok · owner to scan a certificate with a second phone
- TASK-019 · #19 · Chrome `/operator?room=T19` (operator role): during outage KPIs 45 lines / 45 messages / entitlements "—"; after update + restore 45 / 135 messages / 45 / 45 paid / 180 h not charged / 23 prepaid extended / 45 certificates / 9 repeat lines; audit log one row per event (6 then 7 rows) · evidence: .agents/plans/evidence/001/task-019-operator.jpg · deviation: added `src/app/operator/metrics.ts` (derived numbers); join audit text now names the persona in Arabic (`src/core/room/index.ts`)
- TASK-020 · #20 · Chrome: ticked "قطع كيبل من طرف ثالث" during a restored outage → KPI "حقوق أُدّيت" 45/45 → 0/45, hours 180 → 0, prepaid extended 23 → 0; audit row 7 "القاعدة: الحد الأدنى 30 دقيقة · الأسباب المستثناة: قطع كيبل من طرف ثالث"; big screen and phones use the same `set_rule` state · evidence: .agents/plans/evidence/001/task-019-operator.jpg · deviation: none
- TASK-021 · #21 · `bun test src/app/operator` → 3 pass (audit CSV rows = log entries + header; line CSV 45 rows + header; escaping); Chrome: "السجل CSV" produced 8 lines for 7 log rows; print report holds 45 per-line rows and the full audit log · evidence: none (print dialog not captured) · deviation: added a per-line CSV ("الخطوط CSV") next to the audit CSV; CSV starts with a BOM so Excel shows Arabic
- Checkpoint Phase 6 · `bun test && bun run build` → 39 pass, 0 fail; build pass · owner to change a rule live and export the log
- TASK-022 · #22 · `bun test src/app/room` → 4 pass (local room: operator-tab event reaches the screen tab and state comes back); Chrome: opened `/screen?local=1` and `/operator?local=1`, then stopped the dev server (`curl` → no answer); cut → screen "outage", 3 on-screen phones show the notice; restore → "restored", scale balanced, 3 phones show the restore message; operator tab shows 45/45 paid and logged a rule change, all with no server · evidence: .agents/plans/evidence/001/task-022-offline.jpg · deviation: also edited `useRoom.ts`, `usePresenter.ts`, `PresenterPanel.tsx`, `routes/screen.tsx`, `routes/operator.tsx` to switch modes; mockups toggle with M in either mode; the panel offers "انتقل للوضع المحلي" when the live room is reconnecting
  - Known limit: certificates need the server signing key, so local mode issues none (KPI "شهادات صدرت" stays 0). The certificate moment needs the live link.
- TASK-023 · #23 · `bun run deploy` → `https://mizan.aboalrejal-ai-gmail-com-s-account.workers.dev`; secrets PRESENTER_KEY (random, saved in git-ignored `.secrets/presenter-key.txt`) and CERT_PRIVATE_JWK (new key, `.secrets/cert-key.jwk`) uploaded; `bun scripts/room-smoke.ts --url <live> --cert` → `ok: 2 clients got state after cut (155 ms)` + `ok: cert verified`; the dev key `dev-presenter` is refused on the live link (403) · evidence: none · deviation: smoke script no longer sends an `Upgrade` header on the no-key check (Cloudflare edge answered 400 before the Worker); `.secrets/` added to `.gitignore`
  - Open: Chrome in the agent browser showed a "Safety warning" page for the live link (curl gets 200 and the app). Recorded as RISK-006.
  - Owner action: open the live link on your phone, then do one full rehearsal with three phones (timed under 4 minutes).
- Checkpoint Phase 7 · `bun test && bun run build` → 40 pass, 0 fail; build pass; live smoke `ok` + `cert verified` · owner rehearsal with three phones pending

## 10. Review
- Date: 2026-12-07 · Reviewer: fresh agent (kickoff-review), proportionate to the owner's "MVP, minimum process" rule (CON-001)
- Review risk: high (plan risk high; diff touches `package.json` (sensitive) and 91 files). No raise needed.
- Diff: 26 commits, 91 files, +4271 / −2 against `main`.

### Plan check (all 23 tasks)
- Acceptance: every Done line is met by the code or by logged evidence (screenshots in `.agents/plans/evidence/001/`); deviations are all logged in §9.
- Checks reproduced: `bun test` → 40 pass, 0 fail; `bun run build` → pass; `bun run dev` + `bun scripts/room-smoke.ts --cert` → `ok: 2 clients got state after cut (3 ms); event without key refused` + `ok: cert verified`; `/api/cert/<junk>` → `{"valid":false,"reason":"malformed"}`. Browser-only checks were not re-run; their logged evidence was accepted.
- Checks that can fail: `room-smoke.ts` throws on a missing 403, a missing broadcast, a missing certificate, an invalid signature, or a tampered id that verifies. No flag is ignored and no development-only shortcut was found.
- Scope: every changed file maps to a task's Files or a logged deviation, except the `.claude/plans` and `.cursor/plans` symlinks (N1). The plan has no No-Touch Zones.
- Tests kept honest: every test file is new on this branch; no `.skip`, `.only`, `xit` or `todo`.
- Requirements spot-checked: REQ-003 (verify page shows case, line ref, service, area, times, duration; no name or phone), REQ-004 ("مثال توضيحي" on the timeline call counters), CON-002 (no real operator brand in `src/`), RISK-004 (`.dev.vars` and `.secrets/` git-ignored; no key in history).
- GitHub issues: spot-checked #1, #7, #16, #23; each has the progress comment.

### Reviewers
| Reviewer | Result |
|---|---|
| Plan check (this agent) | All Done lines met; all reproducible checks pass |
| `/security-review` | The command could not start (`origin/HEAD` is missing in this clone). This agent ran the same security pass by hand on `worker/*`, `src/core/room`, `src/core/cert`, `usePresenter.ts` and `Qr.tsx`. Results: roles are set by the Worker; the presenter key is compared in constant time and removed before forwarding; members can only `join` as themselves; certificates are Ed25519 and checked without state; the only `innerHTML` is uqr's own SVG; no secret is in the repo. One LOW finding (S1). |
| `kickoff-goldfish` (result mode) | Skipped: the plan review was not run (§8.5, owner rule), so it counts as tier 0 |
| `clean-code-guard`, `test-guard`, `/code-review` | Skipped: owner rule "MVP with minimum process" |
| `security-audit` | Not run (manual only). Suggested to the owner because the branch is high risk |

### Findings
| ID | Severity | File | Finding | Source |
|---|---|---|---|---|
| S1 | Should fix | worker/room.ts | A room accepts any number of members. Anyone with the join link can script many sockets with new `member` ids, which inflates the "منضم" count, grows `members` and the audit log, and grows the single stored `state` value without limit. Cap members per room (for example 200) and the length of `memberId`. LOW: demo availability only, no data exposure. | security pass |
| N1 | Note | .claude/plans, .cursor/plans | Setup symlinks to `.agents/plans` are not in any task's Files and are not logged as deviations. They are harmless. | plan check |
| N2 | Note | worker/index.ts | The presenter key travels in the WebSocket URL query, so it can appear in Cloudflare request logs. Acceptable for a demo link; rotate `PRESENTER_KEY` after the event. | security pass |
| N3 | Note | plan §9 | Owner checks are still pending: approve the logo and colours, try the iPhone takeover, run the three-phone rehearsal under 4 minutes, and confirm that RISK-006 (Chrome "Safety warning" on workers.dev) does not show on real phones. | plan check |
| N4 | Note | worker/cert.ts | If `CERT_PRIVATE_JWK` is missing, `/api/cert/:id` and restore throw (HTTP 500) instead of returning a clear error. The live smoke run shows the secret is set. | security pass |

Verdict: READY

## 11. Approval
- Plan: approved (2026-12-07)

## 12. Ship

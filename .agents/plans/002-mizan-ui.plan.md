---
goal: Rebuild every Mizan screen from the approved Claude Design boards as a real React app on shadcn/ui
status: Done
risk: medium
date_created: 2026-12-08
branch: feat/002-mizan-ui
series:
part:
milestone: https://github.com/aboalrejalai/mizan/milestone/2
---
<!-- status: Planned | In progress | In review | Approved | Shipped | Completed | Deprecated | On Hold
     This plan is a retrospective: it records work already done on the branch, written after the fact. -->


# Mizan UI: the product, not the prototype

## Overview
**Before:** The 0.1.0 MVP had four demo screens (`/screen`, `/join`, `/operator`, `/verify`) in a navy and amber identity with a hand-drawn SVG map.
**After:** A full product UI rebuilt from the 22 approved design boards in `design/`: an operator console with ten pages, a live map on real tiles, a presentation stage, a mobile customer web app and a verify page, all in the Saudi Soft identity, RTL Arabic, light mode, English digits.
**For the owner:** The judges see a product an operator could run, not a demo toy. Every screen follows one outage story, step by step.

### Goals
- Every board in `design/*.dc.html` has a matching route that looks like it: same layout, copy and numbers.
- Real shadcn/ui components and Saudi Soft tokens only; no hand-rolled widgets, no raw hex colours.
- One story clock drives the console, the stage and the phone together.

### Non-Goals
- No change to the core logic in `src/core/` or the Worker in `worker/`.
- No live room wiring for the new screens (moved to plan 003).
- No dark mode.

## 1. Requirements and constraints
- **REQ-001**: Arabic first, RTL, logical spacing classes only.
- **REQ-002**: Each screen shows the live variant during the outage and the restored variant after it.
- **REQ-003**: Unmeasured numbers keep the "مثال توضيحي" (illustration) label.
- **CON-001**: Icons from `lucide-react` only; font IBM Plex Sans Arabic; green `#1B8354`.
- **CON-002**: No real operator brand ("مشغّل تجريبي", Demo Operator).

## 2. Decisions
- **D1**: shadcn/ui (upstream) with the Saudi Soft theme, taken from the Takwin project, instead of the 0.1.0 hand-built components.
- **D2**: MapLibre GL with OpenFreeMap tiles instead of the SVG map: a real city reads as a real product. The approved map geometry is in `src/data/geo.json`.
- **D3**: A story clock (`src/story/story.tsx`): one step number (0–7) in localStorage, shared across tabs through `BroadcastChannel`, so the stage drives every open screen.
- **D4**: React Router for the new route tree (`/console/*`, `/stage`, `/app/*`, `/verify/:id`).
- **D5**: Light mode only. The stage stayed dark in this plan as approved on the board; plan 003 makes it light.
- **D6**: English digits everywhere (`ar-SA-u-nu-latn`), after the owner's review.

## 3. Dependencies
- **DEP-001**: shadcn, radix-ui, class-variance-authority, clsx, tailwind-merge, tw-animate-css, cmdk, sonner: TASK-024
- **DEP-002**: react-router-dom: TASK-024
- **DEP-003**: maplibre-gl: TASK-026
- **DEP-004**: recharts: TASK-028
- **DEP-005**: lucide-react: TASK-025

## 4. Tasks
<!-- Task ids continue from plan 001 (TASK-001 to TASK-023). -->

### Phase 1: Foundation
- [x] TASK-024 #24: UI foundation: shadcn/ui, Saudi Soft theme, router, RTL and the font
  - Done: shadcn components in `src/components/ui/`; Saudi Soft tokens in `src/styles/index.css`; routes for console, stage, app and verify
  - Check: `bunx tsc -b` → pass; `bun run dev` then open each route → it renders in RTL with IBM Plex Sans Arabic
  - Files: `components.json`, `src/components/ui/**`, `src/styles/index.css`, `src/App.tsx`, `src/main.tsx`
- [x] TASK-025 #25: Console shell
  - Done: sidebar with grouped navigation, header with breadcrumb, search command (⌘K), notifications menu, user menu, page header and KPI card recipes
  - Check: open `/console` → shell matches `design/_shots/Main.png` around the content area
  - Files: `src/components/shell/**`
- [x] TASK-026 #26: Live map component
  - Done: `IncidentMap` on MapLibre and OpenFreeMap tiles: outage area, stopped and working towers, cut cable, line pins, live and restored states
  - Check: open `/console/map` → tiles load, outage area and towers show; switch to the restored step → area clears
  - Files: `src/components/map/IncidentMap.tsx`, `src/data/geo.json`
- [x] TASK-027 #27: Story clock shared across tabs
  - Done: `useStory()` gives step, phase and clock; a change in one tab reaches the others
  - Check: open `/stage` and `/console` in two tabs, press `→` on the stage → the console follows
  - Files: `src/story/story.tsx`, `src/data/demo.ts`

### Phase 2: Operator console
- [x] TASK-028 #28: Dashboard
  - Done: KPIs, live incidents table, outage map card, affected lines and rights chart, "needs attention" list
  - Check: open `/console` → matches `design/_shots/Main.png`
  - Files: `src/pages/console/Dashboard.tsx`, `src/features/incident/dashboard/**`
- [x] TASK-029 #29: Incidents list and incident detail
  - Done: incidents table with cause and status; incident detail with KPI strip, live map, timeline, messages, billing and balance cards, in live and restored variants
  - Check: open `/console/incidents` and `/console/incidents/:id` at steps 4 and 7 → match `Incidents.png`, `IncidentLive.png`, `IncidentRestored.png`
  - Files: `src/pages/console/Incidents.tsx`, `src/pages/console/IncidentDetail.tsx`, `src/features/incident/**`
- [x] TASK-030 #30: Live map page
  - Done: full-screen map with layers panel, incident panel and legend
  - Check: open `/console/map` → matches `LiveMap.png`
  - Files: `src/pages/console/LiveMap.tsx`, `src/features/incident/live-map/**`
- [x] TASK-031 #31: Affected lines, messages and templates, certificates
  - Done: affected lines table; message centre with template editor and preview; certificates list with preview and QR
  - Check: open `/console/lines`, `/console/messages`, `/console/certificates` → match `Lines.png`, `Messages.png`, `Certificates.png`
  - Files: `src/pages/console/{Lines,Messages,Certificates}.tsx`, `src/features/ops/**`
- [x] TASK-032 #32: Rules engine with what-if simulation
  - Done: rule settings (when a line qualifies, repeat counter, covered causes, treatment by line type, bill line, certificate options, version history) with a what-if preview of the effect before applying
  - Check: open `/console/rules`, move the minimum duration → the what-if numbers change; matches `Rules.png`
  - Files: `src/pages/console/Rules.tsx`, `src/features/ops/{WhatIf.tsx,rules-model.ts,Slider.tsx}`
- [x] TASK-033 #33: Compliance and audit log with regulator report export
  - Done: audit log table and a report ready for CST
  - Check: open `/console/compliance` → matches `Compliance.png`; export opens the report
  - Files: `src/pages/console/Compliance.tsx`, `src/features/ops/{audit-data.ts,report.ts}`
- [x] TASK-034 #34: Settings
  - Done: operator, data sources and channels, members and roles, data and privacy (line masking, second approval for rule changes, log retention), notifications
  - Check: open `/console/settings` → matches `Settings.png`
  - Files: `src/pages/console/Settings.tsx`

### Phase 3: Customer, stage and verify
- [x] TASK-035 #35: Customer web app (`/app`)
  - Done: mobile app with a bottom tab bar: lock-screen notice, SMS, live status, bill line, frozen validity, restore, certificate
  - Check: open `/app` at 390×844 through the steps → matches `AppPush.png`, `AppSms.png`, `AppStatus.png`, `AppBill.png`, `AppFrozen.png`, `AppRestored.png`, `AppCertificate.png`
  - Files: `src/pages/app/PhoneApp.tsx`, `src/features/phone/**`
- [x] TASK-036 #36: Presentation stage (`/stage`)
  - Done: header, map, numbers, three customers, join QR and the step bar; keys `→`/`Space`, `←`, `0`, `F`, `Esc`
  - Check: open `/stage` at 1440×900, step through → matches `Stage.png` and `StageDone.png`
  - Files: `src/pages/stage/Stage.tsx`, `src/features/stage/**`
- [x] TASK-037 #37: Verify page
  - Done: valid and invalid certificate states, no name or phone number shown
  - Check: open `/verify/:id` → matches `VerifyValid.png` and `VerifyInvalid.png`
  - Files: `src/pages/verify/Verify.tsx`, `src/features/verify/**`

### Phase 4: Owner review fixes
- [x] TASK-038 #38: Light mode only
  - Done: no theme toggle and no `dark:` classes in the console, app and verify screens (the stage keeps its approved dark look until plan 003)
  - Check: `grep -rl "dark:" src/pages src/features src/components` → none
  - Files: `src/**`
- [x] TASK-039 #39: English digits everywhere
  - Done: number and date formatters use `ar-SA-u-nu-latn`; hard-coded Arabic-Indic digits, decimals and percent signs replaced
  - Check: open every route → no Arabic-Indic digits
  - Files: `src/data/demo.ts`, `src/components/**`, `src/features/**`, `src/pages/**`
- Checkpoint: `bun test && bun run build` pass. Owner reviews every screen against its board.

## 6. Risks
| ID | Risk | Impact | Mitigation |
|----|------|--------|------------|
| RISK-001 | Map tiles load from the internet (OpenFreeMap) | Med | Map is decorative to the story; the numbers and phones still work without tiles |
| RISK-002 | Vite re-optimises dependencies mid-demo and loads React twice (seen in plan 001) | High | `optimizeDeps.include` lists every UI dependency |
| RISK-003 | New screens are not yet wired to the live room | Med | Plan 003 |

## 8.5 Plan Review
Plan review: not run (retrospective plan, written after the work).

## 9. Implementation Log
Retrospective. The screens were built by parallel screen agents following `design/BUILD-BRIEF.md`, each checking `bunx tsc -b` and comparing its route with the board capture in `design/_shots/`.
- TASK-024 to TASK-027 · commit `b080328` "UI foundation: shadcn from Takwin, Saudi Soft theme, console shell, live map, story clock"
- TASK-028 to TASK-037 · commit `eecea34` "Build all Mizan screens from the approved design: console, live map, stage, customer web app, verify" · evidence: board captures `design/_shots/*.png`
- TASK-038 · built into `b080328` and `eecea34` (light-mode rule in the build brief)
- TASK-039 · commit `cc86b27` "Show all numbers with English digits instead of Arabic-Indic"
- Checkpoint · `bun test` → 40 pass, 0 fail (re-run on 2026-12-08)

## 10. Review
Not run. The branch continues with plan 003 and is reviewed as one pull request.

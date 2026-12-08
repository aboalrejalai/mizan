# Changelog

All notable changes to Mizan are recorded here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow [Semantic Versioning](https://semver.org/). Each version maps to one plan in [`.agents/plans/`](.agents/plans/).

## [0.0.3] - 2026-12-08

Plan: [003-live-demo](.agents/plans/003-live-demo.plan.md) (in progress).

### Added
- Live demo room on a Cloudflare Durable Object, run locally through `@cloudflare/vite-plugin`; no deploy needed.
- Real clock: the presenter starts the outage on `/stage` and every timestamp is the real wall-clock time of the demo.
- One QR on the stage opens `/join`. The server gives each phone its own simulated customer (postpaid, prepaid or remote worker, rotating), with a generated name and a masked line number.
- Each phone follows the outage live: notice, live status, restore, credit or validity extension computed from the real outage duration, and a verifiable certificate.
- Access for phones through the laptop's LAN address or a temporary tunnel.
- Repository documentation: README, architecture, demo runbook, research notes, security policy, contributing guide, issue and pull request templates, CI.

### Changed
- The presentation stage is light, like the rest of the app.

### Removed
- Dark mode.

## [0.0.2] - 2026-12-08

Plan: [002-mizan-ui](.agents/plans/002-mizan-ui.plan.md).

### Added
- Full UI rebuilt from the approved Claude Design boards in [`design/`](design/): 22 screens.
- Operator console with sidebar shell: dashboard, incidents list, incident detail, live map, affected lines, messages and templates, certificates, rules engine with what-if simulation, compliance and audit log with regulator report export, settings.
- Live map with MapLibre GL and OpenFreeMap tiles: outage area, stopped towers, cut cable, line pins.
- Presentation stage (`/stage`) with a stepper through the seven outage steps, driven by keyboard (`→`/`Space`, `←`, `0`, `F`).
- Customer web app (`/app`), mobile, with a bottom tab bar: lock-screen notice, SMS, live status, bill line, frozen validity, restore, certificate.
- Certificate verify page (`/verify/:id`), valid and invalid states.
- A shared story clock that keeps the console, stage and phone screens on the same step across tabs.
- shadcn/ui components and the Saudi Soft identity: green `#1B8354`, IBM Plex Sans Arabic, RTL.

### Changed
- Identity moved from navy and amber to Saudi Soft green.
- The map moved from a hand-drawn SVG to real map tiles.
- All numbers use English digits instead of Arabic-Indic.
- Light mode only.

### Removed
- The 0.0.1 routes `/screen`, `/operator` and `/brand`, replaced by `/stage` and `/console`.

## [0.0.1] - 2026-12-07

Plan: [001-live-outage-mvp](.agents/plans/001-live-outage-mvp.plan.md).

### Added
- Simulated neighbourhood: a demo operator, towers, a cable path and about 120 postpaid and prepaid lines from a fixed seed.
- Entitlement engine driven by JSON rules (`src/core/rules/default.json`): minimum duration, excluded causes, 30-day repeat counter.
- Customer messages (notice, update, restore) in Arabic and English.
- Event-sourced room reducer and a Durable Object room over WebSocket, with the presenter key and role checks.
- Ed25519-signed, self-contained outage certificates and `GET /api/cert/:id`.
- Big screen, judges' phones, operator dashboard with rule editor and CSV and print export, offline local mode.
- 40 Bun tests across `src/core` and the room client.

### Notes
- The prototype was deployed to a `workers.dev` link for review. That link still shows 0.0.1 and is not updated; the current demo runs locally.

[0.0.3]: https://github.com/aboalrejalai/mizan/compare/v0.0.2...v0.0.3
[0.0.2]: https://github.com/aboalrejalai/mizan/compare/v0.0.1...v0.0.2
[0.0.1]: https://github.com/aboalrejalai/mizan/releases/tag/v0.0.1

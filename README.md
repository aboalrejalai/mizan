# Mizan (ميزان)

When there is an outage, Mizan finds the affected lines, tells their owners, gives them what the CST rules owe them without a complaint, and records it in a log the regulator can audit.

The idea is in [IDEA.md](IDEA.md). The MVP plan is in [.agents/plans/001-live-outage-mvp.plan.md](.agents/plans/001-live-outage-mvp.plan.md), and the stage run is in [docs/demo-script.md](docs/demo-script.md).

## The demo app

One web app with four screens that share one live outage:

| Path | Who uses it |
| --- | --- |
| `/screen?room=CODE&key=KEY` | The big screen: map, scale, timeline, join QR, presenter controls |
| `/join?room=CODE` | Judges' phones (opened from the QR) |
| `/operator?room=CODE&key=KEY` | The operator dashboard: numbers, rule editor, audit log, export |
| `/verify/<certificate>` | Public certificate check (opened from a certificate QR) |
| `/brand` | The identity sheet |

Add `local=1` to `/screen` and `/operator` to run without internet (same laptop, two tabs).

## Run locally

```bash
bun install
```

```bash
cp .dev.vars.example .dev.vars
```

Then put a real signing key in `.dev.vars`. Make one with:

```bash
bun scripts/gen-cert-key.ts
```

```bash
bun run dev
```

Open `http://localhost:5173/screen?room=TEST&key=dev-presenter`. Phones on the same Wi-Fi can use the laptop's network address.

## Checks

```bash
bun test
```

```bash
bun run build
```

With the dev server running:

```bash
bun scripts/room-smoke.ts --cert
```

## Deploy (Cloudflare Workers)

```bash
bunx wrangler login
```

```bash
bunx wrangler secret put PRESENTER_KEY
```

```bash
bun scripts/gen-cert-key.ts | bunx wrangler secret put CERT_PRIVATE_JWK
```

```bash
bun run deploy
```

Check the live link:

```bash
PRESENTER_KEY=<your key> bun scripts/room-smoke.ts --url https://mizan.<your-subdomain>.workers.dev --cert
```

Roll back with `bunx wrangler rollback`.

## Stack

React, Vite, Tailwind, Motion and `uqr` on the front end. A Cloudflare Worker with one Durable Object per room, using WebSockets. The shared logic in `src/core/` is plain TypeScript (simulation, entitlement engine, messages, room reducer, certificates), used by the Worker and the browser.

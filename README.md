# Mizan (ميزان)

**Outage rights, delivered before the customer asks.** Mizan runs inside a telecom operator. On every outage it finds the affected lines, tells their owners before they complain, applies the right the CST regulations already give them, issues a verifiable outage certificate, and keeps an audit log ready for the regulator.

Telethon 2026 · Track: customer loyalty · [Changelog](CHANGELOG.md) · [Research](docs/research/README.md) · [Architecture](docs/architecture.md) · [Demo runbook](docs/demo-runbook.md)

<div dir="rtl">

### بالعربية

«ميزان» نظام يعمل داخل شركة الاتصالات. عند كل عطل يحدد الخطوط المتأثرة، ويبلّغ أصحابها قبل أن يشتكوا، ويؤدي حقهم النظامي تلقائيًا (عدم احتساب فترة الانقطاع للمفوتر، وتمديد الصلاحية لمسبق الدفع)، ويصدر شهادة انقطاع موثقة برمز QR، ويحفظ كل ذلك في سجل جاهز لهيئة الاتصالات والفضاء والتقنية. الفكرة الكاملة مع الأدلة في [IDEA.md](IDEA.md).

</div>

## The problem

A customer's right during an outage is written in the CST user-rights regulations, but in practice it only moves when the customer complains. Clause 14-1 says no charge applies during the outage, clause 14-3 says the customer gets a ticket number, repair time and any settlement after reporting, and clause 29-2 covers settling the service fee. None of them sets a formula, a minimum duration, or requires the settlement to be automatic ([regulation PDF](https://www.stc.com.sa/content/dam/corporatesite/common/regulations-protection-rights.pdf)).

| What happens today | Evidence | Source |
| --- | --- | --- |
| The settlement method is not published | stc consumer terms settle "according to the company's settlement mechanism", with a 60-day complaint window | [stc terms](https://www.stc.com.sa/ar/content-page/termsandconditions.html) |
| Outages with no notice at all | 17 April 2026: over 8 hours down in villages north of Al-Quwayiyah, with no message and no repair time | [Sabq](https://sabq.org/article/Lt1bSiq) |
| Compensation is a one-off gesture, not a rule | 10 October 2025: stc gave 3 free days after a cable cut in north Riyadh | [Okaz](https://www.okaz.com.sa/news/local/2217310) |
| Cable cuts are frequent and rising | "Cable cut" violation decisions rose from 307 (2024) to 385 (2025), the largest item | CST violations committee reports 2024 and 2025 (PDFs held by the team) |
| Customers switch operators | 2.128 million numbers ported in 2025, up 10% | [Al Watan](https://www.alwatan.com.sa/article/1180358) |
| Another sector already moved | July 2026: Saudi Electricity announced automatic compensation | [Sabq](https://sabq.org/article/y6maqwj) |
| Complaints are ranked in public | CST ranks operators by escalated complaints: 2 to 231 per 100k subscriptions | [CST CX Index 2025](https://www.cst.gov.sa/-/media/7B83009598CF4AA082E80EB8900DFD04.ashx) |

What customers ask for first in an outage is an estimated repair time, then the cause, then regular updates ([UK Communications Consumer Panel, 45 interviews, 2025](https://www.communicationsconsumerpanel.org.uk/downloads/ccp-consumer-experiences-during-network-outages---findings-report-by-savanta---final-v2.pdf)). In one vendor case, 4% of notified customers called support against 33% of those not notified; the sample was 99 subscribers, so treat it as a signal, not a measurement ([Calix](https://www.calix.com/blog/2024/11/transform-network-outage-management.html)).

Full research: [docs/research/](docs/research/README.md).

## How it works: one outage, start to finish

Illustrative example: a contractor cuts a fibre cable in a residential area at 9:00. (In the live demo every time is the real wall-clock time of the run.)

1. **9:00 Detect.** The operator's network monitoring raises the alarm. This exists today; Mizan does not rebuild it.
2. **9:02 Identify.** Mizan receives the event, finds the affected lines and opens a case for each.
3. **9:05 Notify.** Each affected customer gets a message from the operator's official sender: cause, expected repair window, time of the next update, and a link to alternatives.
4. **During the outage, freeze.** The validity clock of affected prepaid bundles stops.
5. **11:00 Update.** The scheduled update goes out on time, even when nothing has changed.
6. **13:00 Restore.** "Service is back. We did not charge you for 4 hours and extended your bundle. Outage certificate: [link]."
7. **After, record.** The case closes into the audit log. A repeat outage on the same line within 30 days is counted.

The operator console shows the affected lines, delivered messages, rights applied, and a log ready to hand to CST.

## Features

1. **Notice before the complaint.** Cause, repair window and next update to every affected line, then a restore message.
2. **Entitlement engine.** Applies the operator's chosen rule per line, automatically: no charge for the outage period on postpaid (clauses 14-1, 29-2), validity extension on prepaid. Rules are JSON data, editable, with a what-if simulation before a change goes live.
3. **Prepaid validity freeze.** The bundle clock stops while the line has no service, so the customer does not lose days they paid for.
4. **Verifiable outage certificate.** Case, service, area, start, end and duration, signed with Ed25519, with a QR code that opens a public verify page. Changing one character breaks it. No name or phone number on the verify page.
5. **Audit log and repeat counter.** One record linking the outage, the affected lines, the computed entitlement, the message sent and the bill entry, exportable as a report for the regulator.

## Screens

Captured from the running app (`bun run dev`) during a live outage, in light mode with English digits. Times are the real clock of the run.

| Presentation stage, outage live (`/stage`) |
| --- |
| ![Stage during the outage](docs/screenshots/stage-live.png) |

| Presentation stage, service back |
| --- |
| ![Stage after restore](docs/screenshots/stage-restored.png) |

| Operator dashboard | Incident detail |
| --- | --- |
| ![Operator dashboard](docs/screenshots/console-dashboard.png) | ![Incident detail](docs/screenshots/incident-live.png) |

| Phone: outage live | Phone: service back | Phone: certificate | Verify page |
| --- | --- | --- | --- |
| ![Phone during the outage](docs/screenshots/phone-live.png) | ![Phone after restore](docs/screenshots/phone-restored.png) | ![Certificate](docs/screenshots/phone-certificate.png) | ![Verify page](docs/screenshots/verify-valid.png) |

The approved design boards stay in [`design/`](design/).

## What is in the app

| Route | Who it is for |
| --- | --- |
| `/console` | Operator console: dashboard, incidents, incident detail with live map, live map, affected lines, messages and templates, certificates, rules engine with what-if, compliance and audit log with regulator report export, settings |
| `/stage` | Presentation stage for the big screen: map, numbers, three customers, join QR, step-by-step outage |
| `/join` | Judges' phones join the live demo room from one QR (v0.3.0) |
| `/app` | Customer web app (mobile): notice, live status, bill, frozen validity, restore, certificate |
| `/verify/:id` | Public certificate check |

## Architecture

```mermaid
flowchart LR
  NMS["Network monitoring<br/>(simulated)"] --> Engine
  subgraph Mizan
    Engine["Entitlement engine<br/>rules JSON"]
    Room["Live room<br/>Durable Object"]
    Cert["Certificate signer<br/>Ed25519"]
    Audit["Audit log"]
  end
  Engine --> Room
  Room --> Cert
  Room --> Audit
  Room <-->|WebSocket| Stage["Stage<br/>/stage"]
  Room <-->|WebSocket| Phones["Judges' phones<br/>/join, /app"]
  Room <-->|WebSocket| Console["Operator console<br/>/console"]
  Cert --> Verify["Verify page<br/>/verify/:id"]
```

Shared logic lives in `src/core/` as plain TypeScript used by both the browser and the Worker. Details: [docs/architecture.md](docs/architecture.md).

## Tech stack

- **Web:** Vite 8, React 19, TypeScript, Tailwind CSS v4, shadcn/ui, lucide icons, Recharts, Motion
- **Map:** MapLibre GL with OpenFreeMap tiles
- **Identity:** Saudi Soft: green `#1B8354`, IBM Plex Sans Arabic, RTL Arabic, light mode only
- **Server:** Cloudflare Worker and Durable Object (WebSocket hibernation), run locally through `@cloudflare/vite-plugin`
- **Crypto:** Ed25519 through the Web Crypto API
- **Tooling:** Bun (install, scripts, tests)

## Quick start

Requires [Bun](https://bun.sh) (tested with 1.4).

```bash
bun install
cp .dev.vars.example .dev.vars
bun scripts/gen-cert-key.ts   # paste the output as CERT_PRIVATE_JWK in .dev.vars
bun run dev
```

Open http://localhost:5173. The console opens at `/console`.

| Command | What it does |
| --- | --- |
| `bun run dev` | Dev server with the Worker and Durable Object running locally |
| `bun test` | Unit tests for `src/core` and the room client (40 tests) |
| `bun run typecheck` | TypeScript project build check |
| `bun run build` | Type check and production build |

## Running the live demo

No deploy is needed. The Worker and the Durable Object run on the presenter's laptop.

1. Start the dev server: `bun run dev`. It listens on all interfaces.
2. Find the laptop's LAN address (macOS: `ipconfig getifaddr en0`).
3. Open `http://<LAN-IP>:5173/stage` on the laptop and put it on the projector. The join QR on the stage points to the same address.
4. Judges on the same Wi-Fi scan the QR. Each phone gets its own simulated customer.
5. Advance with `→` or `Space`, go back with `←`, reset with `0`.

If phones cannot reach the laptop (guest Wi-Fi often isolates clients), expose the dev server through a temporary tunnel instead. Step-by-step: [docs/demo-runbook.md](docs/demo-runbook.md).

## Project structure

```
src/
  core/          shared logic, no UI: sim, engine, rules/default.json, messages, room, cert (+ tests)
  pages/         route pages: console/*, stage, app, verify
  features/      page parts: incident, ops, phone, stage, verify
  components/    shadcn/ui, console shell, IncidentMap
  story/         the shared outage step clock
  app/           live room client (useRoom, local mode), presenter, CSV export
  data/          demo facts and map geometry
worker/          Cloudflare Worker: API routes, Durable Object room, certificate signing
scripts/         gen-cert-key.ts, room-smoke.ts
design/          approved design boards (*.dc.html) and captures (_shots/)
docs/            architecture, demo runbook, research
.agents/plans/   one plan file per version, with tasks and implementation log
```

## Roadmap

| Version | Status | Scope |
| --- | --- | --- |
| [0.1.0](.agents/plans/001-live-outage-mvp.plan.md) | Done | MVP: live room, entitlement engine, signed certificates |
| [0.2.0](.agents/plans/002-mizan-ui.plan.md) | Done | Full UI from the approved design: console, live map, stage, customer app, verify |
| [0.3.0](.agents/plans/003-live-demo.plan.md) | In progress | Live demo: real clock, one QR join with per-phone customers, light stage |
| Next | Planned | Operator integration adapters (alarms, CRM and billing, SMS), CST regulatory sandbox, 90-day pilot in one region |

## Business model

Mizan is licensed software that runs inside the operator's environment. The operator pays; customer data does not leave the operator.

| Revenue | Paid by | Frequency |
| --- | --- | --- |
| Integration and setup fee | Operator | Once |
| Licence per covered line | Operator | Yearly |
| Compliance dashboard and audit log | Operator | Yearly |

Path to market: the [CST regulatory sandbox](https://www.cst.gov.sa/en/media-center/news/N2025070300), a channel partner that already sells to operators, then a 90-day pilot in one region comparing calls and complaints between a notified and a non-notified group. Details and the open risks: [business model](docs/research/04-business-model.md), [risks](docs/research/05-risks-and-unknowns.md).

## Honest limits

- All data in the demo is simulated. Real network data only comes through an operator.
- Linking an outage to affected lines already exists at operators; Mizan reuses it. The new parts are the entitlement, the prepaid freeze, the certificate and the audit log.
- The 4% vs 33% call figure is one vendor case with 99 subscribers, not a Saudi measurement.

## Security

See [SECURITY.md](SECURITY.md). Report vulnerabilities privately through GitHub, not in public issues.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) and the [Code of Conduct](CODE_OF_CONDUCT.md).

## License

[MIT](LICENSE) © 2026 Mizan Team

Team: see docs/pitch

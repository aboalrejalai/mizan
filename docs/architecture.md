# Architecture

How Mizan is built today (the demo), and what changes when it runs inside a real operator.

## Components

```mermaid
flowchart TB
  subgraph Browser["Browser (React 19, Vite 8)"]
    Console["Operator console<br/>/console"]
    Stage["Stage<br/>/stage"]
    Join["Customer phone<br/>/join, /app"]
    Verify["Verify page<br/>/verify/:id"]
    Client["Room client<br/>src/app/room"]
  end
  subgraph Worker["Cloudflare Worker (worker/)"]
    Router["index.ts<br/>routes, roles, presenter key"]
    Room["Room Durable Object<br/>room.ts"]
    CertApi["cert.ts<br/>sign and verify"]
  end
  subgraph Core["Shared core (src/core/, plain TypeScript)"]
    Sim["sim<br/>simulated network and lines"]
    Engine["engine<br/>entitlements from rules JSON"]
    Msg["messages<br/>Arabic and English"]
    Reducer["room<br/>event reducer"]
    Cert["cert<br/>Ed25519"]
  end
  Console & Stage & Join --> Client
  Client <-->|WebSocket| Router
  Router --> Room
  Verify -->|GET /api/cert/:id| Router
  Router --> CertApi
  Room --> Reducer
  Room --> CertApi
  Reducer --> Engine
  Reducer --> Sim
  Engine --> Sim
  CertApi --> Cert
  Console -.-> Msg
  Join -.-> Msg
```

| Part | Where | What it does |
| --- | --- | --- |
| Simulation | `src/core/sim` | A seeded demo operator, neighbourhood, towers, cable path and postpaid and prepaid lines. Same seed, same world. |
| Entitlement engine | `src/core/engine` | `computeEntitlements(world, outage, rules, now)` returns, per affected line, minutes not charged (postpaid) or validity extension (prepaid), or why the line is not eligible. |
| Rules | `src/core/rules/default.json` | The operator's policy as data. |
| Messages | `src/core/messages` | Notice, update and restore texts in Arabic and English, built from the outage and each line's entitlement. |
| Room reducer | `src/core/room` | Folds events into one room state and appends an audit entry for each. Used by the Durable Object and by the browser's local mode. |
| Certificates | `src/core/cert`, `worker/cert.ts` | Signs and verifies outage certificates. |
| Room server | `worker/room.ts` | One Durable Object per room code: stores state, checks the sender's role, applies events, broadcasts state. Uses WebSocket hibernation. |
| Router | `worker/index.ts` | `/api/health`, `/api/room/:code/ws`, `/api/room/:code/state`, `/api/cert/:id`; everything else is the single-page app. |
| UI | `src/pages`, `src/features`, `src/components` | Console, stage, customer app and verify page, built with shadcn/ui and MapLibre GL. |

## Data flow during one outage

1. The presenter starts the outage on `/stage`. The event goes to the room over WebSocket.
2. The room checks the role, runs the reducer, and saves the new state.
3. The reducer marks the affected lines, records the messages sent, and appends to the audit log. Entitlements are derived from the outage, the rules and the clock; they are never stored, so a rule change recomputes everything.
4. The room broadcasts the new state to every connected screen: stage, console and phones.
5. On restore, the room signs one certificate per affected line and adds them to the state.
6. A certificate QR opens `/verify/:id`, which asks the Worker to check the signature.

## The live room protocol

v0.0.3 runs the demo on one Durable Object, `Live` ([`worker/live.ts`](../worker/live.ts)), with its pure model in [`src/live/model.ts`](../src/live/model.ts) and the real-clock timeline in [`src/live/time.ts`](../src/live/time.ts). (The v0.0.1 `Room` object is kept for its tests and the signed-certificate route.)

```mermaid
sequenceDiagram
  participant P as Presenter (/stage on localhost)
  participant W as Worker
  participant L as Live (Durable Object)
  participant J as Judge phone (/join, /app)
  J->>W: POST /api/live/join {id?}
  W->>L: forward
  L-->>J: visitor (name, persona, masked line, certificate id)
  J->>W: WebSocket /api/live/ws
  W->>L: forward, presenter = 0 (not localhost, no key)
  P->>W: WebSocket /api/live/ws?role=presenter
  W->>L: forward, presenter = 1 (localhost or presenter key)
  P->>L: {type: "step", step: 1}
  L->>L: stamp step 1 with the real time
  L-->>P: state
  L-->>J: state (outage started at the real time)
  J->>L: {type: "step"} is refused: presenter only
```

- **State.** `{ v, step 0–7, at[8], visitors[] }`. `at[k]` is the real time (epoch ms) step k was reached. Going back clears later steps, so going forward again stamps them anew.
- **Commands.** `{type: "step", step}` and `{type: "reset", visitors?}`, presenter sockets only. Phones only receive state.
- **Presenter.** A socket opened from `localhost` on the laptop, or one that carries the presenter key. Phones reach the laptop over the LAN or a tunnel, so they can never drive the story.
- **Personas.** `POST /api/live/join` gives each new phone the next persona in turn (postpaid, prepaid, remote worker), a generated name, a masked line number and a certificate id. A phone that scans again keeps its customer (its id is kept in `localStorage`).
- **Clock.** Every time on every screen comes from `at[]` and the real clock: outage start, notice, update, repair window (start + 15 to 25 minutes), restore. The outage duration is real, and so are the postpaid credit (150 SAR plan, per minute) and the prepaid extension.

## The entitlement engine and rules

The CST regulations set the right (no charge during the outage, clause 14-1; fee settlement, clause 29-2) but not the formula. The operator chooses the formula; Mizan applies it. The default rules:

```json
{
  "minDurationMinutes": 30,
  "excludedCauses": [],
  "postpaid": "no_charge",
  "prepaid": "extend_validity",
  "repeatWindowDays": 30
}
```

| Field | Meaning |
| --- | --- |
| `minDurationMinutes` | Outages shorter than this give no entitlement (`below_min`). |
| `excludedCauses` | Causes the operator excludes, from `third_party_cut`, `weather`, `equipment`, `power` (`excluded_cause`). |
| `postpaid` | `no_charge`: the outage period is not charged and appears as a bill line. |
| `prepaid` | `extend_validity`: the bundle validity is extended by the outage duration. |
| `repeatWindowDays` | A line with another outage inside this window is counted as a repeat. |

The console's rules page shows a what-if simulation of a change before it is applied. Every applied change is a `set_rule` event and lands in the audit log.

## Certificates

```mermaid
flowchart LR
  Restore["restore event"] --> Payload["payload<br/>case, line ref, operator, service,<br/>area, from, to, minutes, issued at"]
  Payload --> Sign["Ed25519 sign<br/>private key: CERT_PRIVATE_JWK"]
  Sign --> Id["id = base64url(payload) . base64url(signature)"]
  Id --> QR["QR to /verify/:id"]
  QR --> Check["GET /api/cert/:id<br/>verify with public key"]
  Check --> Result["valid + fields, or invalid + reason"]
```

- A certificate is self-contained. The server stores nothing; it verifies the signature on every check.
- Changing any character of the id breaks the signature.
- The payload holds an internal line reference, not a phone number or a name. The verify page shows only the payload.
- The private key is a secret (`.dev.vars` locally, a Worker secret when deployed). Make one with `bun scripts/gen-cert-key.ts`.

## What a real operator integration replaces

| Demo part | Production replacement |
| --- | --- |
| `src/core/sim` (simulated towers, cables, lines) | Alarms from the operator's OSS / NMS network monitoring, and the network inventory that maps sites to lines |
| Presenter "start outage" and "restore" | The alarm raise and clear events, with a human confirmation step before any message goes out (a false alarm damages trust) |
| Simulated customers and bills | CRM and billing: line owner, billing type, bundle validity, and the bill adjustment or validity extension written back |
| Phone screens in the browser | The operator's SMS gateway, app push and email, from the official sender. A mobile line with no service gets no SMS, so it is told over the app on Wi-Fi or on restore |
| Story clock | Real event times from the alarm system |
| Durable Object room | A service and database inside the operator's environment |

The engine, rules, messages, certificate format and audit log stay the same.

## Deployment model

- **Demo (now).** Runs on the presenter's laptop with `bun run dev`; the Worker and Durable Object run locally through `@cloudflare/vite-plugin`. Phones reach it over the LAN or a temporary tunnel. Nothing is deployed.
- **Production.** Licensed software installed inside the operator's environment. It reads from the existing monitoring and billing systems, and customer data does not leave the operator. Messages and certificates are issued in the operator's name, and the verify page is served from the operator's domain. The CST-ready audit report is exported from the compliance page.

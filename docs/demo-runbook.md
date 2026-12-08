# Demo runbook

How to present Mizan live: one outage, lived on the judges' phones, in about 4 minutes. Everything runs on the presenter's laptop; nothing is deployed. All data is simulated for a demo operator.

## Before the session (10 minutes)

1. Install dependencies:
   ```bash
   bun install
   ```
2. Make sure `.dev.vars` exists with a presenter key and a signing key (see [README](../README.md#quick-start)):
   ```bash
   cp .dev.vars.example .dev.vars
   bun scripts/gen-cert-key.ts   # paste as CERT_PRIVATE_JWK
   ```
3. Run the checks once:
   ```bash
   bun test && bun run typecheck
   ```
4. Start the dev server from a fresh terminal (a fresh start avoids a dependency re-optimisation during the demo):
   ```bash
   bun run dev
   ```
5. Open `http://localhost:5173/stage` on the laptop. Only screens opened on `localhost` can drive the story; phones that reach the laptop over the network can only follow. The QR already points at the laptop's LAN address (Vite reads it at start), so you never need to type the IP.
6. Scan the QR with your own phone. If it does not load, the Wi-Fi isolates clients: use a tunnel (below) or a phone hotspot that both the laptop and the judges join.
7. Put the stage on the projector and press `F` for full screen. Press `Shift+0` to reset the outage and clear joined phones, then let the judges scan.
8. Open `/console` in a second tab for the operator part of the story.

### If phones cannot reach the laptop

Expose the dev server through a temporary tunnel, for example a Cloudflare quick tunnel:

```bash
cloudflared tunnel --url http://localhost:5173
```

Restart the dev server with the printed address so the QR points at the tunnel, and keep the stage on `localhost`:

```bash
PUBLIC_URL=https://<name>.trycloudflare.com bun run dev
```

`*.trycloudflare.com` is already allowed in `server.allowedHosts` (`vite.config.ts`). Phones that come through the tunnel can follow the demo but cannot drive it. Close the tunnel after the session.

## Keys on the stage

| Key | Action |
| --- | --- |
| `→` or `Space` | Next step |
| `←` | Previous step |
| `0` | Reset to before the outage (joined phones keep their customer) |
| `Shift+0` | Reset and clear joined phones |
| `F` | Full screen on or off |
| `Q` (or click the QR) | Show the QR across the whole screen; click, `Q` or `Esc` closes it |
| `Esc` | Back to the console |

## The run

| Time | Say | Do | Judges see |
| --- | --- | --- | --- |
| 0:00 | "A customer's right in an outage is in the CST rules, clauses 14-1 and 29-2. It only moves if they complain." | Point at the QR. | They scan; each phone gets its own customer: postpaid, prepaid or remote worker, with a name and masked number. |
| 0:30 | "A contractor cuts a fibre cable. This is happening now, at the real time on the clock." | `→` to start the outage. | The map shows the cut and the affected area; numbers start counting. |
| 0:45 | "Mizan finds the affected lines and tells them before anyone calls." | `→` | Every phone gets the notice: cause, repair window, next update. The prepaid phone shows its validity frozen. |
| 1:30 | "The update arrives on time, even when nothing changed." | `→` | Phones show the scheduled update and live status. |
| 2:00 | "Service is back." | `→` | Phones: restore message, with the credit or validity extension computed from the real outage duration. |
| 2:30 | "The remote worker needs proof for their employer." | Ask one judge to open the certificate and another to scan its QR. | The second phone opens the verify page: verified. One changed character makes it invalid. |
| 3:15 | "The regulation gives no formula. The operator decides, Mizan applies it and keeps the record." | Switch to `/console`: rules with what-if, then compliance and the regulator report. | The rule, the affected lines, and an audit log ready for CST. |

## Say these before they are asked

- The data is simulated. Real network data only comes through the operator.
- Linking an outage to affected lines already exists at operators; Mizan reuses it. The new parts are the entitlement, the prepaid freeze, the certificate and the audit log.
- The 4% vs 33% call figure is one vendor case with 99 subscribers ([Calix](https://www.calix.com/blog/2024/11/transform-network-outage-management.html)), not a Saudi measurement.
- A mobile line with no service gets no SMS, so it is told through the app over Wi-Fi, or when service returns.

## If something goes wrong

| Problem | Fix |
| --- | --- |
| Blank page after a change | Stop the server, delete `node_modules/.vite`, run `bun run dev` again. |
| Phones stuck on "reconnecting" | Check the laptop is still on the same network; reload the phone. |
| A judge joined twice | Fine: they get the next customer in turn. Press `0` to reset the outage; joined phones keep their customer. |
| Certificate says invalid for a real one | `CERT_PRIVATE_JWK` in `.dev.vars` is missing or was changed after the certificate was issued. Reset and run the outage again. |

## Run on a server (Hostinger or any host with Bun)

The public demo at https://mizan.aboalrejal.com runs `server/index.ts`: one process (run by Bun) that serves the built app and keeps the live room in memory. Hostinger builds `main` on every push (`bun run build`) and starts `server/index.ts` with Bun.

- The stage QR then points to the site itself (`https://mizan.aboalrejal.com/join`), so phones only need mobile data.
- Open `/stage` on the presenter laptop first. The first stage or console screen to open becomes the presenter and keeps a token in that browser. Phones never ask, so the QR cannot take over. If the presenter screen is closed for 2 minutes, the next stage screen to open takes its place.
- Optional: set `PRESENTER_KEY` in Hostinger's environment variables and open `/stage` once with that key saved in the browser (`localStorage["mizan.presenter.key"]`) to take over at any time.
- This server has no WebSocket: screens try it twice, then follow over plain HTTP (state every 1.5 s). It uses `node:http` because Hostinger's loader waits for a Node-style `listen()`; with `Bun.serve` the site answered 503.
- hPanel build settings (Deployments → Settings and redeploy): Framework preset **Other**, Runtime **Bun**, Package manager **bun**, Build command `bun run build`, Output directory `dist`, Entry file `server/index.ts`. The static preset (Vite) serves `dist` as files only, so every page returns 403 or 404.
- Run it locally the same way: `bun run build && PORT=3000 bun server/index.ts`.

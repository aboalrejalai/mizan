# Security policy

## Supported versions

| Version | Supported |
| --- | --- |
| 0.3.x (live demo) | Yes |
| 0.2.x | Fixes only if they also affect 0.3.x |
| 0.1.x | No (the deployed prototype was retired) |

## Reporting a vulnerability

Please do not open a public issue for a security problem.

Use GitHub private vulnerability reporting: open the repository's **Security** tab, choose **Report a vulnerability**, and describe what you found, how to reproduce it, and the impact you expect. We aim to reply within 3 working days and will credit you in the changelog unless you ask us not to.

## Scope

In scope:

- The Worker and Durable Object room in `worker/` (roles, presenter key, room events)
- Certificate signing and verification (`src/core/cert`, `worker/cert.ts`, `/api/cert/:id`, `/verify/:id`)
- The entitlement engine and rules (`src/core/engine`, `src/core/rules`)
- Anything that could leak a secret from the repository or the build

Out of scope:

- The simulated data itself (it is invented and contains no real customers)
- Denial of service against a laptop running the local demo
- Third-party map tiles (OpenFreeMap) and fonts

## How the design handles security

- **Presenter key.** Events that change the outage (cut, update, restore, reset, rule changes) need the presenter key. The Worker decides the role, compares the key in constant time, and strips it before forwarding to the room. A phone that joins can only send `join`, and only as itself.
- **No real customer data.** Every line, name and number in the demo is simulated. Line numbers are masked. The verify page shows only what the certificate holds: case, line reference, service, area, times and duration; no name, no phone number.
- **Signed certificates.** A certificate id is `base64url(payload).base64url(Ed25519 signature)`. The server stores nothing; it verifies the signature on every check, so changing one character makes the certificate invalid.
- **Secrets stay out of git.** The signing key and the presenter key live in `.dev.vars` locally (git-ignored) or as Worker secrets. `.secrets/` is git-ignored. `.dev.vars.example` holds development placeholders only. Generate a fresh key with `bun scripts/gen-cert-key.ts`.
- **Data stays inside the operator.** In production Mizan runs in the operator's own environment and reads from its existing monitoring and billing systems. Customer data does not leave the operator; messages and certificates are issued in the operator's name.

## Known limits of the demo

- A room accepts any number of joined phones. This only affects demo availability, not data.
- The presenter key travels in the WebSocket URL query. Rotate it after a public event.

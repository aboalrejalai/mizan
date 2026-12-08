export interface Env {
  ASSETS: Fetcher;
  ROOM: DurableObjectNamespace;
  /** the live demo room (real clock, QR join) */
  LIVE: DurableObjectNamespace;
  /** secret: unlocks presenter and operator controls */
  PRESENTER_KEY: string;
  /** secret: Ed25519 private key (JWK JSON) that signs outage certificates */
  CERT_PRIVATE_JWK: string;
}

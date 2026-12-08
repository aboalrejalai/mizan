/**
 * Outage certificates (D6). A certificate is self-contained: its id is
 * base64url(payload) + "." + base64url(Ed25519 signature). Anyone can check it
 * with the public key; changing one character breaks the signature.
 */

export interface CertPayload {
  v: 1;
  /** outage case id */
  case: string;
  /** internal line reference (not a phone number, REQ-003) */
  ref: string;
  op: string;
  svc: "home" | "mobile";
  area: string;
  from: string;
  to: string;
  min: number;
  /** real issue time */
  iat: string;
}

export interface Cert {
  lineId: string;
  id: string;
}

const enc = new TextEncoder();
const dec = new TextDecoder();

export function b64url(bytes: Uint8Array): string {
  let s = "";
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function unb64url(s: string): Uint8Array<ArrayBuffer> {
  const pad = s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4);
  const bin = atob(pad);
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}

export async function importPrivateKey(jwk: JsonWebKey): Promise<CryptoKey> {
  return crypto.subtle.importKey("jwk", jwk, { name: "Ed25519" }, false, ["sign"]);
}

export async function importPublicKey(jwk: JsonWebKey): Promise<CryptoKey> {
  const { kty, crv, x } = jwk;
  return crypto.subtle.importKey("jwk", { kty, crv, x }, { name: "Ed25519" }, false, ["verify"]);
}

export async function signCert(payload: CertPayload, key: CryptoKey): Promise<string> {
  const body = enc.encode(JSON.stringify(payload));
  const sig = new Uint8Array(await crypto.subtle.sign({ name: "Ed25519" }, key, body));
  return `${b64url(body)}.${b64url(sig)}`;
}

export type VerifyResult = { valid: true; payload: CertPayload } | { valid: false; reason: string };

export async function verifyCert(id: string, key: CryptoKey): Promise<VerifyResult> {
  const parts = id.split(".");
  if (parts.length !== 2 || id.length > 2000) return { valid: false, reason: "malformed" };
  try {
    const body = unb64url(parts[0]);
    const sig = unb64url(parts[1]);
    const ok = await crypto.subtle.verify({ name: "Ed25519" }, key, sig, body);
    if (!ok) return { valid: false, reason: "bad signature" };
    const payload = JSON.parse(dec.decode(body)) as CertPayload;
    if (payload.v !== 1) return { valid: false, reason: "unknown version" };
    return { valid: true, payload };
  } catch {
    return { valid: false, reason: "malformed" };
  }
}

export async function generateKeyJwk(): Promise<JsonWebKey> {
  const pair = (await crypto.subtle.generateKey({ name: "Ed25519" }, true, ["sign", "verify"])) as CryptoKeyPair;
  return crypto.subtle.exportKey("jwk", pair.privateKey) as Promise<JsonWebKey>;
}

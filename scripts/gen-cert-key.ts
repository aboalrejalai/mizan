/** Prints a new Ed25519 private key as one-line JWK JSON, for CERT_PRIVATE_JWK. Usage: bun scripts/gen-cert-key.ts */
import { generateKeyJwk } from "../src/core/cert";
console.log(JSON.stringify(await generateKeyJwk()));

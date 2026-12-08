import { importPrivateKey, importPublicKey, signCert, verifyCert, type Cert, type CertPayload } from "../src/core/cert";
import { affectedLines, storyIso } from "../src/core/engine";
import { worldOf, type RoomState } from "../src/core/room";
import type { Env } from "./env";

let keys: { priv: CryptoKey; pub: CryptoKey; raw: string } | undefined;

/** The signing key lives only in the CERT_PRIVATE_JWK secret (never in the repo). */
async function getKeys(env: Env) {
  if (!env.CERT_PRIVATE_JWK) throw new Error("CERT_PRIVATE_JWK secret is missing");
  if (!keys || keys.raw !== env.CERT_PRIVATE_JWK) {
    const jwk = JSON.parse(env.CERT_PRIVATE_JWK) as JsonWebKey;
    keys = { priv: await importPrivateKey(jwk), pub: await importPublicKey(jwk), raw: env.CERT_PRIVATE_JWK };
  }
  return keys;
}

export async function issueCertificates(env: Env, state: RoomState): Promise<Cert[]> {
  const o = state.outage;
  if (!o || o.endMin === undefined) return [];
  const world = worldOf(state);
  const { priv } = await getKeys(env);
  const iat = new Date().toISOString();
  return Promise.all(
    affectedLines(world, o).map(async (line) => {
      const payload: CertPayload = {
        v: 1,
        case: o.id,
        ref: line.id,
        op: world.operator.nameEn,
        svc: line.service,
        area: world.area.nameEn,
        from: storyIso(world.storyDate, o.startMin),
        to: storyIso(world.storyDate, o.endMin!),
        min: o.endMin! - o.startMin,
        iat,
      };
      return { lineId: line.id, id: await signCert(payload, priv) };
    }),
  );
}

export async function handleCert(env: Env, id: string): Promise<Response> {
  const { pub } = await getKeys(env);
  const result = await verifyCert(id, pub);
  return Response.json(result, { headers: { "cache-control": "no-store" } });
}

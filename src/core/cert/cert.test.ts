import { describe, expect, test } from "bun:test";
import { generateKeyJwk, importPrivateKey, importPublicKey, signCert, verifyCert, type CertPayload } from ".";

const payload: CertPayload = {
  v: 1, case: "O-2026-4", ref: "L046", op: "Demo Operator", svc: "home", area: "Al Rayhan district",
  from: "2026-12-08T09:00:00+03:00", to: "2026-12-08T13:00:00+03:00", min: 240, iat: "2026-12-07T21:00:00Z",
};

describe("certificates", async () => {
  const jwk = await generateKeyJwk();
  const priv = await importPrivateKey(jwk);
  const pub = await importPublicKey(jwk);

  test("a valid signature verifies and returns the same fields", async () => {
    const id = await signCert(payload, priv);
    const r = await verifyCert(id, pub);
    expect(r.valid).toBe(true);
    if (r.valid) expect(r.payload).toEqual(payload);
  });

  test("one changed field fails", async () => {
    const id = await signCert(payload, priv);
    const [body, sig] = id.split(".");
    const forged = JSON.parse(Buffer.from(body, "base64url").toString());
    forged.min = 480;
    const r = await verifyCert(`${Buffer.from(JSON.stringify(forged)).toString("base64url")}.${sig}`, pub);
    expect(r.valid).toBe(false);
  });

  test("a different key fails, and junk is rejected", async () => {
    const other = await importPublicKey(await generateKeyJwk());
    expect((await verifyCert(await signCert(payload, priv), other)).valid).toBe(false);
    expect((await verifyCert("not-a-cert", pub)).valid).toBe(false);
    expect((await verifyCert("abc.def", pub)).valid).toBe(false);
  });

  test("public import ignores the private part", async () => {
    expect((pub as CryptoKey).type).toBe("public");
  });
});

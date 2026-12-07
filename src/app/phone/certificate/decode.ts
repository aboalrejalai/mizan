import { unb64url, type CertPayload } from "../../../core/cert";

/** Reads the fields for display only. Trust comes from the verify page, which checks the signature on the server. */
export function readCert(id: string): CertPayload | null {
  try {
    return JSON.parse(new TextDecoder().decode(unb64url(id.split(".")[0]))) as CertPayload;
  } catch {
    return null;
  }
}

export function verifyUrl(origin: string, id: string) {
  return `${origin}/verify/${id}`;
}

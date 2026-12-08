import { CERT } from "@/data/demo"

/**
 * The certificates this demo issued (simulated operator). The verify page is static: the worker's /api/cert
 * endpoint checks signed tokens from the live room, not these short demo IDs, so the record is looked up here.
 */
export type CertRecord = { id: string; line: string; area: string; from: string; to: string; duration: string; issued: string; sig: string }

const COMMON = {
  area: "حي الياسمين، الرياض",
  from: "7 ديسمبر 2026 · 9:00 ص",
  to: "7 ديسمبر 2026 · 1:00 م",
  duration: "4 ساعات",
  issued: "7 ديسمبر 2026 · 1:02 م",
}

const RECORDS: CertRecord[] = [
  { id: CERT.id, line: "055 ••• 4471", sig: "9f2c…a41b", ...COMMON },
  { id: "MZC-2026-004163", line: "050 ••• 2208", sig: "3b7e…0c92", ...COMMON },
  { id: "MZC-2026-004158", line: "053 ••• 1230", sig: "d41a…77f5", ...COMMON },
]

export function findCert(id: string | undefined): CertRecord | null {
  if (!id) return null
  return RECORDS.find((r) => r.id === id.trim().toUpperCase()) ?? null
}

const TIME = new Intl.DateTimeFormat("ar-SA-u-ca-gregory-nu-latn", { hour: "numeric", minute: "2-digit" })
const DATE = new Intl.DateTimeFormat("ar-SA-u-ca-gregory-nu-latn", { day: "numeric", month: "long", year: "numeric" })

/** «1:04 م» for the moment of the check. */
export const checkedTime = (d: Date) => TIME.format(d)
/** «7 ديسمبر 2026 · 1:06 م». */
export const checkedAt = (d: Date) => `${DATE.format(d)} · ${TIME.format(d)}`

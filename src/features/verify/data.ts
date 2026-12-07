import { CERT } from "@/data/demo"

/**
 * The certificates this demo issued (simulated operator). The verify page is static: the worker's /api/cert
 * endpoint checks signed tokens from the live room, not these short demo IDs, so the record is looked up here.
 */
export type CertRecord = { id: string; line: string; area: string; from: string; to: string; duration: string; issued: string; sig: string }

const COMMON = {
  area: "حي الياسمين، الرياض",
  from: "٧ ديسمبر ٢٠٢٦ · ٩:٠٠ ص",
  to: "٧ ديسمبر ٢٠٢٦ · ١:٠٠ م",
  duration: "٤ ساعات",
  issued: "٧ ديسمبر ٢٠٢٦ · ١:٠٢ م",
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

const TIME = new Intl.DateTimeFormat("ar-SA-u-ca-gregory-nu-arab", { hour: "numeric", minute: "2-digit" })
const DATE = new Intl.DateTimeFormat("ar-SA-u-ca-gregory-nu-arab", { day: "numeric", month: "long", year: "numeric" })

/** «١:٠٤ م» for the moment of the check. */
export const checkedTime = (d: Date) => TIME.format(d)
/** «٧ ديسمبر ٢٠٢٦ · ١:٠٦ م». */
export const checkedAt = (d: Date) => `${DATE.format(d)} · ${TIME.format(d)}`

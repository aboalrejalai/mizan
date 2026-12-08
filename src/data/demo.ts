/**
 * Shared demo facts, taken from the approved Claude Design boards (design/*.dc.html).
 * Every screen reads these so numbers agree everywhere. Simulated operator; no real customer data.
 */
export const OPERATOR = { name: "مشغّل تجريبي", domain: "operator.example", sms: "OPERATOR" } as const

export const INCIDENT = {
  id: "INC-1207-004",
  ref: "INC-2026-1207-004",
  title: "قطع كيبل ألياف",
  place: "حي الياسمين",
  city: "الرياض",
  cause: "مقاول حفر قطع كيبل التغذية على طريق الملك عبدالعزيز",
  causeTag: "قطع كيبل · طرف ثالث",
  severity: "high" as const,
  /*
   * date / start / eta / restoredAt / durationHours / lineHours (and BILL.credit) are the old fixed story of the
   * boards, kept for reference only. Live screens read the real demo clock instead: useStory().times
   * (src/live/time.ts) and useHero() (src/features/incident/data.ts).
   */
  date: "الاثنين 7 ديسمبر 2026",
  start: "9:00 ص",
  eta: "12:00–1:00 م",
  restoredAt: "1:00 م",
  towers: [
    { id: "t1", code: "YSM-014", lines: 17 },
    { id: "t2", code: "YSM-017", lines: 16 },
    { id: "t3", code: "YSM-021", lines: 12 },
  ],
  lines: 45,
  postpaid: 28,
  prepaid: 17,
  notified: 37,
  unreached: 8,
  durationHours: 4,
  lineHours: 180,
  certificates: 45,
} as const

/** The three demo customers that appear on the stage and in the phone app. */
export const CUSTOMERS = [
  { id: "noura", name: "نورة", kind: "postpaid", label: "مفوتر", phone: "05•• ••• 412", plan: "باقة منزلية 150 ر.س" },
  { id: "sultan", name: "سلطان", kind: "prepaid", label: "مسبق الدفع", phone: "05•• ••• 087", plan: "باقة 30 يومًا" },
  { id: "reem", name: "ريم", kind: "remote", label: "تعمل عن بُعد", phone: "05•• ••• 230", plan: "باقة أعمال" },
] as const

/** Postpaid bill line (board AppBill): 150 ÷ 720 h × 4 h. */
export const BILL = {
  month: "ديسمبر 2026",
  plan: 150,
  credit: 0.83,
  vatRate: 0.15,
  total: 171.55,
} as const

export const CERT = { id: "MZC-2026-004171", verifyPath: "/verify/MZC-2026-004171" } as const

export const AR = new Intl.NumberFormat("ar-SA-u-nu-latn")
export const fmt = (n: number, digits = 0) =>
  new Intl.NumberFormat("ar-SA-u-nu-latn", { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(n)

import type { PersonaKind } from "../../../core/sim/types";

export const PERSONAS: Record<PersonaKind, { title: string; sub: string; watch: string; icon: string }> = {
  postpaid: {
    title: "عميل مفوتر",
    sub: "إنترنت منزلي · فاتورة شهرية",
    watch: "راقب فاتورتك: هل تُحتسب عليك ساعات الانقطاع؟",
    icon: "🧾",
  },
  prepaid: {
    title: "مسبق الدفع",
    sub: "باقة جوال · صلاحية بالأيام",
    watch: "راقب عدّاد صلاحية باقتك وقت العطل.",
    icon: "⏳",
  },
  remote: {
    title: "موظف عن بُعد",
    sub: "إنترنت منزلي · اجتماعات عمل",
    watch: "إذا انقطعت الخدمة، كيف تثبت ذلك لجهة عملك؟",
    icon: "💼",
  },
};

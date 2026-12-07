import { STORY } from "../../../core/room";

export interface FeedItem {
  atMin: number;
  text: string;
  tone?: "bad" | "good" | "muted";
}

/** "Today": what the customer sees without Mizan (from IDEA.md evidence). */
export const TODAY: FeedItem[] = [
  { atMin: STORY.start, text: "انقطعت الخدمة. لا رسالة ولا وقت إصلاح.", tone: "bad" },
  { atMin: STORY.start + 30, text: "العملاء يتصلون بمركز الاتصال ليسألوا: ماذا حدث؟", tone: "bad" },
  { atMin: STORY.update, text: "لا تحديث. الانتظار مستمر.", tone: "muted" },
  { atMin: STORY.update + 30, text: "شكاوى تُصعَّد إلى الهيئة.", tone: "bad" },
  { atMin: STORY.etaTo, text: "عادت الخدمة دون إشعار. الوقت احتُسب كاملًا.", tone: "muted" },
  { atMin: STORY.etaTo, text: "التسوية لمن يشتكي خلال 60 يومًا فقط.", tone: "bad" },
];

/** "With Mizan": the same outage, handled before anyone complains. */
export const MIZAN: FeedItem[] = [
  { atMin: STORY.start + 2, text: "حُدّد 45 خطًا متأثرًا وفُتحت حالة لكل خط." },
  { atMin: STORY.start + 5, text: "رسالة الإبلاغ: السبب، ووقت الإصلاح، وموعد التحديث." },
  { atMin: STORY.start + 6, text: "تجميد صلاحية باقات مسبق الدفع." },
  { atMin: STORY.update, text: "رسالة التحديث في موعدها." },
  { atMin: STORY.etaTo, text: "عادت الخدمة: لم تُحتسب 4 ساعات، ومُدّدت الصلاحية.", tone: "good" },
  { atMin: STORY.etaTo, text: "شهادات انقطاع موثقة، وسجل جاهز للهيئة.", tone: "good" },
];

/**
 * Illustrative call counts out of the affected lines: 33% call without a notice,
 * 4% with one (Calix, 99 subscribers). Labelled "مثال توضيحي" wherever shown (REQ-004).
 */
export function calls(atMin: number, affected: number, notified: boolean): number {
  if (atMin < STORY.start + 10) return 0;
  const share = notified ? 0.04 : 0.33;
  const ramp = Math.min(1, (atMin - STORY.start - 10) / 90);
  return Math.round(affected * share * ramp);
}

export const visible = (items: FeedItem[], atMin: number) => items.filter((i) => i.atMin <= atMin);

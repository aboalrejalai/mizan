import { CAUSES, type Entitlement, type Outage } from "../engine";
import type { Line, Operator } from "../sim/types";

export type Lang = "ar" | "en";
export type MessageKind = "notice" | "update" | "restore";

export interface Message {
  kind: MessageKind;
  lang: Lang;
  from: string;
  title: string;
  body: string;
  /** shown as a link under the body */
  certificate?: boolean;
}

export function formatTime(min: number, lang: Lang): string {
  const h24 = Math.floor(min / 60) % 24;
  const m = String(Math.round(min % 60)).padStart(2, "0");
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  if (lang === "en") return `${h12}:${m} ${h24 < 12 ? "AM" : "PM"}`;
  const part = h24 < 12 ? "صباحًا" : h24 < 15 ? "ظهرًا" : h24 < 18 ? "عصرًا" : "مساءً";
  return `${h12}:${m} ${part}`;
}

function hoursAr(h: number): string {
  if (h === 1) return "ساعة";
  if (h === 2) return "ساعتين";
  if (h <= 10) return `${h} ساعات`;
  return `${h} ساعة`;
}

function minutesAr(m: number): string {
  if (m === 1) return "دقيقة";
  if (m === 2) return "دقيقتين";
  if (m <= 10) return `${m} دقائق`;
  return `${m} دقيقة`;
}

export function formatDuration(totalMin: number, lang: Lang): string {
  const h = Math.floor(totalMin / 60);
  const m = Math.round(totalMin % 60);
  if (lang === "en") {
    const parts = [h ? `${h} hour${h > 1 ? "s" : ""}` : "", m ? `${m} minute${m > 1 ? "s" : ""}` : ""].filter(Boolean);
    return parts.join(" ") || "0 minutes";
  }
  const parts = [h ? hoursAr(h) : "", m ? minutesAr(m) : ""].filter(Boolean);
  return parts.join(" و") || "0 دقيقة";
}

function from(op: Operator, lang: Lang) {
  return lang === "ar" ? op.nameAr : op.nameEn;
}

export function noticeMessage(op: Operator, outage: Outage, lang: Lang): Message {
  const c = CAUSES[outage.cause][lang];
  const t = (n: number) => formatTime(n, lang);
  return lang === "ar"
    ? {
        kind: "notice", lang, from: from(op, lang),
        title: "نعلم بوجود عطل في حيّك",
        body: `السبب: ${c}. الإصلاح المتوقع بين ${t(outage.etaFromMin)} و${t(outage.etaToMin)}. التحديث القادم ${t(outage.nextUpdateMin)}.`,
      }
    : {
        kind: "notice", lang, from: from(op, lang),
        title: "We know about an outage in your area",
        body: `Cause: ${c}. Expected fix between ${t(outage.etaFromMin)} and ${t(outage.etaToMin)}. Next update at ${t(outage.nextUpdateMin)}.`,
      };
}

export function updateMessage(op: Operator, outage: Outage, lang: Lang): Message {
  const t = (n: number) => formatTime(n, lang);
  return lang === "ar"
    ? {
        kind: "update", lang, from: from(op, lang),
        title: "تحديث: فرق الإصلاح في الموقع",
        body: `الإصلاح المتوقع ما زال بين ${t(outage.etaFromMin)} و${t(outage.etaToMin)}. سنبلغك فور عودة الخدمة.`,
      }
    : {
        kind: "update", lang, from: from(op, lang),
        title: "Update: repair crews are on site",
        body: `Expected fix is still between ${t(outage.etaFromMin)} and ${t(outage.etaToMin)}. We will tell you as soon as service is back.`,
      };
}

export function restoreMessage(op: Operator, line: Line, ent: Entitlement, lang: Lang, withCertificate = true): Message {
  const d = formatDuration(ent.minutes, lang);
  let body: string;
  if (!ent.eligible) {
    body = lang === "ar" ? "نعتذر عن الانقطاع." : "We are sorry for the outage.";
  } else if (ent.kind === "extend_validity") {
    body = lang === "ar" ? `لم نحتسب عليك ${d}، ومددنا صلاحية باقتك ${d}.` : `We did not count ${d} against you and extended your package by ${d}.`;
  } else {
    body = lang === "ar" ? `لم نحتسب عليك ${d} في فاتورتك.` : `We did not charge you for ${d} on your bill.`;
  }
  return {
    kind: "restore", lang, from: from(op, lang),
    title: lang === "ar" ? "عادت الخدمة" : "Service is back",
    body,
    certificate: withCertificate,
  };
}

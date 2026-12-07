import { formatDuration, formatTime } from "../../../core/messages";
import type { CertPayload } from "../../../core/cert";
import { LogoMark } from "../../../brand/Logo";
import { Qr } from "../../ui/Qr";
import { readCert, verifyUrl } from "./decode";

const SVC = { home: "الإنترنت المنزلي", mobile: "خدمة الجوال" } as const;

function clock(iso: string) {
  const d = new Date(iso);
  const min = Number(iso.slice(11, 13)) * 60 + Number(iso.slice(14, 16));
  return { date: d.toLocaleDateString("ar-SA-u-ca-gregory-nu-latn", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Riyadh" }), time: formatTime(min, "ar") };
}

export function CertificateFields({ p }: { p: CertPayload }) {
  const from = clock(p.from);
  const to = clock(p.to);
  const rows: [string, string][] = [
    ["رقم الحالة", `${p.case} · ${p.ref}`],
    ["الخدمة", SVC[p.svc]],
    ["المنطقة", p.area === "Al Rayhan district" ? "حي الريحان" : p.area],
    ["التاريخ", from.date],
    ["بداية الانقطاع", from.time],
    ["نهاية الانقطاع", to.time],
    ["المدة", formatDuration(p.min, "ar")],
  ];
  return (
    <dl className="divide-y divide-line">
      {rows.map(([k, v]) => (
        <div key={k} className="flex justify-between py-2 gap-4">
          <dt className="text-muted">{k}</dt>
          <dd className="font-medium text-end num">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

/** The remote worker's outage certificate, with a QR anyone can scan to verify it. */
export function CertificateView({ id, onClose }: { id: string; onClose: () => void }) {
  const p = readCert(id);
  const url = verifyUrl(window.location.origin, id);
  if (!p) return null;
  return (
    <div data-certificate className="fixed inset-0 z-[60] bg-bg overflow-y-auto print:static print:bg-white print:text-black">
      <div className="max-w-md mx-auto p-5 space-y-4">
        <div className="flex justify-between items-center print:hidden">
          <button onClick={onClose} className="rounded-full bg-surface-2 px-3 py-1 text-sm">رجوع</button>
          <button onClick={() => window.print()} className="rounded-full bg-surface-2 px-3 py-1 text-sm">طباعة / PDF</button>
        </div>
        <article className="rounded-3xl bg-surface border border-line p-5 space-y-4 print:border-black">
          <header className="flex items-center justify-between">
            <div>
              <div className="text-xs text-muted">مشغّل تجريبي · Demo Operator</div>
              <h1 className="text-2xl font-bold">شهادة انقطاع خدمة</h1>
            </div>
            <span className="text-fg"><LogoMark size={44} /></span>
          </header>
          <p className="text-sm text-muted">نشهد بأن الخدمة المذكورة أدناه كانت منقطعة عن خط صاحب هذه الشهادة خلال الفترة المحددة. الشهادة تثبت انقطاع الخدمة، ولا تثبت ما كان يفعله صاحب الخط.</p>
          <CertificateFields p={p} />
          <div className="flex items-center gap-4 rounded-2xl bg-surface-2 p-3">
            <Qr value={url} size={128} label="رمز التحقق من الشهادة" />
            <div className="text-sm space-y-1">
              <div className="font-semibold">امسح للتحقق</div>
              <div className="text-muted">تفتح صفحة تحقق على موقع المشغّل تعرض البيانات نفسها. أي تعديل على الشهادة يُفشل التحقق.</div>
            </div>
          </div>
        </article>
      </div>
    </div>
  );
}

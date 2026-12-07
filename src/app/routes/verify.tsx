import { useEffect, useState } from "react";
import type { VerifyResult } from "../../core/cert";
import { LogoMark } from "../../brand/Logo";
import { CertificateFields } from "../phone/certificate/CertificateView";

/** Public check page: the server verifies the signature; the page shows only what the certificate holds (REQ-003). */
export function VerifyRoute({ id }: { id: string }) {
  const [result, setResult] = useState<VerifyResult | "loading" | "error">("loading");

  useEffect(() => {
    let live = true;
    fetch(`/api/cert/${encodeURIComponent(id)}`)
      .then((r) => (r.ok ? r.json() : { valid: false, reason: "not found" }))
      .then((r: VerifyResult) => live && setResult(r))
      .catch(() => live && setResult("error"));
    return () => {
      live = false;
    };
  }, [id]);

  const valid = typeof result === "object" && result.valid;
  return (
    <main className="min-h-dvh bg-bg text-fg p-5">
      <div className="max-w-md mx-auto space-y-4">
        <header className="flex items-center gap-3 py-2">
          <span className="text-fg"><LogoMark size={36} /></span>
          <div>
            <div className="text-xs text-muted">مشغّل تجريبي · صفحة التحقق</div>
            <h1 className="text-xl font-bold">التحقق من شهادة الانقطاع</h1>
          </div>
        </header>

        {result === "loading" && <div className="rounded-2xl bg-surface border border-line p-6 text-center text-muted">جارٍ التحقق…</div>}
        {result === "error" && <div className="rounded-2xl bg-amber-soft text-amber p-6 text-center">تعذّر الاتصال. حاول مرة أخرى.</div>}

        {typeof result === "object" && (
          <section data-verify={valid ? "valid" : "invalid"} className={`rounded-2xl p-5 text-center mz-rise ${valid ? "bg-balance-soft text-balance" : "bg-amber-soft text-amber"}`}>
            <div className="text-5xl" aria-hidden>{valid ? "✓" : "✕"}</div>
            <div className="mt-2 text-3xl font-bold">{valid ? "موثقة" : "غير صالحة"}</div>
            <div className="mt-1 text-sm opacity-80">{valid ? "التوقيع الرقمي صحيح. البيانات أدناه كما أصدرها المشغّل." : "التوقيع لا يطابق. الشهادة معدّلة أو غير صادرة عن المشغّل."}</div>
          </section>
        )}

        {typeof result === "object" && result.valid && (
          <section className="rounded-2xl bg-surface border border-line p-4">
            <CertificateFields p={result.payload} />
          </section>
        )}

        <p className="text-xs text-muted text-center">بيانات محاكاة لعرض «ميزان». لا تعرض هذه الصفحة اسمًا ولا رقم جوال.</p>
      </div>
    </main>
  );
}

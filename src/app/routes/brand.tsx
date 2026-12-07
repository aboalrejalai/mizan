import { Logo, LogoMark } from "../../brand/Logo";

const colors = [
  ["bg", "الخلفية"],
  ["surface", "السطح"],
  ["navy", "الكحلي"],
  ["amber", "العطل"],
  ["balance", "الاعتدال"],
  ["fg", "النص"],
  ["muted", "نص ثانوي"],
];

const type = [
  ["text-5xl font-bold", "عادت الخدمة"],
  ["text-2xl font-semibold", "نعلم بوجود عطل في حيّك"],
  ["text-base", "الإصلاح المتوقع بين 12:00 و1:00 ظهرًا. التحديث القادم 11:00."],
  ["text-sm text-muted", "مثال توضيحي · بيانات محاكاة"],
];

export function BrandRoute() {
  return (
    <main className="min-h-full bg-bg text-fg p-6 md:p-12">
      <div className="max-w-4xl mx-auto space-y-12">
        <header className="flex items-center justify-between">
          <Logo size={56} />
          <span className="text-muted text-sm">هوية ميزان · نسخة العرض</span>
        </header>

        <section className="grid sm:grid-cols-3 gap-4">
          {[-12, 0, 12].map((t) => (
            <div key={t} className="rounded-xl bg-surface border border-line p-6 grid place-items-center gap-2">
              <span className={t === 0 ? "text-balance" : "text-fg"}>
                <LogoMark size={96} tilt={t} dot={t === 0 ? "var(--mz-balance)" : "var(--mz-amber)"} />
              </span>
              <span className="text-sm text-muted">{t === 0 ? "معتدل" : "مائل"}</span>
            </div>
          ))}
        </section>

        <section>
          <h2 className="text-lg font-semibold mb-4">الألوان</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {colors.map(([k, label]) => (
              <div key={k} className="rounded-xl border border-line overflow-hidden bg-surface">
                <div className="h-16" style={{ background: `var(--mz-${k})` }} />
                <div className="p-3 text-sm">
                  <div className="font-medium">{label}</div>
                  <div className="text-muted" dir="ltr">--mz-{k}</div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-semibold mb-4">الخط: IBM Plex Sans Arabic</h2>
          {type.map(([cls, sample]) => (
            <p key={cls} className={cls}>{sample}</p>
          ))}
          <p className="text-4xl font-semibold num" dir="ltr">09:00 → 13:00 · 4h 00m</p>
        </section>
      </div>
    </main>
  );
}

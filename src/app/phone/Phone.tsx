import { useEffect, useMemo, useState } from "react";
import { entitlementsOf, personaOf, worldOf, type RoomEvent, type RoomState } from "../../core/room";
import { personaLine } from "../../core/sim";
import { formatTime, type Lang } from "../../core/messages";
import { LogoMark } from "../../brand/Logo";
import { PersonaCard } from "./persona/PersonaCard";
import { Takeover } from "./message/Takeover";
import { inboxFor } from "./message/inbox";
import { ValidityCounter } from "./prepaid/ValidityCounter";
import { BillCard } from "./postpaid/BillCard";
import { audioReady, unlockAudio } from "./sound";
import { load, save } from "../lib/storage";
import { CertificateView } from "./certificate/CertificateView";

export function Phone({ state, memberId, send }: { state: RoomState; memberId: string; send: (e: RoomEvent) => boolean }) {
  const persona = personaOf(state, memberId);
  const [lang, setLang] = useState<Lang>(() => (load("mz.lang") as Lang) ?? "ar");
  const [seen, setSeen] = useState(() => load(`mz.seen.${memberId}`) ?? "");
  const [sound, setSound] = useState(audioReady());

  if (!persona) {
    return (
      <div className="min-h-dvh flex flex-col items-center justify-center gap-6 p-8 text-center">
        <span className="text-fg"><LogoMark size={88} /></span>
        <div>
          <h1 className="text-3xl font-bold">ميزان</h1>
          <p className="mt-2 text-muted">ستصبح مشتركًا عند «{worldOf(state).operator.nameAr}» في {worldOf(state).area.nameAr}. بيانات محاكاة.</p>
        </div>
        <button
          data-join
          onClick={() => {
            unlockAudio();
            setSound(true);
            send({ type: "join", memberId });
          }}
          className="w-full max-w-xs rounded-2xl bg-navy text-bg text-lg font-semibold py-4"
        >
          انضم
        </button>
      </div>
    );
  }

  return <Joined {...{ state, persona, lang, setLang, seen, setSeen, sound, setSound, memberId }} />;
}

function Joined({
  state, persona, lang, setLang, seen, setSeen, sound, setSound, memberId,
}: {
  state: RoomState; persona: NonNullable<ReturnType<typeof personaOf>>; lang: Lang; setLang: (l: Lang) => void;
  seen: string; setSeen: (s: string) => void; sound: boolean; setSound: (b: boolean) => void; memberId: string;
}) {
  const world = worldOf(state);
  const line = personaLine(world, persona);
  const inbox = useMemo(() => inboxFor(state, line, lang), [state, line, lang]);
  const ent = entitlementsOf(state).find((e) => e.lineId === line.id);
  const affected = Boolean(state.outage?.towers.includes(line.towerId));
  const down = state.phase === "outage" && affected;
  const latest = inbox.at(-1);
  const [open, setOpen] = useState<string | null>(null);
  const [certOpen, setCertOpen] = useState(false);
  const cert = state.phase === "restored" ? state.certificates?.find((c) => c.lineId === line.id) : undefined;
  const onCertificate = cert && persona === "remote" ? () => { setOpen(null); setCertOpen(true); } : undefined;
  const channel = line.service === "mobile" ? (lang === "ar" ? "إشعار التطبيق عبر Wi-Fi" : "App notice via Wi-Fi") : lang === "ar" ? "رسالة نصية" : "SMS";

  // A new message takes over the screen once.
  useEffect(() => {
    if (latest && latest.id !== seen) {
      setOpen(latest.id);
      setSeen(latest.id);
      save(`mz.seen.${memberId}`, latest.id);
    }
    if (!latest && seen) {
      setSeen("");
      save(`mz.seen.${memberId}`, "");
    }
  }, [latest, seen, setSeen, memberId]);

  const shown = inbox.find((m) => m.id === open);

  return (
    <div className="min-h-dvh max-w-md mx-auto p-4 space-y-3">
      <header className="flex items-center justify-between py-1">
        <div className="flex items-center gap-2">
          <span className="text-fg"><LogoMark size={28} /></span>
          <span className="font-semibold">{world.operator.nameAr}</span>
        </div>
        <div className="flex items-center gap-2">
          {!sound && (
            <button onClick={() => { unlockAudio(); setSound(true); }} className="text-xs rounded-full bg-surface-2 px-2 py-1">🔔 فعّل الصوت</button>
          )}
          <button onClick={() => { const l = lang === "ar" ? "en" : "ar"; setLang(l); save("mz.lang", l); }} className="text-xs rounded-full bg-surface-2 px-2 py-1">
            {lang === "ar" ? "EN" : "ع"}
          </button>
        </div>
      </header>

      <section data-service={down ? "down" : "up"} className={`rounded-2xl p-4 flex items-center justify-between ${down ? "bg-amber-soft text-amber" : "bg-surface border border-line"}`}>
        <div>
          <div className="text-xs opacity-80">{line.service === "home" ? "الإنترنت المنزلي" : "خدمة الجوال"}</div>
          <div className="text-xl font-semibold">{down ? "لا توجد خدمة" : "الخدمة تعمل"}</div>
        </div>
        <Bars on={!down} />
      </section>

      <PersonaCard persona={persona} line={line} />

      {persona === "prepaid" && (
        <ValidityCounter baseMinutes={line.validityEndMin ?? 0} frozen={down} extensionMinutes={state.phase === "restored" ? ent?.extensionMinutes ?? 0 : 0} />
      )}
      {persona !== "prepaid" && <BillCard fee={line.monthlyFee} ent={ent} restored={state.phase === "restored"} />}

      {onCertificate && (
        <button data-open-certificate onClick={onCertificate} className="w-full rounded-2xl bg-balance-soft text-balance p-4 flex items-center justify-between mz-rise">
          <span className="text-start">
            <span className="block font-semibold">شهادة الانقطاع جاهزة</span>
            <span className="block text-sm opacity-80">أرسلها لجهة عملك، وتتحقق منها بمسح الرمز</span>
          </span>
          <span aria-hidden className="text-2xl">📄</span>
        </button>
      )}

      {inbox.length > 0 && (
        <section className="rounded-2xl bg-surface border border-line divide-y divide-line">
          {[...inbox].reverse().map((m) => (
            <button key={m.id} onClick={() => setOpen(m.id)} className="w-full text-start p-3" dir={lang === "en" ? "ltr" : "rtl"}>
              <div className="flex justify-between text-xs text-muted">
                <span>{m.from}</span>
                <span className="num">{formatTime(m.atMin, lang)}</span>
              </div>
              <div className="font-medium">{m.title}</div>
              <div className="text-sm text-muted line-clamp-1">{m.body}</div>
            </button>
          ))}
        </section>
      )}

      {certOpen && cert && <CertificateView id={cert.id} onClose={() => setCertOpen(false)} />}
      {shown && <Takeover item={shown} channel={channel} onClose={() => setOpen(null)} onCertificate={onCertificate} />}
    </div>
  );
}

function Bars({ on }: { on: boolean }) {
  return (
    <div className="flex items-end gap-1 h-6" dir="ltr" aria-hidden>
      {[8, 13, 18, 24].map((h, i) => (
        <span key={i} className={`w-1.5 rounded-sm ${on ? "bg-balance" : "bg-current opacity-30"}`} style={{ height: h }} />
      ))}
    </div>
  );
}

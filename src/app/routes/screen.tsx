import { useCallback, useState } from "react";
import { usePresenterKeys, usePresenterParams } from "../presenter/usePresenter";
import { PresenterPanel } from "../presenter/PresenterPanel";
import { useRoom } from "../room/useRoom";
import { StatusBadge } from "../room/StatusBadge";
import { Qr } from "../ui/Qr";
import { Logo } from "../../brand/Logo";
import { NeighbourhoodMap } from "../screen/map/NeighbourhoodMap";
import { Scale } from "../screen/scale/Scale";
import { Timeline } from "../screen/timeline/Timeline";
import { formatTime } from "../../core/messages";
import { affectedLines, CAUSES } from "../../core/engine";
import { worldOf, type RoomState } from "../../core/room";
import { PhoneMockups } from "../screen/mockups/PhoneMockups";

export function ScreenRoute() {
  const { code, key, local } = usePresenterParams();
  const presenter = Boolean(key) || local;
  const room = useRoom(local ? { code, role: "presenter", local } : { code, role: key ? "presenter" : "member", key });
  const [panel, setPanel] = useState(true);
  const [mockups, setMockups] = useState(local);
  const toggle = useCallback(() => setPanel((p) => !p), []);
  const toggleMockups = useCallback(() => setMockups((m) => !m), []);
  usePresenterKeys(room.send, toggle, presenter, toggleMockups);
  const s = room.state;

  return (
    <main data-theme="dark" className="min-h-dvh bg-bg text-fg" data-phase={s?.phase}>
      <StatusBadge status={room.status} />
      {s ? <Stage state={s} code={code} /> : <div className="min-h-dvh grid place-items-center text-muted">جارٍ الاتصال…</div>}
      {presenter && mockups && s && <PhoneMockups state={s} send={room.send} />}
      {presenter && panel && s && <PresenterPanel state={s} send={room.send} code={code} local={local} offline={room.status === "reconnecting"} />}
      {room.error && <div className="fixed top-3 left-1/2 -translate-x-1/2 text-sm text-amber">{room.error}</div>}
    </main>
  );
}

function Stage({ state, code }: { state: RoomState; code: string }) {
  const world = worldOf(state);
  const affected = state.outage ? affectedLines(world, state.outage).length : 0;
  return (
    <div className="max-w-[1800px] mx-auto p-5 grid gap-4 grid-cols-[1fr_420px] grid-rows-[auto_minmax(0,1fr)_auto] h-dvh min-h-[760px]">
      <header className="col-span-2 flex items-center justify-between">
        <div className="flex items-center gap-5">
          <Logo size={44} />
          <Headline state={state} />
        </div>
        <div className="flex items-center gap-6">
          <div className="text-left">
            <div className="text-xs text-muted">وقت القصة · {world.area.nameAr}</div>
            <div className="num text-3xl font-semibold">{state.phase === "idle" ? "—" : formatTime(state.nowMin, "ar")}</div>
          </div>
          <JoinQr code={code} members={state.members.length} big={state.phase === "idle"} />
        </div>
      </header>

      <section className="rounded-2xl bg-surface/40 border border-line overflow-hidden">
        <NeighbourhoodMap state={state} />
      </section>

      <aside className="rounded-2xl bg-surface/40 border border-line p-4 flex flex-col justify-center">
        <Scale state={state} />
      </aside>

      <div className="col-span-2">
        <Timeline state={state} affected={affected || 45} />
        <p className="mt-2 text-xs text-muted text-center">بيانات محاكاة لمشغّل تجريبي. الأرقام غير المقيسة موسومة «مثال توضيحي».</p>
      </div>
    </div>
  );
}

function Headline({ state }: { state: RoomState }) {
  if (state.phase === "outage" && state.outage)
    return (
      <div className="text-amber">
        <div className="text-2xl font-bold">عطل جارٍ</div>
        <div className="text-sm">{CAUSES[state.outage.cause].ar}</div>
      </div>
    );
  if (state.phase === "restored")
    return (
      <div className="text-balance">
        <div className="text-2xl font-bold">عادت الخدمة</div>
        <div className="text-sm">الحق أُدّي قبل أن يُطلب</div>
      </div>
    );
  return (
    <div>
      <div className="text-2xl font-bold">الشبكة تعمل</div>
      <div className="text-sm text-muted">عرض حي: عطل واحد من أوله لآخره</div>
    </div>
  );
}

function JoinQr({ code, members, big }: { code: string; members: number; big: boolean }) {
  const url = `${window.location.origin}/join?room=${code}`;
  return (
    <div data-join-qr className="flex items-center gap-3 rounded-2xl bg-surface border border-line p-2 pe-4">
      <Qr value={url} size={big ? 120 : 72} label="رمز الانضمام" />
      <div>
        <div className="font-semibold">امسح وانضم</div>
        <div className="text-sm num text-muted">{members} منضم</div>
      </div>
    </div>
  );
}

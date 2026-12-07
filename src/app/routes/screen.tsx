import { useCallback, useState } from "react";
import { usePresenterKeys, usePresenterParams } from "../presenter/usePresenter";
import { PresenterPanel } from "../presenter/PresenterPanel";
import { useRoom } from "../room/useRoom";
import { StatusBadge } from "../room/StatusBadge";
import { Qr } from "../ui/Qr";

export function ScreenRoute() {
  const { code, key } = usePresenterParams();
  const room = useRoom({ code, role: key ? "presenter" : "member", key });
  const [panel, setPanel] = useState(true);
  const toggle = useCallback(() => setPanel((p) => !p), []);
  usePresenterKeys(room.send, toggle, Boolean(key));

  return (
    <main data-theme="dark" className="min-h-full bg-bg text-fg">
      <StatusBadge status={room.status} />
      <div className="min-h-screen grid place-items-center">
        <JoinQr code={code} members={room.state?.members.length ?? 0} />
        <h1 className="text-4xl font-semibold" data-phase={room.state?.phase}>
          {room.state?.phase === "outage" ? "عطل جارٍ" : room.state?.phase === "restored" ? "عادت الخدمة" : "الشبكة تعمل"}
        </h1>
      </div>
      {key && panel && room.state && <PresenterPanel state={room.state} send={room.send} code={code} />}
      {room.error && <div className="fixed top-3 right-3 text-sm text-amber">{room.error}</div>}
    </main>
  );
}

function JoinQr({ code, members }: { code: string; members: number }) {
  const url = `${window.location.origin}/join?room=${code}`;
  return (
    <div data-join-qr className="fixed top-6 right-6 flex items-center gap-4 rounded-2xl bg-surface border border-line p-3">
      <Qr value={url} size={132} label="رمز الانضمام" />
      <div className="space-y-1">
        <div className="text-lg font-semibold">امسح وانضم</div>
        <div className="text-sm text-muted">صر مشتركًا في العرض</div>
        <div className="text-sm num">{members} منضم</div>
      </div>
    </div>
  );
}

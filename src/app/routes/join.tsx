import { useMemo } from "react";
import { useRoom } from "../room/useRoom";
import { StatusBadge } from "../room/StatusBadge";
import { load, save } from "../lib/storage";
import { Phone } from "../phone/Phone";

export function useMember() {
  return useMemo(() => {
    const code = (new URLSearchParams(window.location.search).get("room") ?? "").toUpperCase();
    const k = `mz.member.${code}`;
    let id = load(k);
    if (!id) save(k, (id = crypto.randomUUID()));
    return { code, id };
  }, []);
}

export function JoinRoute() {
  const { code, id } = useMember();
  const room = useRoom(code ? { code, member: id } : null);
  if (!code) {
    return <main className="min-h-dvh grid place-items-center p-6 text-center text-muted">امسح رمز QR من الشاشة الكبيرة للانضمام.</main>;
  }
  return (
    <main className="min-h-dvh bg-bg text-fg" data-phase={room.state?.phase}>
      <StatusBadge status={room.status} />
      {room.state ? <Phone state={room.state} memberId={id} send={room.send} /> : <div className="min-h-dvh grid place-items-center text-muted">جارٍ الاتصال…</div>}
    </main>
  );
}

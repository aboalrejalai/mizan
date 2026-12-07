import { useMemo } from "react";
import { useRoom } from "../room/useRoom";
import { StatusBadge } from "../room/StatusBadge";
import { load, save } from "../lib/storage";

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
  return (
    <main className="min-h-full grid place-items-center p-6">
      <StatusBadge status={room.status} />
      <h1 className="text-3xl font-semibold" data-phase={room.state?.phase}>
        {room.state?.phase === "outage" ? "outage · عطل" : "انضم كمشترك"}
      </h1>
    </main>
  );
}

import { useEffect, useRef, useState } from "react";
import type { RoomEvent, RoomState } from "../../core/room";
import { RoomClient, roomUrl, type RoomParams, type Status } from "./client";

export function useRoom(params: RoomParams | null) {
  const [state, setState] = useState<RoomState | null>(null);
  const [status, setStatus] = useState<Status>("connecting");
  const [error, setError] = useState<string | null>(null);
  const client = useRef<RoomClient | null>(null);
  const key = params ? `${params.code}|${params.role}|${params.key}|${params.member}` : "";

  useEffect(() => {
    if (!params) return;
    const c = new RoomClient({
      url: roomUrl(window.location.origin, params),
      onState: setState,
      onStatus: setStatus,
      onError: setError,
    });
    client.current = c;
    return () => c.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return {
    state,
    status,
    error,
    send: (e: RoomEvent) => client.current?.send(e) ?? false,
  };
}

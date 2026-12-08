import { useEffect, useMemo } from "react";
import type { RoomEvent } from "../../core/room";
import { load, randomCode, save } from "../lib/storage";

/**
 * Reads room code and presenter key from the URL once, keeps the key in
 * sessionStorage and removes it from the address bar so it is never projected.
 */
export function usePresenterParams() {
  return useMemo(() => {
    const q = new URLSearchParams(window.location.search);
    const code = (q.get("room") ?? load("mz.room", "session") ?? randomCode()).toUpperCase();
    const key = q.get("key") ?? load("mz.key", "session") ?? undefined;
    const local = q.get("local") === "1" || (q.get("local") !== "0" && load("mz.local", "session") === "1");
    save("mz.local", local ? "1" : "0", "session");
    save("mz.room", code, "session");
    if (key) save("mz.key", key, "session");
    const clean = new URL(window.location.href);
    clean.searchParams.delete("key");
    clean.searchParams.set("room", code);
    window.history.replaceState(null, "", clean);
    return { code, key, local };
  }, []);
}

export const PRESENTER_KEYS: Record<string, RoomEvent> = {
  c: { type: "cut" },
  u: { type: "update" },
  r: { type: "restore" },
  "0": { type: "reset" },
};

export function usePresenterKeys(send: (e: RoomEvent) => boolean, onTogglePanel: () => void, enabled: boolean, onToggleMockups?: () => void) {
  useEffect(() => {
    if (!enabled) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      const k = e.key.toLowerCase();
      if (k === "p") return onTogglePanel();
      if (k === "m") return onToggleMockups?.();
      const ev = PRESENTER_KEYS[k];
      if (ev) send(ev);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [send, onTogglePanel, enabled, onToggleMockups]);
}

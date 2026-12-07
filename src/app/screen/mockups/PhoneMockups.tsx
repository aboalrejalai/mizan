import { useEffect } from "react";
import type { RoomEvent, RoomState } from "../../../core/room";
import { Phone } from "../../phone/Phone";
import { PERSONAS } from "../../phone/persona/personas";

export const MOCK_IDS = ["mock-1", "mock-2", "mock-3"];

/**
 * Three phones drawn on the big screen, for judges who do not join or when the
 * hall has no internet. The transform makes each frame the containing block,
 * so a phone's full-screen message stays inside its frame.
 */
export function PhoneMockups({ state, send }: { state: RoomState; send: (e: RoomEvent) => boolean }) {
  useEffect(() => {
    for (const id of MOCK_IDS) if (!state.members.some((m) => m.id === id)) send({ type: "join", memberId: id });
  }, [state.members, send]);

  return (
    <div data-mockups className="fixed inset-y-0 left-0 z-30 flex items-center gap-4 p-4 bg-bg/80 backdrop-blur">
      {MOCK_IDS.map((id) => {
        const persona = state.members.find((m) => m.id === id)?.persona;
        return (
          <div key={id} className="flex flex-col items-center gap-2">
            <div className="rounded-[36px] border-[6px] border-line bg-bg overflow-hidden" style={{ width: 236, height: 500 }}>
              <div style={{ width: 380, height: 806, transform: "scale(0.62)", transformOrigin: "top right", marginInlineStart: 0 }} className="overflow-y-auto">
                <Phone state={state} memberId={id} send={send} />
              </div>
            </div>
            <span className="text-sm text-muted">{persona ? PERSONAS[persona].title : "…"}</span>
          </div>
        );
      })}
    </div>
  );
}

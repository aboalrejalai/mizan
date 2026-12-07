import type { Line, PersonaKind } from "../../../core/sim/types";
import { PERSONAS } from "./personas";

export function PersonaCard({ persona, line }: { persona: PersonaKind; line: Line }) {
  const p = PERSONAS[persona];
  return (
    <section data-persona={persona} className="rounded-2xl bg-surface border border-line p-4">
      <div className="flex items-center gap-3">
        <span className="text-3xl" aria-hidden>{p.icon}</span>
        <div className="flex-1">
          <div className="text-xs text-muted">شخصيتك في العرض</div>
          <div className="text-lg font-semibold">{p.title}</div>
          <div className="text-sm text-muted">{p.sub}</div>
        </div>
        <span dir="ltr" className="num text-sm text-muted">{line.masked}</span>
      </div>
      <p className="mt-3 text-sm bg-surface-2 rounded-lg px-3 py-2">{p.watch}</p>
    </section>
  );
}

import type { Status } from "./client";

export function StatusBadge({ status }: { status: Status }) {
  if (status === "open") return null;
  return (
    <div role="status" className="fixed top-3 left-3 z-50 rounded-full bg-amber-soft text-amber px-3 py-1 text-sm font-medium shadow">
      {status === "connecting" ? "جارٍ الاتصال…" : "إعادة الاتصال…"}
    </div>
  );
}

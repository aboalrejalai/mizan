import { useEffect, useMemo, useRef, useState } from "react"
import { useParams } from "react-router-dom"
import { findCert } from "@/features/verify/data"
import { CheckingCert, InvalidCert, PendingCert, ValidCert, VerifyHeader } from "@/features/verify/VerifyParts"
import { useStory } from "@/story/story"

/** Longest wait for the live room before answering from what this phone already knows. */
const WAIT_MS = 6000

/**
 * Public certificate check, reached by scanning the QR on the certificate (usually on a judge's phone).
 * Boards VerifyValid («شهادة موثّقة») and VerifyInvalid («شهادة غير صالحة»). The live room tells which
 * certificates exist (the demo ones and every joined phone's) and their real times, so the page waits for
 * its first state before calling a number invalid. The browser's own address bar replaces the board's URL bar.
 */
export default function VerifyPage() {
  const { id = "" } = useParams()
  const { live, online } = useStory()
  const ready = useLiveReady(live, online)
  const result = findCert(id, live)
  const now = useMemo(() => new Date(), [id, result.status]) // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div dir="rtl" className="min-h-dvh bg-muted sm:bg-primary-subtle">
      <div className="mx-auto flex min-h-dvh w-full max-w-[480px] flex-col bg-muted sm:border-x sm:shadow-e6">
        <div className="pt-[env(safe-area-inset-top)]">
          <VerifyHeader />
        </div>
        <main className="flex flex-col gap-3 p-4 pb-[calc(env(safe-area-inset-bottom)+24px)]">
          {/* The fingerprint in features/verify/data.ts is simulated, not a real signature: say so above every result. */}
          <p className="self-center rounded-full border border-(--status-warning-border) bg-(--status-warning-bg) px-3 py-1 text-xs font-medium text-warning">
            نموذج تحقق — بيانات محاكاة
          </p>
          {result.status === "valid" ? (
            <ValidCert cert={result.cert} now={now} />
          ) : !ready ? (
            <CheckingCert id={id} />
          ) : result.status === "pending" ? (
            <PendingCert id={result.id} line={result.line} now={now} />
          ) : (
            <InvalidCert id={id} now={now} />
          )}
        </main>
      </div>
    </div>
  )
}

/**
 * True once the live room's state has reached this page: already connected when the page opened, a new state
 * after connecting, or the wait ran out (offline: answer from this browser's copy).
 */
function useLiveReady(live: unknown, online: boolean) {
  const first = useRef(live)
  const [connectedAtMount] = useState(online)
  const [timedOut, setTimedOut] = useState(false)
  useEffect(() => {
    const t = setTimeout(() => setTimedOut(true), WAIT_MS)
    return () => clearTimeout(t)
  }, [])
  return connectedAtMount || (online && live !== first.current) || timedOut
}

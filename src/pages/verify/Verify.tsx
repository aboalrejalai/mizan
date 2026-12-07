import { useMemo } from "react"
import { useParams } from "react-router-dom"
import { findCert } from "@/features/verify/data"
import { InvalidCert, ValidCert, VerifyHeader } from "@/features/verify/VerifyParts"

/**
 * Public certificate check, reached by scanning the QR on the certificate. Boards VerifyValid («شهادة موثّقة»)
 * and VerifyInvalid («شهادة غير صالحة»). The browser's own address bar replaces the board's drawn URL bar.
 */
export default function VerifyPage() {
  const { id = "" } = useParams()
  const cert = findCert(id)
  const now = useMemo(() => new Date(), [id])
  return (
    <div dir="rtl" className="min-h-dvh bg-muted sm:bg-primary-subtle">
      <div className="mx-auto flex min-h-dvh w-full max-w-[480px] flex-col bg-muted sm:border-x sm:shadow-e6">
        <div className="pt-[env(safe-area-inset-top)]">
          <VerifyHeader />
        </div>
        <main className="flex flex-col gap-3 p-4 pb-[calc(env(safe-area-inset-bottom)+24px)]">
          {cert ? <ValidCert cert={cert} now={now} /> : <InvalidCert id={id} now={now} />}
        </main>
      </div>
    </div>
  )
}

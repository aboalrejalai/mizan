import { Navigate, Route, Routes } from "react-router-dom"
import { useStory } from "@/story/story"
import { useCustomer } from "@/features/phone/data"
import { PhoneShell } from "@/features/phone/PhoneShell"
import { HomeScreen } from "@/features/phone/screens/Home"
import { StatusScreen } from "@/features/phone/screens/Status"
import { RestoredScreen } from "@/features/phone/screens/Restored"
import { BillScreen } from "@/features/phone/screens/Bill"
import { CertificateScreen, CertificatesScreen } from "@/features/phone/screens/Certificate"
import { NotificationsScreen } from "@/features/phone/screens/Notifications"
import { AccountScreen } from "@/features/phone/screens/Account"
import { SmsScreen } from "@/features/phone/screens/Sms"

/**
 * The customer's phone app (web only, shown on phones in the demo). Boards: AppPush (in-app push), AppStatus,
 * AppFrozen (prepaid home), AppRestored, AppBill, AppCertificate, AppSms. Follows the story clock (`useStory`);
 * `?c=sultan` / `?c=reem` picks the demo customer (remembered for this tab), نورة by default.
 */
export default function PhoneApp() {
  const customer = useCustomer()
  const { phase } = useStory()
  return (
    <PhoneShell customer={customer}>
      <Routes>
        <Route index element={<HomeScreen customer={customer} />} />
        <Route path="service" element={<StatusScreen customer={customer} />} />
        <Route
          path="restored"
          element={phase === "restored" ? <RestoredScreen customer={customer} /> : <Navigate to="/app/service" replace />}
        />
        <Route path="bill" element={<BillScreen customer={customer} />} />
        <Route path="certificates" element={<CertificatesScreen customer={customer} />} />
        <Route path="certificate" element={<CertificateScreen customer={customer} />} />
        <Route path="notifications" element={<NotificationsScreen customer={customer} />} />
        <Route path="account" element={<AccountScreen customer={customer} />} />
        <Route path="sms" element={<SmsScreen />} />
        <Route path="*" element={<Navigate to="/app" replace />} />
      </Routes>
    </PhoneShell>
  )
}

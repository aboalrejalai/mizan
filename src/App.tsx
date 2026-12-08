import { Navigate, Route, Routes } from "react-router-dom"
import { ConsoleLayout } from "@/components/shell/console-layout"
import Dashboard from "@/pages/console/Dashboard"
import Incidents from "@/pages/console/Incidents"
import IncidentDetail from "@/pages/console/IncidentDetail"
import LiveMap from "@/pages/console/LiveMap"
import Lines from "@/pages/console/Lines"
import Messages from "@/pages/console/Messages"
import Certificates from "@/pages/console/Certificates"
import Compliance from "@/pages/console/Compliance"
import Rules from "@/pages/console/Rules"
import Settings from "@/pages/console/Settings"
import Stage from "@/pages/stage/Stage"
import PhoneApp from "@/pages/app/PhoneApp"
import Verify from "@/pages/verify/Verify"
import Join from "@/pages/join/Join"

export function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/console" replace />} />
      <Route path="/console" element={<ConsoleLayout />}>
        <Route index element={<Dashboard />} />
        <Route path="incidents" element={<Incidents />} />
        <Route path="incidents/:id" element={<IncidentDetail />} />
        <Route path="map" element={<LiveMap />} />
        <Route path="lines" element={<Lines />} />
        <Route path="messages" element={<Messages />} />
        <Route path="certificates" element={<Certificates />} />
        <Route path="compliance" element={<Compliance />} />
        <Route path="rules" element={<Rules />} />
        <Route path="settings" element={<Settings />} />
      </Route>
      <Route path="/stage" element={<Stage />} />
      <Route path="/app/*" element={<PhoneApp />} />
      <Route path="/verify/:id" element={<Verify />} />
      <Route path="/join" element={<Join />} />
      <Route path="*" element={<Navigate to="/console" replace />} />
    </Routes>
  )
}

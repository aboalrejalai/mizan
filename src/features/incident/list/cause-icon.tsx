import { HardHat, RefreshCw, Server, Wind, Wrench, Zap } from "lucide-react"
import type { CauseKey } from "../data"

const ICONS = {
  cable: HardHat,
  power: Zap,
  equipment: Server,
  maintenance: Wrench,
  weather: Wind,
  software: RefreshCw,
} as const

export function CauseIcon({ cause, className }: { cause: CauseKey; className?: string }) {
  const Icon = ICONS[cause]
  return <Icon className={className} aria-hidden />
}

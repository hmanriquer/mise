import type { ReactNode } from "react"
import { describeDevice } from "../../helpers/device-identity"
import { formatDayAndMonth } from "../../helpers/format-business-time"
import { useClock } from "../../providers/clock-provider"
import { useDeviceIdentity } from "../../providers/device-status-provider"

export function DeviceLine() {
  const identity = useDeviceIdentity()
  return <p className="px-2 text-xs text-muted-foreground">{describeDevice(identity)}</p>
}

export function TodayLabel() {
  const clock = useClock()
  return <p className="truncate text-sm text-muted-foreground">{formatDayAndMonth(clock.now())}</p>
}

interface ShellContentProps {
  banner?: ReactNode
  children: ReactNode
}

export function ShellContent({ banner, children }: ShellContentProps) {
  return (
    <main className="min-h-0 flex-1 overflow-auto">
      {banner}
      {children}
    </main>
  )
}

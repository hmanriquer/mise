import type { ReactNode } from "react"
import { DASHBOARD_COPY } from "../constants/copy"

interface DashboardHeaderProps {
  periodLabel: string
  controls: ReactNode
}

export function DashboardHeader({ periodLabel, controls }: DashboardHeaderProps) {
  return (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      <div className="flex flex-col gap-1">
        <h1 className="font-heading text-2xl font-semibold">{DASHBOARD_COPY.title}</h1>
        <p className="text-muted-foreground text-sm">{periodLabel}</p>
      </div>
      <div className="flex flex-wrap items-center gap-2">{controls}</div>
    </div>
  )
}

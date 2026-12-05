import type { ReactNode } from "react"
import { EXPENSES_COPY } from "../constants/copy"

interface ExpensesHeaderProps {
  periodLabel: string
  controls: ReactNode
}

export function ExpensesHeader({ periodLabel, controls }: ExpensesHeaderProps) {
  return (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      <div className="flex flex-col gap-1">
        <h1 className="font-heading text-2xl font-semibold">{EXPENSES_COPY.title}</h1>
        <p className="text-sm text-muted-foreground">{periodLabel}</p>
      </div>
      <div className="flex flex-wrap items-center gap-2">{controls}</div>
    </div>
  )
}

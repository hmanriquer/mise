import { Separator } from "@workspace/ui/components/separator"
import type { ReactNode } from "react"
import { PrinterStatusChip } from "../../components/printer-status-chip"
import { SyncStatusChip } from "../../components/sync-status-chip"
import { usePrinterStatus, useSyncStatus } from "../../providers/device-status-provider"

interface ShellHeaderProps {
  leading: ReactNode
  account: ReactNode
}

export function ShellHeader({ leading, account }: ShellHeaderProps) {
  const syncStatus = useSyncStatus()
  const printerStatus = usePrinterStatus()

  return (
    <header className="flex min-h-14 shrink-0 items-center gap-3 border-b px-4">
      <div className="flex min-w-0 flex-1 items-center gap-3">{leading}</div>
      <div className="flex flex-wrap items-center justify-end gap-2">
        <SyncStatusChip status={syncStatus} />
        <PrinterStatusChip status={printerStatus} />
        <Separator orientation="vertical" className="hidden h-6 sm:block" />
        {account}
      </div>
    </header>
  )
}

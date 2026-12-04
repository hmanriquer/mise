import { PrinterCheckIcon, PrinterOffIcon } from "@hugeicons/core-free-icons"
import { describePrinterStatus } from "../helpers/describe-status"
import { PRINTER_PHASE, type PrinterStatus } from "../types/printer-status"
import { StatusChip } from "./status-chip"

const ICON_BY_PHASE = {
  [PRINTER_PHASE.ready]: PrinterCheckIcon,
  [PRINTER_PHASE.unavailable]: PrinterOffIcon,
} as const

export function PrinterStatusChip({ status }: { status: PrinterStatus }) {
  return (
    <StatusChip
      icon={ICON_BY_PHASE[status.phase]}
      label={describePrinterStatus(status)}
      healthy={status.phase === PRINTER_PHASE.ready}
    />
  )
}

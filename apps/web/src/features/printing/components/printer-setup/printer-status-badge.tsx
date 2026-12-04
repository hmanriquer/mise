import {
  PrinterCheckIcon,
  PrinterIcon,
  PrinterOffIcon,
  PrinterXIcon,
} from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { Badge } from "@workspace/ui/components/badge"
import { PRINTER_PHASE, type PrinterPhase } from "@/features/shared"
import { PRINTER_SETUP_COPY } from "../../constants/setup-copy"

const ICON_BY_PHASE = {
  [PRINTER_PHASE.ready]: PrinterCheckIcon,
  [PRINTER_PHASE.unavailable]: PrinterOffIcon,
  [PRINTER_PHASE.needsReconnect]: PrinterXIcon,
  [PRINTER_PHASE.printDialogShown]: PrinterIcon,
} as const

export function PrinterStatusBadge({ phase }: { phase: PrinterPhase }) {
  return (
    <Badge
      variant={phase === PRINTER_PHASE.ready ? "secondary" : "outline"}
      className="h-8 gap-1.5 px-3"
    >
      <HugeiconsIcon icon={ICON_BY_PHASE[phase]} strokeWidth={2} data-icon="inline-start" />
      {PRINTER_SETUP_COPY.badge[phase]}
    </Badge>
  )
}

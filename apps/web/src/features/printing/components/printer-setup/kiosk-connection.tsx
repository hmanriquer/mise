import { PrinterIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { Button } from "@workspace/ui/components/button"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@workspace/ui/components/item"
import type { PrinterPhase } from "@/features/shared"
import { PRINTER_SETUP_COPY } from "../../constants/setup-copy"

const COPY = PRINTER_SETUP_COPY

interface KioskConnectionProps {
  phase: PrinterPhase
  printingTest: boolean
  onPrintTest: () => void
}

// Windows: the printer is chosen in Chrome's print dialog (Elegir impresora), so there is nothing to pair; only a test print.
export function KioskConnection({ phase, printingTest, onPrintTest }: KioskConnectionProps) {
  return (
    <Item variant="outline">
      <ItemMedia variant="icon">
        <HugeiconsIcon icon={PrinterIcon} strokeWidth={2} />
      </ItemMedia>
      <ItemContent>
        <ItemTitle>{COPY.kiosk.title}</ItemTitle>
        <ItemDescription>{COPY.kiosk.hint[phase]}</ItemDescription>
      </ItemContent>
      <ItemActions>
        <Button className="min-h-11" disabled={printingTest} onClick={onPrintTest}>
          <HugeiconsIcon icon={PrinterIcon} strokeWidth={2} data-icon="inline-start" />
          {COPY.test}
        </Button>
      </ItemActions>
    </Item>
  )
}

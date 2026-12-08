import { PrinterIcon, UsbIcon } from "@hugeicons/core-free-icons"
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
import { PRINTER_PHASE, type PrinterPhase } from "@/features/shared"
import { PRINTER_SETUP_COPY } from "../../constants/setup-copy"

const COPY = PRINTER_SETUP_COPY

interface UsbConnectionProps {
  phase: PrinterPhase
  // False when the browser has no WebUSB: nothing to pair with.
  supported: boolean
  connecting: boolean
  printingTest: boolean
  onConnect: () => void
  onPrintTest: () => void
}

function connectButtonLabel(phase: PrinterPhase, paired: boolean): string {
  if (phase === PRINTER_PHASE.needsReconnect) {
    return COPY.reconnect
  }
  return paired ? COPY.change : COPY.connect
}

// Android: pairing needs a tap (Chrome's chooser). Until a printer is paired the test cannot
// print, so connecting is the one solid action; once paired, the test print is.
export function UsbConnection({
  phase,
  supported,
  connecting,
  printingTest,
  onConnect,
  onPrintTest,
}: UsbConnectionProps) {
  const paired = phase === PRINTER_PHASE.ready || phase === PRINTER_PHASE.printDialogShown
  const connectLabel = connectButtonLabel(phase, paired)

  return (
    <Item variant="outline">
      <ItemMedia variant="icon">
        <HugeiconsIcon icon={UsbIcon} strokeWidth={2} />
      </ItemMedia>
      <ItemContent>
        <ItemTitle>{COPY.usb.title[phase]}</ItemTitle>
        <ItemDescription>{COPY.usb.hint[phase]}</ItemDescription>
      </ItemContent>
      <ItemActions>
        <Button
          variant={paired ? "default" : "outline"}
          className="min-h-11"
          disabled={!paired || printingTest}
          onClick={onPrintTest}
        >
          <HugeiconsIcon icon={PrinterIcon} strokeWidth={2} data-icon="inline-start" />
          {COPY.test}
        </Button>
        <Button
          variant={paired ? "outline" : "default"}
          className="min-h-11"
          disabled={!supported || connecting}
          onClick={onConnect}
        >
          <HugeiconsIcon icon={UsbIcon} strokeWidth={2} data-icon="inline-start" />
          {connectLabel}
        </Button>
      </ItemActions>
    </Item>
  )
}

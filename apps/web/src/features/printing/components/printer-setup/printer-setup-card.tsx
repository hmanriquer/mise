import { Alert, AlertDescription, AlertTitle } from "@workspace/ui/components/alert"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card"
import type { PrinterPhase } from "@/features/shared"
import { PRINTER_SETUP_COPY } from "../../constants/setup-copy"
import { PRINTER_ADAPTER, type PrinterAdapter } from "../../types/printer-config"
import { KioskConnection } from "./kiosk-connection"
import { PrinterAdapterField } from "./printer-adapter-field"
import { PrinterStatusBadge } from "./printer-status-badge"
import { UsbConnection } from "./usb-connection"
import type { PrinterSetup } from "./use-printer-setup"

const COPY = PRINTER_SETUP_COPY

interface PrinterSetupCardProps {
  setup: PrinterSetup
  adapter: PrinterAdapter
  phase: PrinterPhase
}

// «Impresora de este dispositivo»: state, how it prints, and pairing or a test print.
export function PrinterSetupCard({ setup, adapter, phase }: PrinterSetupCardProps) {
  const usbUnsupported = adapter === PRINTER_ADAPTER.webUsb && !setup.webUsbAvailable

  return (
    <Card>
      <CardHeader>
        <CardTitle>{COPY.title}</CardTitle>
        <CardDescription>{COPY.description}</CardDescription>
        <CardAction>
          <PrinterStatusBadge phase={phase} />
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <PrinterAdapterField
          adapter={adapter}
          detectedAdapter={setup.detectedAdapter}
          onAdapterChange={setup.chooseAdapter}
        />
        {usbUnsupported ? (
          <Alert>
            <AlertTitle>{COPY.usb.unsupportedTitle}</AlertTitle>
            <AlertDescription>{COPY.usb.unsupported}</AlertDescription>
          </Alert>
        ) : null}
        {adapter === PRINTER_ADAPTER.webUsb ? (
          <UsbConnection
            phase={phase}
            supported={setup.webUsbAvailable}
            connecting={setup.connecting}
            printingTest={setup.printingTest}
            onConnect={setup.connect}
            onPrintTest={setup.printTest}
          />
        ) : (
          <KioskConnection
            phase={phase}
            printingTest={setup.printingTest}
            onPrintTest={setup.printTest}
          />
        )}
      </CardContent>
    </Card>
  )
}

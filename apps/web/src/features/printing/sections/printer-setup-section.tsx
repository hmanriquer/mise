import { Skeleton } from "@workspace/ui/components/skeleton"
import { toast } from "sonner"
import { usePrinterStatus } from "@/features/shared"
import { PrinterSetupCard } from "../components/printer-setup/printer-setup-card"
import { PrinterStepsCard } from "../components/printer-setup/printer-steps-card"
import { usePrinterSetup } from "../components/printer-setup/use-printer-setup"
import { TicketPreviewCard } from "../components/ticket-preview/ticket-preview-card"
import { PRINTER_SETUP_COPY } from "../constants/setup-copy"
import { kioskShortcutTarget, printerChoiceShortcutTarget } from "../helpers/kiosk-shortcut"
import { useTicketProfile } from "../queries/ticket-profile-query"
import { SETUP_SHORTCUT, type SetupShortcut } from "../types/setup-shortcut"
import { TICKET_KIND } from "../types/ticket-document"

interface PrinterSetupSectionProps {
  // The origin the kiosk shortcut opens; it changes with the domain move.
  appOrigin: string
  copyText: (text: string) => Promise<void>
}

// Ajustes → Impresora (#12): this device's printer, its setup steps and the kitchen ticket.
export function PrinterSetupSection({ appOrigin, copyText }: PrinterSetupSectionProps) {
  const setup = usePrinterSetup()
  const { phase } = usePrinterStatus()
  const profile = useTicketProfile()
  const shortcuts: Record<SetupShortcut, string> = {
    [SETUP_SHORTCUT.kioskPrinting]: kioskShortcutTarget(appOrigin),
    [SETUP_SHORTCUT.printerChoice]: printerChoiceShortcutTarget(appOrigin),
  }

  // Without clipboard access the shortcut is still on screen to copy by hand.
  const copyShortcut = (kind: SetupShortcut) =>
    void copyText(shortcuts[kind])
      .then(() => toast.success(PRINTER_SETUP_COPY.shortcutCopied))
      .catch(() => undefined)

  return (
    <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_22rem]">
      <div className="flex flex-col gap-4">
        {setup.adapter === null ? (
          <Skeleton className="h-64 rounded-4xl" />
        ) : (
          <>
            <PrinterSetupCard setup={setup} adapter={setup.adapter} phase={phase} />
            <PrinterStepsCard
              adapter={setup.adapter}
              shortcuts={shortcuts}
              onCopyShortcut={copyShortcut}
            />
          </>
        )}
      </div>
      <TicketPreviewCard profile={profile} initialKind={TICKET_KIND.kitchen} />
    </div>
  )
}

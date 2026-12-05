import { Copy01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { Button } from "@workspace/ui/components/button"
import { Card, CardContent, CardHeader, CardTitle } from "@workspace/ui/components/card"
import { PRINTER_SETUP_COPY } from "../../constants/setup-copy"
import { PRINTER_ADAPTER, type PrinterAdapter } from "../../types/printer-config"

const COPY = PRINTER_SETUP_COPY
// The Windows step that says "open Mise with the shortcut" shows the shortcut under it.
const SHORTCUT_STEP_INDEX = 1

interface ShortcutRowProps {
  shortcut: string
  onCopy: () => void
}

function ShortcutRow({ shortcut, onCopy }: ShortcutRowProps) {
  return (
    <div className="mt-2 flex items-center gap-2 rounded-2xl bg-muted py-1 pr-1 pl-4">
      <span className="sr-only">{COPY.shortcutLabel}</span>
      <code className="min-w-0 flex-1 truncate font-mono text-xs">{shortcut}</code>
      <Button variant="outline" className="min-h-11" onClick={onCopy}>
        <HugeiconsIcon icon={Copy01Icon} strokeWidth={2} data-icon="inline-start" />
        {COPY.copyShortcut}
      </Button>
    </div>
  )
}

interface PrinterStepsCardProps {
  adapter: PrinterAdapter
  shortcut: string
  onCopyShortcut: () => void
}

// The platform's setup steps from ADR 0001. No Zadig on Windows (Hamed).
export function PrinterStepsCard({ adapter, shortcut, onCopyShortcut }: PrinterStepsCardProps) {
  const steps = COPY.steps[adapter]
  const showsShortcut = adapter === PRINTER_ADAPTER.kioskBrowserPrint

  return (
    <Card>
      <CardHeader>
        <CardTitle>{steps.title}</CardTitle>
      </CardHeader>
      <CardContent>
        <ol className="flex list-decimal flex-col gap-3 pl-5 text-sm">
          {steps.items.map((step, index) => (
            <li key={step}>
              {step}
              {showsShortcut && index === SHORTCUT_STEP_INDEX ? (
                <ShortcutRow shortcut={shortcut} onCopy={onCopyShortcut} />
              ) : null}
            </li>
          ))}
        </ol>
      </CardContent>
    </Card>
  )
}

import { Copy01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { Button } from "@workspace/ui/components/button"
import { Card, CardContent, CardHeader, CardTitle } from "@workspace/ui/components/card"
import { PRINTER_SETUP_COPY } from "../../constants/setup-copy"
import type { PrinterAdapter } from "../../types/printer-config"
import type { SetupShortcut } from "../../types/setup-shortcut"

const COPY = PRINTER_SETUP_COPY

// The copy keeps literal per-platform item types; the card reads them through one shape.
interface SetupStep {
  text: string
  shortcut?: SetupShortcut
}

interface ShortcutRowProps {
  kind: SetupShortcut
  target: string
  onCopy: () => void
}

function ShortcutRow({ kind, target, onCopy }: ShortcutRowProps) {
  return (
    <div className="mt-2 flex items-center gap-2 rounded-2xl bg-muted py-1 pr-1 pl-4">
      <span className="sr-only">{COPY.shortcuts[kind].label}</span>
      <code className="min-w-0 flex-1 truncate font-mono text-xs">{target}</code>
      <Button
        variant="outline"
        className="min-h-11"
        aria-label={COPY.shortcuts[kind].copy}
        onClick={onCopy}
      >
        <HugeiconsIcon icon={Copy01Icon} strokeWidth={2} data-icon="inline-start" />
        {COPY.copyShortcut}
      </Button>
    </div>
  )
}

interface PrinterStepsCardProps {
  adapter: PrinterAdapter
  shortcuts: Record<SetupShortcut, string>
  onCopyShortcut: (shortcut: SetupShortcut) => void
}

// The platform's setup steps from ADR 0001. No Zadig on Windows (Hamed).
export function PrinterStepsCard({ adapter, shortcuts, onCopyShortcut }: PrinterStepsCardProps) {
  const steps = COPY.steps[adapter]
  const items: readonly SetupStep[] = steps.items

  return (
    <Card>
      <CardHeader>
        <CardTitle>{steps.title}</CardTitle>
      </CardHeader>
      <CardContent>
        <ol className="flex list-decimal flex-col gap-3 pl-5 text-sm">
          {items.map(({ text, shortcut }) => (
            <li key={text}>
              {text}
              {shortcut ? (
                <ShortcutRow
                  kind={shortcut}
                  target={shortcuts[shortcut]}
                  onCopy={() => onCopyShortcut(shortcut)}
                />
              ) : null}
            </li>
          ))}
        </ol>
      </CardContent>
    </Card>
  )
}

import {
  ArrowDown01Icon,
  Calendar03Icon,
  Download04Icon,
  Invoice01Icon,
  Wallet01Icon,
} from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { Button } from "@workspace/ui/components/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@workspace/ui/components/dropdown-menu"
import { EXPORTS_COPY } from "../constants/copy"
import type { ExportKind } from "../types/csv-export"
import { EXPORT_KIND } from "../types/csv-export"

const DATE_LOCALE = "es-MX"

// "Periodo: semana del 16 al 22 de noviembre", whatever case the screen's heading uses.
function menuLabel(periodLabel: string): string {
  return EXPORTS_COPY.menuLabel(
    periodLabel.charAt(0).toLocaleLowerCase(DATE_LOCALE) + periodLabel.slice(1),
  )
}

const KIND_ITEMS = [
  {
    kind: EXPORT_KIND.orders,
    icon: Invoice01Icon,
    label: EXPORTS_COPY.orders,
    hint: EXPORTS_COPY.ordersHint,
  },
  {
    kind: EXPORT_KIND.expenses,
    icon: Wallet01Icon,
    label: EXPORTS_COPY.expenses,
    hint: EXPORTS_COPY.expensesHint,
  },
] as const

interface ExportCsvMenuViewProps {
  periodLabel: string
  disabled: boolean
  onExport: (kind: ExportKind) => void
  onOtherRange: () => void
}

// The "Exportar CSV" dropdown: the period on screen, or "Otro rango de fechas…".
export function ExportCsvMenuView({
  periodLabel,
  disabled,
  onExport,
  onOtherRange,
}: ExportCsvMenuViewProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        disabled={disabled}
        render={<Button variant="outline" className="min-h-11" />}
      >
        <HugeiconsIcon icon={Download04Icon} strokeWidth={2} data-icon="inline-start" />
        {EXPORTS_COPY.trigger}
        <HugeiconsIcon icon={ArrowDown01Icon} strokeWidth={2} data-icon="inline-end" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-72">
        <DropdownMenuGroup>
          <DropdownMenuLabel>{menuLabel(periodLabel)}</DropdownMenuLabel>
          {KIND_ITEMS.map((item) => (
            <DropdownMenuItem
              key={item.kind}
              className="min-h-11"
              onClick={() => onExport(item.kind)}
            >
              <HugeiconsIcon icon={item.icon} strokeWidth={2} />
              <span className="flex flex-col">
                <span>{item.label}</span>
                <span className="text-muted-foreground text-xs">{item.hint}</span>
              </span>
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem className="min-h-11" onClick={onOtherRange}>
            <HugeiconsIcon icon={Calendar03Icon} strokeWidth={2} />
            {EXPORTS_COPY.otherRange}
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

import { HugeiconsIcon } from "@hugeicons/react"
import {
  ArrowDown01Icon,
  Calendar03Icon,
  Download04Icon,
  Invoice01Icon,
  Wallet01Icon,
} from "@hugeicons/core-free-icons"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { EXPORTS_COPY } from "@/copy/exports"

/** "Exportar CSV" dropdown-menu. Same component on Pedidos, Gastos and Tablero (#20). */
export function ExportMenu({
  period,
  open,
  disabled = false,
}: {
  period: string
  open?: boolean
  disabled?: boolean
}) {
  return (
    <DropdownMenu open={open}>
      <DropdownMenuTrigger
        disabled={disabled}
        render={<Button variant="outline" className="min-h-11" />}
      >
        <HugeiconsIcon
          icon={Download04Icon}
          strokeWidth={2}
          data-icon="inline-start"
        />
        {EXPORTS_COPY.trigger}
        <HugeiconsIcon
          icon={ArrowDown01Icon}
          strokeWidth={2}
          data-icon="inline-end"
        />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-72">
        <DropdownMenuGroup>
          <DropdownMenuLabel>
            {EXPORTS_COPY.menuLabel(period)}
          </DropdownMenuLabel>
          <DropdownMenuItem className="min-h-11">
            <HugeiconsIcon icon={Invoice01Icon} strokeWidth={2} />
            <span className="flex flex-col">
              <span>{EXPORTS_COPY.orders}</span>
              <span className="text-xs text-muted-foreground">
                {EXPORTS_COPY.ordersHint}
              </span>
            </span>
          </DropdownMenuItem>
          <DropdownMenuItem className="min-h-11">
            <HugeiconsIcon icon={Wallet01Icon} strokeWidth={2} />
            <span className="flex flex-col">
              <span>{EXPORTS_COPY.expenses}</span>
              <span className="text-xs text-muted-foreground">
                {EXPORTS_COPY.expensesHint}
              </span>
            </span>
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem className="min-h-11">
            <HugeiconsIcon icon={Calendar03Icon} strokeWidth={2} />
            {EXPORTS_COPY.otherRange}
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

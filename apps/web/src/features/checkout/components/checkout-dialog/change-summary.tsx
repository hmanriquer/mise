import { formatMxn } from "@workspace/contracts"
import { cn } from "@workspace/ui/lib/utils"
import { CHECKOUT_COPY } from "../../constants/copy"
import { CASH_STATE, type CashChange } from "../../helpers/cash-change"

interface ChangeSummaryProps {
  change: CashChange
}

const COPY = CHECKOUT_COPY.cash

// The change in large type; while the cash falls short it says how much is missing instead.
export function ChangeSummary({ change }: ChangeSummaryProps) {
  const isShort = change.state === CASH_STATE.short
  const label = isShort ? COPY.missing : COPY.change
  const cents = isShort ? change.missingCents : change.changeCents

  return (
    <div className="flex items-center justify-between rounded-2xl bg-muted px-4 py-3">
      <span className="text-sm">{label}</span>
      <output
        aria-label={label}
        aria-live="polite"
        className={cn(
          "font-heading text-2xl font-semibold tabular-nums",
          isShort && "text-destructive",
        )}
      >
        {formatMxn(cents)}
      </output>
    </div>
  )
}

import { ArrowRight01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { Button } from "@workspace/ui/components/button"
import { Switch } from "@workspace/ui/components/switch"
import { TableCell, TableRow } from "@workspace/ui/components/table"
import { CATALOG_ADMIN_COPY } from "../../constants/copy"
import type { ProductSummary } from "../../types/product-summary"
import { PriceRangeCell } from "./price-range-cell"

const COPY = CATALOG_ADMIN_COPY

interface ProductTableRowProps {
  summary: ProductSummary
  activeDisabled: boolean
  onActiveChange: (isActive: boolean) => void
  onEdit: () => void
}

export function ProductTableRow({
  summary,
  activeDisabled,
  onActiveChange,
  onEdit,
}: ProductTableRowProps) {
  return (
    <TableRow className="h-14">
      <TableCell className="font-medium">{summary.name}</TableCell>
      <TableCell>{summary.categoryName}</TableCell>
      <TableCell className="text-right tabular-nums">{summary.variantCount}</TableCell>
      <TableCell className="tabular-nums">{summary.counterRange ?? COPY.table.none}</TableCell>
      <TableCell>
        <PriceRangeCell
          range={summary.didiRange}
          pendingLabel={summary.hasPlaceholderDidiPrices ? COPY.badges.didiPending : null}
        />
      </TableCell>
      <TableCell>
        <PriceRangeCell
          range={summary.costRange}
          pendingLabel={summary.hasUnknownCost ? COPY.badges.costPending : null}
        />
      </TableCell>
      <TableCell>
        <div className="flex min-h-11 items-center">
          <Switch
            checked={summary.isActive}
            disabled={activeDisabled}
            onCheckedChange={onActiveChange}
            aria-label={COPY.table.activeFor(summary.name)}
          />
        </div>
      </TableCell>
      <TableCell className="text-right">
        <Button
          variant="ghost"
          size="icon"
          className="min-h-11 min-w-11"
          aria-label={COPY.table.edit(summary.name)}
          onClick={onEdit}
        >
          <HugeiconsIcon icon={ArrowRight01Icon} strokeWidth={2} />
        </Button>
      </TableCell>
    </TableRow>
  )
}

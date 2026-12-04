import { HugeiconsIcon } from "@hugeicons/react"
import {
  Alert02Icon,
  ArrowRight01Icon,
  CloudSavingDone01Icon,
  CloudUploadIcon,
} from "@hugeicons/core-free-icons"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { CHANNEL_LABEL, ORDERS_COPY, PAYMENT_LABEL } from "@/copy/orders"
import type { OrderRow } from "@/lib/data-v2"
import { money } from "@/lib/format"
import { cn } from "@/lib/utils"
import { DESTRUCTIVE_OUTLINE } from "@/components/v2/destructive"

const COPY = ORDERS_COPY

function StatusCell({ row }: { row: OrderRow }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {row.voided ? (
        <Badge variant="outline" className={DESTRUCTIVE_OUTLINE}>
          {COPY.status.voided}
        </Badge>
      ) : row.sync === "pending" ? (
        <Badge variant="outline">
          <HugeiconsIcon
            icon={CloudUploadIcon}
            strokeWidth={2}
            data-icon="inline-start"
          />
          {COPY.status.pending}
        </Badge>
      ) : (
        <span
          className="inline-flex items-center gap-1 text-xs text-muted-foreground"
          data-contrast="order-synced"
        >
          <HugeiconsIcon
            icon={CloudSavingDone01Icon}
            strokeWidth={2}
            className="size-3.5"
          />
          {COPY.status.synced}
        </span>
      )}
      {row.priceDrift ? (
        <Badge variant="secondary">
          <HugeiconsIcon
            icon={Alert02Icon}
            strokeWidth={2}
            data-icon="inline-start"
          />
          {COPY.status.priceDrift}
        </Badge>
      ) : null}
    </div>
  )
}

export function OrderTable({
  rows,
  selected,
}: {
  rows: OrderRow[]
  selected?: string
}) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>{COPY.table.folio}</TableHead>
          <TableHead>{COPY.table.time}</TableHead>
          <TableHead>{COPY.table.channel}</TableHead>
          <TableHead>{COPY.table.payment}</TableHead>
          <TableHead className="text-right">{COPY.table.total}</TableHead>
          <TableHead>{COPY.table.status}</TableHead>
          <TableHead className="w-12">
            <span className="sr-only">{COPY.table.open}</span>
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((row) => (
          <TableRow
            key={row.folio}
            data-state={row.folio === selected ? "selected" : undefined}
            className="h-12 cursor-pointer"
          >
            <TableCell className="font-medium tabular-nums">
              {row.folio}
            </TableCell>
            <TableCell className="tabular-nums">{row.time}</TableCell>
            <TableCell>
              <Badge
                variant={row.channel === "didi_food" ? "secondary" : "outline"}
              >
                {CHANNEL_LABEL[row.channel]}
              </Badge>
            </TableCell>
            <TableCell>{PAYMENT_LABEL[row.payment]}</TableCell>
            <TableCell
              className={cn(
                "text-right font-medium tabular-nums",
                row.voided && "text-muted-foreground line-through"
              )}
            >
              {money.format(row.total)}
            </TableCell>
            <TableCell>
              <StatusCell row={row} />
            </TableCell>
            <TableCell className="text-right">
              <Button variant="ghost" size="icon" className="min-h-11 min-w-11">
                <HugeiconsIcon icon={ArrowRight01Icon} strokeWidth={2} />
                <span className="sr-only">
                  {COPY.table.open} {row.folio}
                </span>
              </Button>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}

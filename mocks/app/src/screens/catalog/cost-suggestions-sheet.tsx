import { HugeiconsIcon } from "@hugeicons/react"
import { Calculator01Icon } from "@hugeicons/core-free-icons"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import {
  Progress,
  ProgressLabel,
  ProgressValue,
} from "@/components/ui/progress"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { CATALOG_COPY } from "@/copy/catalog"
import { COST_SUGGESTION, COST_SUGGESTION_PROGRESS } from "@/lib/data-v2"
import { money } from "@/lib/format"

const COPY = CATALOG_COPY.suggest

function SuggestionTable() {
  const rows = COST_SUGGESTION.rows
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="w-12">
            <label className="flex min-h-11 items-center">
              <Checkbox indeterminate aria-label={COPY.selectAll} />
            </label>
          </TableHead>
          <TableHead>{COPY.variant}</TableHead>
          <TableHead className="text-right">{COPY.current}</TableHead>
          <TableHead className="text-right">{COPY.suggested}</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((row) => (
          <TableRow key={row.id}>
            <TableCell className="py-0">
              <label className="flex min-h-11 items-center">
                <Checkbox
                  defaultChecked={row.selected}
                  aria-label={row.label}
                />
              </label>
            </TableCell>
            <TableCell className="whitespace-normal">{row.label}</TableCell>
            <TableCell className="text-right">
              <div className="flex items-center justify-end gap-2">
                {row.source === "manual" ? (
                  <Badge variant="outline">{CATALOG_COPY.badges.manual}</Badge>
                ) : null}
                {row.source === "suggested" ? (
                  <Badge variant="secondary">
                    {CATALOG_COPY.badges.suggested}
                  </Badge>
                ) : null}
                <span className="tabular-nums">
                  {row.current === null ? COPY.none : money.format(row.current)}
                </span>
              </div>
            </TableCell>
            <TableCell className="text-right font-medium tabular-nums">
              {money.format(row.suggested)}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}

function Insufficient() {
  const p = COST_SUGGESTION_PROGRESS
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <HugeiconsIcon icon={Calculator01Icon} strokeWidth={2} />
        </EmptyMedia>
        <EmptyTitle>{COPY.insufficientTitle}</EmptyTitle>
        <EmptyDescription>
          {COPY.insufficientBody(
            p.requiredOrders - p.orders,
            p.requiredDays - p.days
          )}
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent className="w-full max-w-sm gap-4">
        <Progress
          value={(p.orders / p.requiredOrders) * 100}
          className="w-full"
        >
          <ProgressLabel>{COPY.ordersProgress}</ProgressLabel>
          <ProgressValue>
            {() => COPY.progressValue(p.orders, p.requiredOrders)}
          </ProgressValue>
        </Progress>
        <Progress value={(p.days / p.requiredDays) * 100} className="w-full">
          <ProgressLabel>{COPY.daysProgress}</ProgressLabel>
          <ProgressValue>
            {() => COPY.progressValue(p.days, p.requiredDays)}
          </ProgressValue>
        </Progress>
        <p className="text-xs text-muted-foreground">
          {COPY.suppliesSoFar(money.format(p.supplySpend))}
        </p>
      </EmptyContent>
    </Empty>
  )
}

/** "Sugerir costos" (#18): sheet over /catalogo, same on PC and tablet. */
export function CostSuggestionsSheet({
  open,
  insufficient,
}: {
  open: boolean
  insufficient: boolean
}) {
  const s = COST_SUGGESTION
  const selected = s.rows.filter((row) => row.selected).length

  return (
    <Sheet open={open}>
      <SheetContent
        className="w-full data-[side=right]:sm:max-w-2xl"
        initialFocus={false}
      >
        <SheetHeader className="pr-14">
          <SheetTitle className="font-heading text-xl">{COPY.title}</SheetTitle>
          {insufficient ? null : (
            <SheetDescription>
              {COPY.explanation(
                money.format(s.supplySpend),
                money.format(s.revenue),
                s.range
              )}{" "}
              {COPY.ratio(s.ratioPct)}
            </SheetDescription>
          )}
        </SheetHeader>
        <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-6">
          {insufficient ? (
            <Insufficient />
          ) : (
            <>
              <p className="rounded-2xl bg-muted px-4 py-3 text-sm">
                {COPY.manualHint}
              </p>
              <SuggestionTable />
            </>
          )}
        </div>
        <SheetFooter className="flex-row justify-end border-t">
          {insufficient ? (
            <Button variant="outline" className="min-h-11">
              {COPY.close}
            </Button>
          ) : (
            <>
              <Button variant="outline" className="min-h-11">
                {COPY.cancel}
              </Button>
              <Button className="min-h-11">{COPY.accept(selected)}</Button>
            </>
          )}
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}

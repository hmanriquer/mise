import { HugeiconsIcon } from "@hugeicons/react"
import { MoreHorizontalIcon, PlusSignIcon } from "@hugeicons/core-free-icons"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { ExportMenu } from "@/components/v2/export-menu"
import { PageHeader } from "@/components/v2/page-header"
import { PeriodControl } from "@/components/v2/period-control"
import { SimpleSelect } from "@/components/v2/simple-select"
import { EXPENSE_CATEGORY_LABEL, EXPENSES_COPY } from "@/copy/expenses"
import {
  EXPENSE_TOTALS,
  EXPENSES_WEEK,
  EXPENSES_WEEK_TOTAL,
  SUPPLIES_TO_CONSUME,
} from "@/lib/data-v2"
import { money } from "@/lib/format"
import { ExpenseForm } from "@/screens/expenses/expense-form"

const COPY = EXPENSES_COPY

function ExpenseTable({ selected }: { selected?: string }) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>{COPY.table.date}</TableHead>
          <TableHead>{COPY.table.category}</TableHead>
          <TableHead>{COPY.table.descriptionColumn}</TableHead>
          <TableHead className="text-right">{COPY.table.amount}</TableHead>
          <TableHead className="w-12">
            <span className="sr-only">{COPY.table.actions}</span>
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {EXPENSES_WEEK.map((row) => (
          <TableRow
            key={row.id}
            className="h-12"
            data-state={row.id === selected ? "selected" : undefined}
          >
            <TableCell className="tabular-nums">{row.date}</TableCell>
            <TableCell>
              <Badge
                variant={
                  row.category === "supplies" || row.category === "packaging"
                    ? "secondary"
                    : "outline"
                }
              >
                {EXPENSE_CATEGORY_LABEL[row.category]}
              </Badge>
            </TableCell>
            <TableCell className="max-w-72">
              <p className="truncate">{row.description}</p>
              <p
                className="truncate text-xs text-muted-foreground"
                data-contrast="expense-supplier"
              >
                {row.supplier ?? COPY.table.noSupplier}
              </p>
            </TableCell>
            <TableCell className="text-right font-medium tabular-nums">
              {money.format(row.amount)}
            </TableCell>
            <TableCell className="text-right">
              <Button variant="ghost" size="icon" className="min-h-11 min-w-11">
                <HugeiconsIcon icon={MoreHorizontalIcon} strokeWidth={2} />
                <span className="sr-only">{COPY.table.actions}</span>
              </Button>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}

export function ExpensesScreen({
  tablet,
  params,
}: {
  tablet: boolean
  params: URLSearchParams
}) {
  const editing = params.get("editar")

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 p-6">
      <PageHeader
        title={COPY.title}
        subtitle={COPY.periodLabel}
        actions={
          <>
            <PeriodControl />
            <ExportMenu period="semana del 16 al 22 de noviembre" />
            <Button className="min-h-11">
              <HugeiconsIcon
                icon={PlusSignIcon}
                strokeWidth={2}
                data-icon="inline-start"
              />
              {COPY.register}
            </Button>
          </>
        }
      />

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <Card>
          <CardHeader className="flex flex-row items-start justify-between gap-3">
            <div className="flex flex-col gap-1">
              <CardTitle>{COPY.table.title}</CardTitle>
              <CardDescription>{COPY.table.description}</CardDescription>
            </div>
            <SimpleSelect
              ariaLabel={COPY.table.category}
              value="all"
              options={[
                { value: "all", label: COPY.categoryFilter },
                ...Object.entries(EXPENSE_CATEGORY_LABEL).map(
                  ([value, label]) => ({ value, label })
                ),
              ]}
            />
          </CardHeader>
          <CardContent>
            <ExpenseTable selected={editing ?? undefined} />
          </CardContent>
        </Card>

        <div className="grid content-start gap-4 lg:grid-cols-2 xl:grid-cols-1">
          <Card size="sm">
            <CardHeader>
              <CardTitle>{COPY.totals.title}</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-2">
              {EXPENSE_TOTALS.map((row) => (
                <div
                  key={row.category}
                  className="flex items-center justify-between gap-3 text-sm"
                >
                  <span>{EXPENSE_CATEGORY_LABEL[row.category]}</span>
                  <span className="tabular-nums">
                    {money.format(row.amount)}
                  </span>
                </div>
              ))}
            </CardContent>
            <CardFooter className="flex items-center justify-between border-t">
              <span className="text-sm font-medium">{COPY.totals.total}</span>
              <span className="font-heading text-xl font-semibold tabular-nums">
                {money.format(EXPENSES_WEEK_TOTAL)}
              </span>
            </CardFooter>
          </Card>
          <Card size="sm">
            <CardHeader>
              <CardTitle>{COPY.supplies.title}</CardTitle>
              <CardDescription data-contrast="supplies-desc">
                {COPY.supplies.body}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="font-heading text-3xl tabular-nums">
                {money.format(SUPPLIES_TO_CONSUME)}
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      <ExpenseForm
        mode="new"
        open={params.get("nuevo") === "1"}
        tablet={tablet}
      />
      <ExpenseForm
        mode="conflict"
        open={params.get("conflicto") === "1"}
        tablet={tablet}
      />
    </div>
  )
}

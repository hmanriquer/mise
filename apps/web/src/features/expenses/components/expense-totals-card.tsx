import { type ExpenseTotals, formatMxn } from "@workspace/contracts"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@workspace/ui/components/card"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { EXPENSE_CATEGORY_LABELS } from "@/features/dashboard"
import { EXPENSES_COPY } from "../constants/copy"

const COPY = EXPENSES_COPY.totals

// "Por categoría": the API's totals for every expense of the period, not only this page.
export function ExpenseTotalsCard({ totals }: { totals: ExpenseTotals | undefined }) {
  return (
    <Card size="sm">
      <CardHeader>
        <CardTitle>{COPY.title}</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-2">
        {totals === undefined ? (
          <Skeleton className="h-24" />
        ) : (
          <ul aria-label={COPY.title} className="flex flex-col gap-2 text-sm">
            {totals.byCategory.map((row) => (
              <li key={row.category} className="flex items-center justify-between gap-3">
                <span>{EXPENSE_CATEGORY_LABELS[row.category]}</span>
                <span className="tabular-nums">{formatMxn(row.amountCents)}</span>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
      <CardFooter className="flex items-center justify-between border-t">
        <span className="text-sm font-medium">{COPY.total}</span>
        <span className="font-heading text-xl font-semibold tabular-nums">
          {totals === undefined ? null : formatMxn(totals.totalCents)}
        </span>
      </CardFooter>
    </Card>
  )
}

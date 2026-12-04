import {
  type CostCoverage,
  formatMxn,
  type ReportPeriod,
  type ReportSummary,
} from "@workspace/contracts"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@workspace/ui/components/table"
import { DASHBOARD_COPY, EXPENSE_CATEGORY_LABELS } from "../constants/copy"
import { SuppliesHints } from "./supplies-hints"

const copy = DASHBOARD_COPY.supplies

interface SuppliesCardProps {
  period: ReportPeriod
  suppliesBalanceCents: number
  coverage: CostCoverage
  expensesByCategory: ReportSummary["expensesByCategory"]
}

export function SuppliesCard({
  period,
  suppliesBalanceCents,
  coverage,
  expensesByCategory,
}: SuppliesCardProps) {
  return (
    <Card role="region" aria-label={copy.title}>
      <CardHeader>
        <CardTitle>{copy.title}</CardTitle>
        <CardDescription>{copy.description}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <p className="font-heading text-3xl tabular-nums">{formatMxn(suppliesBalanceCents)}</p>
        <SuppliesHints suppliesBalanceCents={suppliesBalanceCents} coverage={coverage} />
        <Table aria-label={copy.expenses[period]}>
          <TableHeader>
            <TableRow>
              <TableHead>{copy.expenses[period]}</TableHead>
              <TableHead className="text-right">{copy.amount}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {expensesByCategory.map((row) => (
              <TableRow key={row.category}>
                <TableCell>{EXPENSE_CATEGORY_LABELS[row.category]}</TableCell>
                <TableCell className="text-right tabular-nums">
                  {formatMxn(row.amountCents)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}

import type { ExpenseListQuery } from "@workspace/contracts"
import type { PeriodView } from "@/features/dashboard"
import { ExpenseTotalsCard } from "../components/expense-totals-card"
import { SuppliesBalanceCard } from "../components/supplies-balance-card"
import { useExpenseList, useSuppliesBalance } from "../queries/expense-queries"

interface ExpenseTotalsSectionProps {
  view: PeriodView
  query: ExpenseListQuery
}

// The right column: totals by category and "Insumos por consumir", both from the API.
export function ExpenseTotalsSection({ view, query }: ExpenseTotalsSectionProps) {
  const totals = useExpenseList(query).data?.totals
  const suppliesBalance = useSuppliesBalance(view)
  return (
    <div className="grid content-start gap-4 lg:grid-cols-2 xl:grid-cols-1">
      <ExpenseTotalsCard totals={totals} />
      <SuppliesBalanceCard balanceCents={suppliesBalance} />
    </div>
  )
}

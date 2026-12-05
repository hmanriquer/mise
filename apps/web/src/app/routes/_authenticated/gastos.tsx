import { createFileRoute } from "@tanstack/react-router"
import { ExpensesSection, expensesSearchSchema } from "@/features/expenses"
import { ExportCsvMenu } from "@/features/exports"
import { CLIENT_ONLY_ROUTE } from "@/features/shared"

export const Route = createFileRoute("/_authenticated/gastos")({
  ...CLIENT_ONLY_ROUTE,
  validateSearch: expensesSearchSchema,
  component: ExpensesPage,
})

function ExpensesPage() {
  const navigate = Route.useNavigate()
  return (
    <ExpensesSection
      search={Route.useSearch()}
      onSearchChange={(search) => navigate({ search })}
      exportMenu={(period) => <ExportCsvMenu range={period.range} periodLabel={period.label} />}
    />
  )
}

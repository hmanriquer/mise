import { createFileRoute } from "@tanstack/react-router"
import { ExportCsvMenu } from "@/features/exports"
import { OrdersSection, ordersSearchSchema } from "@/features/orders"
import { CLIENT_ONLY_ROUTE } from "@/features/shared"

export const Route = createFileRoute("/_authenticated/pedidos")({
  ...CLIENT_ONLY_ROUTE,
  validateSearch: ordersSearchSchema,
  component: OrdersPage,
})

function OrdersPage() {
  const navigate = Route.useNavigate()
  return (
    <OrdersSection
      search={Route.useSearch()}
      onSearchChange={(search) => navigate({ search })}
      exportMenu={(period) => <ExportCsvMenu range={period.range} periodLabel={period.label} />}
    />
  )
}

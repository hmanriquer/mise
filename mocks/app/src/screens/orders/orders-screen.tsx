import { HugeiconsIcon } from "@hugeicons/react"
import { Calendar03Icon, CloudOffIcon } from "@hugeicons/core-free-icons"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { ExportMenu } from "@/components/v2/export-menu"
import { ExportRangeDialog } from "@/components/v2/export-range-dialog"
import { PageHeader } from "@/components/v2/page-header"
import { SimpleSelect } from "@/components/v2/simple-select"
import { ORDERS_COPY } from "@/copy/orders"
import {
  ORDER_DETAILS,
  ORDERS_OFFLINE_SUMMARY,
  ORDERS_TODAY,
  ORDERS_TODAY_OFFLINE,
  ORDERS_TODAY_SUMMARY,
} from "@/lib/data-v2"
import { money } from "@/lib/format"
import { OrderDetailSheet } from "@/screens/orders/order-detail-sheet"
import { OrderTable } from "@/screens/orders/order-table"
import { VoidOrderDialog } from "@/screens/orders/void-order-dialog"

const COPY = ORDERS_COPY

function Summary({ offline }: { offline: boolean }) {
  if (offline) {
    const s = ORDERS_OFFLINE_SUMMARY
    return (
      <>
        {COPY.summary(s.orders, money.format(s.sales))} ·{" "}
        {COPY.pendingSummary(s.pending)}
      </>
    )
  }
  const s = ORDERS_TODAY_SUMMARY
  return (
    <>
      {COPY.summary(s.orders, money.format(s.sales))} ·{" "}
      {COPY.voidedSummary(s.voidedCount, money.format(s.voidedAmount))}
    </>
  )
}

export function OrdersScreen({
  offline,
  params,
}: {
  offline: boolean
  params: URLSearchParams
}) {
  const folio = params.get("pedido")
  const order = folio ? (ORDER_DETAILS[folio] ?? null) : null
  const exportParam = params.get("exportar")
  const rows = offline ? ORDERS_TODAY_OFFLINE : ORDERS_TODAY

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 p-6">
      <PageHeader title={COPY.title} subtitle={<Summary offline={offline} />} />

      <div className="flex flex-wrap items-center gap-2">
        <Button variant="outline" className="min-h-11" disabled={offline}>
          <HugeiconsIcon
            icon={Calendar03Icon}
            strokeWidth={2}
            data-icon="inline-start"
          />
          {offline ? COPY.offline.dateLocked : COPY.todayLabel}
        </Button>
        <SimpleSelect
          ariaLabel={COPY.filters.channel}
          value="all"
          options={[
            { value: "all", label: COPY.filters.allChannels },
            { value: "counter", label: "Mostrador" },
            { value: "didi_food", label: "DiDi Food" },
          ]}
        />
        <SimpleSelect
          ariaLabel={COPY.filters.payment}
          value="all"
          options={[
            { value: "all", label: COPY.filters.allPayments },
            { value: "cash", label: "Efectivo" },
            { value: "card_terminal", label: "Terminal propia" },
            { value: "didi_food", label: "DiDi Food" },
          ]}
        />
        <SimpleSelect
          ariaLabel={COPY.filters.status}
          value="all"
          options={[
            { value: "all", label: COPY.filters.allStatuses },
            { value: "active", label: COPY.filters.active },
            { value: "voided", label: COPY.filters.voided },
          ]}
        />
        <div className="ml-auto">
          <ExportMenu
            period="hoy, 20 de noviembre"
            open={exportParam === "1"}
            disabled={offline}
          />
        </div>
      </div>

      {offline ? (
        <Alert data-contrast="orders-offline-alert">
          <HugeiconsIcon icon={CloudOffIcon} strokeWidth={2} />
          <AlertTitle>{COPY.offline.title}</AlertTitle>
          <AlertDescription>{COPY.offline.body}</AlertDescription>
        </Alert>
      ) : null}

      <Card size="sm">
        <CardContent>
          <OrderTable rows={rows} selected={folio ?? undefined} />
        </CardContent>
      </Card>

      <OrderDetailSheet order={order} />
      <VoidOrderDialog
        folio={folio ?? ""}
        open={params.get("anular") === "1"}
      />
      <ExportRangeDialog open={exportParam === "rango"} />
    </div>
  )
}

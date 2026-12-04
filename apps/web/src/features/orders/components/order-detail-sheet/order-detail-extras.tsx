import { ORDERS_COPY } from "../../constants/copy"
import type { OrderDetailView } from "../../types/orders-view"
import { DetailRow } from "./detail-row"

const COPY = ORDERS_COPY.detail

type ExtrasOrder = Pick<OrderDetailView, "externalRef" | "customerName" | "note">
type ExtraRow = { label: string; value: string | null }

// "Folio DiDi", customer and kitchen note; only what the sale has.
export function OrderDetailExtras({ order }: { order: ExtrasOrder }) {
  const rows: ExtraRow[] = [
    { label: COPY.externalRef, value: order.externalRef },
    { label: COPY.customer, value: order.customerName },
    { label: COPY.note, value: order.note },
  ]
  const filled = rows.flatMap(({ label, value }) => (value === null ? [] : [{ label, value }]))
  if (filled.length === 0) {
    return null
  }
  return (
    <section className="bg-muted flex flex-col gap-2 rounded-2xl px-4 py-3">
      {filled.map((row) => (
        <DetailRow key={row.label} label={row.label} value={row.value} />
      ))}
    </section>
  )
}

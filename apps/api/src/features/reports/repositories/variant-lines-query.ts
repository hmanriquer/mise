import {
  and,
  type Database,
  eq,
  isNull,
  order,
  orderItem,
  product,
  type SQL,
  sql,
  variant,
} from "@workspace/db"

const LINES_ALIAS = "lines"

// Lines are grouped per variant first, so the catalog join reads one variant per group,
// not one per line.
export function variantLinesQuery(db: Database, orderCondition?: SQL) {
  const unitCost = orderItem.unitCostCents
  const lines = db
    .select({
      variantId: orderItem.variantId,
      quantity: sql<number>`sum(${orderItem.quantity})`.as("quantity"),
      salesCents: sql<number>`sum(${orderItem.lineTotalCents})`.as("sales_cents"),
      snapshotCostCents: sql<number>`coalesce(sum(${unitCost} * ${orderItem.quantity}), 0)`.as(
        "snapshot_cost_cents",
      ),
      quantityWithoutSnapshot:
        sql<number>`sum(case when ${unitCost} is null then ${orderItem.quantity} else 0 end)`.as(
          "quantity_without_snapshot",
        ),
      salesWithoutSnapshotCents:
        sql<number>`sum(case when ${unitCost} is null then ${orderItem.lineTotalCents} else 0 end)`.as(
          "sales_without_snapshot_cents",
        ),
    })
    .from(order)
    .innerJoin(orderItem, eq(orderItem.orderId, order.id))
    .where(and(orderCondition, isNull(order.voidedAt)))
    .groupBy(orderItem.variantId)
    .as(LINES_ALIAS)

  return db
    .select({
      variantId: lines.variantId,
      productName: product.name,
      variantLabel: variant.label,
      catalogCostCents: variant.estimatedCostCents,
      quantity: lines.quantity,
      salesCents: lines.salesCents,
      snapshotCostCents: lines.snapshotCostCents,
      quantityWithoutSnapshot: lines.quantityWithoutSnapshot,
      salesWithoutSnapshotCents: lines.salesWithoutSnapshotCents,
    })
    .from(lines)
    .innerJoin(variant, eq(variant.id, lines.variantId))
    .innerJoin(product, eq(product.id, variant.productId))
}

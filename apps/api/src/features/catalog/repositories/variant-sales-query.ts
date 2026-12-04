import { CHANNEL } from "@workspace/contracts"
import {
  and,
  asc,
  category,
  type Database,
  eq,
  order,
  orderItem,
  product,
  type SQL,
  sql,
  variant,
  variantPrice,
} from "@workspace/db"

const UNITS_ALIAS = "units"

// Units per variant over every channel, grouped before the catalog join so the join reads
// one variant per group. Each variant is weighed at its current counter price, DiDi Food
// sales included: their supplies are in the spend too, and DiDi prices stay out of the ratio.
export function variantSalesQuery(db: Database, liveOrders: SQL | undefined) {
  const units = db
    .select({
      variantId: orderItem.variantId,
      unitsSold: sql<number>`sum(${orderItem.quantity})`.as("units_sold"),
    })
    .from(order)
    .innerJoin(orderItem, eq(orderItem.orderId, order.id))
    .where(liveOrders)
    .groupBy(orderItem.variantId)
    .as(UNITS_ALIAS)

  return db
    .select({
      variantId: units.variantId,
      unitsSold: units.unitsSold,
      counterPriceCents: variantPrice.priceCents,
      version: variant.version,
      productName: product.name,
      label: variant.label,
      currentCostCents: variant.estimatedCostCents,
      costSource: variant.costSource,
      isEditable: sql`(${variant.archivedAt} IS NULL AND ${product.archivedAt} IS NULL)`.mapWith(
        Boolean,
      ),
    })
    .from(units)
    .innerJoin(variant, eq(variant.id, units.variantId))
    .innerJoin(product, eq(product.id, variant.productId))
    .innerJoin(category, eq(category.id, product.categoryId))
    .innerJoin(
      variantPrice,
      and(eq(variantPrice.variantId, variant.id), eq(variantPrice.channel, CHANNEL.counter)),
    )
    .orderBy(
      asc(category.sortOrder),
      asc(product.sortOrder),
      asc(variant.sortOrder),
      asc(variant.id),
    )
}

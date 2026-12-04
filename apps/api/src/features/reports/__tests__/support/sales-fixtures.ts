import {
  CHANNEL,
  type Channel,
  COST_SOURCE,
  EXPENSE_CATEGORY,
  type ExpenseCategory,
  PAYMENT_METHOD,
  type PaymentMethod,
} from "@workspace/contracts"
import { device, eq, expense, order, orderItem, variant } from "@workspace/db"
import { testDatabase } from "../../../shared/__tests__/support/test-database"

const CREATED_AT_MS = Date.parse("2026-11-01T18:00:00.000Z")
// Midday in Mexico City, so the business date never depends on the hour.
const MIDDAY_SUFFIX = "T18:00:00.000Z"
const VOID_REASON = "Pedido duplicado"
const FIXTURE_HASH = "fixture-hash"

export type LineFixture = {
  variantId: string
  quantity: number
  unitPriceCents: number
  // Omitted when the cost was unknown at sale time.
  unitCostCents?: number
}

export type OrderFixture = {
  businessDate: string
  lines: LineFixture[]
  channel?: Channel
  paymentMethod?: PaymentMethod
  soldAt?: number
}

export type ExpenseFixture = {
  businessDate: string
  amountCents: number
  category?: ExpenseCategory
}

function cashFields(paymentMethod: PaymentMethod, totalCents: number) {
  const isCash = paymentMethod === PAYMENT_METHOD.cash
  return { cashReceivedCents: isCash ? totalCents : null, changeCents: isCash ? 0 : null }
}

// Inserts valid rows straight into D1 through Drizzle, as sync (#8) would leave them.
export async function createSalesFixtures() {
  const db = testDatabase()
  const deviceId = crypto.randomUUID()
  let folioSeq = 0
  await db
    .insert(device)
    .values({ id: deviceId, code: "A", label: "Mostrador", createdAt: CREATED_AT_MS })

  return {
    deviceId,

    async addOrder(fixture: OrderFixture): Promise<string> {
      const id = crypto.randomUUID()
      const channel = fixture.channel ?? CHANNEL.counter
      const paymentMethod = fixture.paymentMethod ?? PAYMENT_METHOD.cash
      const totalCents = fixture.lines.reduce(
        (sum, line) => sum + line.unitPriceCents * line.quantity,
        0,
      )
      const soldAt = fixture.soldAt ?? Date.parse(`${fixture.businessDate}${MIDDAY_SUFFIX}`)
      folioSeq += 1
      await db.batch([
        db.insert(order).values({
          id,
          deviceId,
          folioSeq,
          folio: `A-${folioSeq}`,
          businessDate: fixture.businessDate,
          channel,
          paymentMethod,
          totalCents,
          ...cashFields(paymentMethod, totalCents),
          soldAt,
          receivedAt: soldAt,
          payloadHash: FIXTURE_HASH,
        }),
        db.insert(orderItem).values(
          fixture.lines.map((line, index) => ({
            orderId: id,
            lineNumber: index + 1,
            variantId: line.variantId,
            // Reports read the current catalog names, never these snapshots.
            productName: line.variantId,
            variantLabel: line.variantId,
            quantity: line.quantity,
            unitPriceCents: line.unitPriceCents,
            lineTotalCents: line.unitPriceCents * line.quantity,
            unitCostCents: line.unitCostCents ?? null,
          })),
        ),
      ])
      return id
    },

    async voidOrder(orderId: string): Promise<void> {
      await db
        .update(order)
        .set({ voidedAt: CREATED_AT_MS, voidReason: VOID_REASON })
        .where(eq(order.id, orderId))
    },

    async addExpense(fixture: ExpenseFixture): Promise<string> {
      const id = crypto.randomUUID()
      await db.insert(expense).values({
        id,
        deviceId,
        category: fixture.category ?? EXPENSE_CATEGORY.supplies,
        amountCents: fixture.amountCents,
        description: "Compra",
        spentAt: Date.parse(`${fixture.businessDate}${MIDDAY_SUFFIX}`),
        businessDate: fixture.businessDate,
        payloadHash: FIXTURE_HASH,
        createdAt: CREATED_AT_MS,
        updatedAt: CREATED_AT_MS,
      })
      return id
    },

    async deleteExpense(expenseId: string): Promise<void> {
      await db.update(expense).set({ deletedAt: CREATED_AT_MS }).where(eq(expense.id, expenseId))
    },

    async setCatalogCost(variantId: string, costCents: number): Promise<void> {
      await db
        .update(variant)
        .set({ estimatedCostCents: costCents, costSource: COST_SOURCE.manual })
        .where(eq(variant.id, variantId))
    },
  }
}

export type SalesFixtures = Awaited<ReturnType<typeof createSalesFixtures>>

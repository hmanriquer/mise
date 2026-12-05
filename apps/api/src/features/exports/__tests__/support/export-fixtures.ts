import { env } from "cloudflare:workers"
import {
  CHANNEL,
  type Channel,
  createUuidV7,
  EXPENSE_CATEGORY,
  type ExpenseCategory,
  formatFolio,
  PAYMENT_METHOD,
  type PaymentMethod,
} from "@workspace/contracts"
import { createDatabase, device, eq, expense, order, orderItem } from "@workspace/db"

const DEVICE_CODE = "A"
const CREATED_AT_MS = Date.parse("2026-11-01T18:00:00.000Z")
// Midday in Mexico City, so the business date never depends on the hour.
const MIDDAY_SUFFIX = "T18:00:00.000Z"
const FIXTURE_HASH = "fixture-hash"
const MS_PER_MINUTE = 60_000

export type LineSpec = {
  variantId: string
  productName: string
  variantLabel: string
  quantity: number
  unitPriceCents: number
  unitCostCents?: number
}

export type OrderSpec = {
  businessDate: string
  lines: LineSpec[]
  soldAt?: number
  channel?: Channel
  paymentMethod?: PaymentMethod
  customerName?: string
  externalRef?: string
}

export type ExpenseSpec = {
  businessDate: string
  amountCents: number
  description?: string
  supplier?: string
  category?: ExpenseCategory
}

function middayOf(businessDate: string): number {
  return Date.parse(`${businessDate}${MIDDAY_SUFFIX}`)
}

// Valid rows straight into D1, as sync leaves them. Needs the seeded menu for the variants.
export async function createExportFixtures() {
  const db = createDatabase(env.DB)
  const deviceId = crypto.randomUUID()
  let folioSeq = 0
  await db
    .insert(device)
    .values({ id: deviceId, code: DEVICE_CODE, label: "Mostrador", createdAt: CREATED_AT_MS })

  return {
    deviceId,

    // One minute apart, with UUIDv7 ids as sync stores them, so id order is sale order.
    async addOrder(spec: OrderSpec): Promise<string> {
      folioSeq += 1
      const soldAt = spec.soldAt ?? middayOf(spec.businessDate) + folioSeq * MS_PER_MINUTE
      const id = createUuidV7(soldAt)
      const paymentMethod = spec.paymentMethod ?? PAYMENT_METHOD.cash
      const isCash = paymentMethod === PAYMENT_METHOD.cash
      const totalCents = spec.lines.reduce((sum, l) => sum + l.unitPriceCents * l.quantity, 0)
      await db.batch([
        db.insert(order).values({
          id,
          deviceId,
          folioSeq,
          folio: formatFolio(DEVICE_CODE, folioSeq),
          businessDate: spec.businessDate,
          channel: spec.channel ?? CHANNEL.counter,
          paymentMethod,
          totalCents,
          cashReceivedCents: isCash ? totalCents : null,
          changeCents: isCash ? 0 : null,
          customerName: spec.customerName ?? null,
          externalRef: spec.externalRef ?? null,
          soldAt,
          receivedAt: soldAt,
          payloadHash: FIXTURE_HASH,
        }),
        db.insert(orderItem).values(
          spec.lines.map((line, index) => ({
            ...line,
            orderId: id,
            lineNumber: index + 1,
            lineTotalCents: line.unitPriceCents * line.quantity,
            unitCostCents: line.unitCostCents ?? null,
          })),
        ),
      ])
      return id
    },

    async voidOrder(orderId: string, reason: string): Promise<void> {
      await db
        .update(order)
        .set({ voidedAt: CREATED_AT_MS, voidReason: reason })
        .where(eq(order.id, orderId))
    },

    async addExpense(spec: ExpenseSpec): Promise<string> {
      const id = crypto.randomUUID()
      await db.insert(expense).values({
        id,
        deviceId,
        category: spec.category ?? EXPENSE_CATEGORY.supplies,
        amountCents: spec.amountCents,
        description: spec.description ?? "Compra",
        supplier: spec.supplier ?? null,
        spentAt: middayOf(spec.businessDate),
        businessDate: spec.businessDate,
        payloadHash: FIXTURE_HASH,
        createdAt: CREATED_AT_MS,
        updatedAt: CREATED_AT_MS,
      })
      return id
    },

    async deleteExpense(expenseId: string): Promise<void> {
      await db.update(expense).set({ deletedAt: CREATED_AT_MS }).where(eq(expense.id, expenseId))
    },
  }
}

export type ExportFixtures = Awaited<ReturnType<typeof createExportFixtures>>

import { CHANNEL, EXPENSE_CATEGORY, PAYMENT_METHOD } from "@workspace/contracts"
import type { SalesFixtures } from "./sales-fixtures"

export const SENCILLA_QUESO = "banderilla-sencilla-queso"
export const PAPAS_FRANCESA = "papas-a-la-francesa"
export const PAPAS_PREPARADAS = "papas-preparadas"
export const REFRESCO = "refresco"
export const MALTEADA = "malteada"
export const PAPAS_CATALOG_COST_CENTS = 2000

// The week of Monday 2026-11-16 to Sunday 2026-11-22, with one order and expense on each
// side of it, a voided order and a deleted expense.
//   Mon 16  cash      2 × Sencilla · Queso $40, snapshot cost $15 → $80, cost $30
//   Wed 18  terminal  1 × Papas a la francesa $45, no snapshot, catalog cost $20
//   Fri 20  DiDi      1 × Refresco $30, no cost anywhere
//   Fri 20  cash      1 × Malteada $50, voided
//   Thu 12 (week before) 1 × Papas preparadas $60, no cost
//   Mon 23 (week after)  1 × Papas a la francesa $45, catalog cost $20
// Expenses: supplies $182 (Mon 16), packaging $48 (Wed 18), utilities $42 (Fri 20),
// supplies $99.99 deleted (Thu 19), supplies $50 (Tue 10, week before).
export async function seedWeek(fixtures: SalesFixtures): Promise<void> {
  await fixtures.setCatalogCost(PAPAS_FRANCESA, PAPAS_CATALOG_COST_CENTS)
  await fixtures.addOrder({
    businessDate: "2026-11-16",
    lines: [{ variantId: SENCILLA_QUESO, quantity: 2, unitPriceCents: 4000, unitCostCents: 1500 }],
  })
  await fixtures.addOrder({
    businessDate: "2026-11-18",
    paymentMethod: PAYMENT_METHOD.cardTerminal,
    lines: [{ variantId: PAPAS_FRANCESA, quantity: 1, unitPriceCents: 4500 }],
  })
  await fixtures.addOrder({
    businessDate: "2026-11-20",
    channel: CHANNEL.didiFood,
    paymentMethod: PAYMENT_METHOD.didiFood,
    lines: [{ variantId: REFRESCO, quantity: 1, unitPriceCents: 3000 }],
  })
  const voided = await fixtures.addOrder({
    businessDate: "2026-11-20",
    lines: [{ variantId: MALTEADA, quantity: 1, unitPriceCents: 5000, unitCostCents: 2000 }],
  })
  await fixtures.voidOrder(voided)
  await fixtures.addOrder({
    businessDate: "2026-11-12",
    lines: [{ variantId: PAPAS_PREPARADAS, quantity: 1, unitPriceCents: 6000 }],
  })
  await fixtures.addOrder({
    businessDate: "2026-11-23",
    lines: [{ variantId: PAPAS_FRANCESA, quantity: 1, unitPriceCents: 4500 }],
  })
  await fixtures.addExpense({ businessDate: "2026-11-16", amountCents: 18_200 })
  await fixtures.addExpense({
    businessDate: "2026-11-18",
    amountCents: 4800,
    category: EXPENSE_CATEGORY.packaging,
  })
  await fixtures.addExpense({
    businessDate: "2026-11-20",
    amountCents: 4200,
    category: EXPENSE_CATEGORY.utilities,
  })
  const deleted = await fixtures.addExpense({ businessDate: "2026-11-19", amountCents: 9999 })
  await fixtures.deleteExpense(deleted)
  await fixtures.addExpense({ businessDate: "2026-11-10", amountCents: 5000 })
}

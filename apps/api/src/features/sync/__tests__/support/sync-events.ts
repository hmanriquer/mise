import {
  CHANNEL,
  computePayloadHash,
  createUuidV7,
  EXPENSE_CATEGORY,
  type ExpenseCreatedEvent,
  type OrderCreatedEvent,
  type OrderVoidedEvent,
  PAYMENT_METHOD,
  SYNC_EVENT_TYPE,
  toBusinessDate,
} from "@workspace/contracts"

type Unsealed<T> = Omit<T, "payloadHash">

// Computes the real hash with the shared contracts function, as the client does.
export async function seal<T extends { payloadHash: string }>(event: Unsealed<T>): Promise<T> {
  const payloadHash = await computePayloadHash(event)
  return { ...event, payloadHash } as T
}

// Re-hashes an event after a test changed it, so only the business rules can catch it.
export function reseal<T extends { payloadHash: string }>(event: T): Promise<T> {
  return seal<T>(event)
}

export const COREANA_QUESO = {
  variantId: "banderilla-coreana-queso",
  productName: "Banderilla",
  variantLabel: "Coreana · Queso",
  counterPriceCents: 5500,
}
const REFRESCO = { variantId: "refresco", productName: "Refresco", variantLabel: "Refresco" }
const REFRESCO_PRICE_CENTS = 3000

// Two Coreana · Queso and one Refresco at today's counter prices, paid with $200 cash.
export function orderEvent(
  base: { deviceId: string; folioSeq: number },
  overrides: Partial<Unsealed<OrderCreatedEvent>> = {},
): Promise<OrderCreatedEvent> {
  const soldAt = overrides.soldAt ?? Date.now()
  return seal<OrderCreatedEvent>({
    type: SYNC_EVENT_TYPE.orderCreated,
    id: createUuidV7(Date.now()),
    deviceId: base.deviceId,
    folioSeq: base.folioSeq,
    businessDate: toBusinessDate(soldAt),
    channel: CHANNEL.counter,
    paymentMethod: PAYMENT_METHOD.cash,
    items: [
      {
        variantId: COREANA_QUESO.variantId,
        productName: COREANA_QUESO.productName,
        variantLabel: COREANA_QUESO.variantLabel,
        quantity: 2,
        unitPriceCents: COREANA_QUESO.counterPriceCents,
        lineTotalCents: COREANA_QUESO.counterPriceCents * 2,
        unitCostCents: null,
        note: null,
      },
      {
        ...REFRESCO,
        quantity: 1,
        unitPriceCents: REFRESCO_PRICE_CENTS,
        lineTotalCents: REFRESCO_PRICE_CENTS,
        unitCostCents: null,
        note: null,
      },
    ],
    totalCents: 14000,
    estimatedCostCents: null,
    cashReceivedCents: 20000,
    changeCents: 6000,
    externalRef: null,
    customerName: null,
    note: null,
    soldAt,
    ...overrides,
  })
}

export function voidEvent(
  base: { deviceId: string; orderId: string },
  overrides: Partial<Unsealed<OrderVoidedEvent>> = {},
): Promise<OrderVoidedEvent> {
  return seal<OrderVoidedEvent>({
    type: SYNC_EVENT_TYPE.orderVoided,
    id: createUuidV7(Date.now()),
    deviceId: base.deviceId,
    orderId: base.orderId,
    reason: "Cliente canceló",
    voidedAt: Date.now(),
    ...overrides,
  })
}

export function expenseEvent(
  base: { deviceId: string },
  overrides: Partial<Unsealed<ExpenseCreatedEvent>> = {},
): Promise<ExpenseCreatedEvent> {
  const spentAt = overrides.spentAt ?? Date.now()
  return seal<ExpenseCreatedEvent>({
    type: SYNC_EVENT_TYPE.expenseCreated,
    id: createUuidV7(Date.now()),
    deviceId: base.deviceId,
    category: EXPENSE_CATEGORY.supplies,
    amountCents: 25000,
    description: "Salchichas",
    supplier: "Costco",
    spentAt,
    businessDate: toBusinessDate(spentAt),
    ...overrides,
  })
}

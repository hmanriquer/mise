import {
  CHANNEL,
  createUuidV7,
  EXPENSE_CATEGORY,
  type OrderItemSnapshot,
  PAYMENT_METHOD,
  type SyncEvent,
} from "@workspace/contracts"
import type { DeviceRecord } from "../../types/device-state"
import type { ExpenseDraft, IdGenerator, OrderDraft } from "../../types/drafts"
import type { OutboxEntry } from "../../types/outbox-entry"

// Friday 20 November 2026, 21:48 in Mexico City (already Saturday in UTC).
export const FRIDAY_EVENING = Date.parse("2026-11-21T03:48:00.000Z")
export const FRIDAY = "2026-11-20"
export const SATURDAY = "2026-11-21"
export const DEVICE: DeviceRecord = { id: "device-a", code: "A", label: "Mostrador" }

export function buildItem(overrides: Partial<OrderItemSnapshot> = {}): OrderItemSnapshot {
  return {
    variantId: "banderilla-sencilla-queso",
    productName: "Banderilla",
    variantLabel: "Sencilla · Queso",
    quantity: 1,
    unitPriceCents: 4000,
    lineTotalCents: 4000,
    unitCostCents: null,
    note: null,
    ...overrides,
  }
}

// One Sencilla · Queso paid by card at the counter.
export function buildOrderDraft(overrides: Partial<OrderDraft> = {}): OrderDraft {
  return {
    channel: CHANNEL.counter,
    paymentMethod: PAYMENT_METHOD.cardTerminal,
    items: [buildItem()],
    totalCents: 4000,
    estimatedCostCents: null,
    cashReceivedCents: null,
    changeCents: null,
    externalRef: null,
    customerName: null,
    note: null,
    soldAt: FRIDAY_EVENING,
    ...overrides,
  }
}

export function buildExpenseDraft(overrides: Partial<ExpenseDraft> = {}): ExpenseDraft {
  return {
    category: EXPENSE_CATEGORY.supplies,
    amountCents: 25000,
    description: "Salchichas",
    supplier: null,
    spentAt: FRIDAY_EVENING,
    ...overrides,
  }
}

// Increasing ids from a fixed clock, so the outbox order is predictable.
export function sequentialIds(): IdGenerator {
  let offsetMs = 0
  return { next: (epochMs) => createUuidV7(epochMs + offsetMs++) }
}

export function waitingEntryOf(event: SyncEvent, folio: string | null = null): OutboxEntry {
  return { id: event.id, event, folio, attention: null }
}

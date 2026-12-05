import { render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import {
  CHANNEL,
  type Channel,
  formatFolio,
  type OrderCreatedEvent,
  SYNC_EVENT_TYPE,
} from "@workspace/contracts"
import { vi } from "vitest"
import { CartProvider, createCartStore, type PricedCart } from "@/features/selling"
import { ClockProvider } from "@/features/shared"
import type { EnqueuedOrder, OrderDraft } from "@/features/sync"
import { fixedClock } from "@/test/fakes"
import { CheckoutDialogView } from "../../components/checkout-dialog"
import { CHECKOUT_COPY } from "../../constants/copy"
import type { CheckoutPorts } from "../../types/checkout-ports"
import { buildMockCart, SOLD_AT, SOLD_ON } from "./checkout-fixtures"

const DEVICE_CODE = "A"
export const NEXT_FOLIO_SEQ = 42
export const NEXT_FOLIO = formatFolio(DEVICE_CODE, NEXT_FOLIO_SEQ)

// What the real outbox returns: the draft sealed with its identity, folio and business date.
export function enqueued(draft: OrderDraft): EnqueuedOrder {
  const event: OrderCreatedEvent = {
    ...draft,
    type: SYNC_EVENT_TYPE.orderCreated,
    id: "0193a8f0-5c00-7000-8000-000000000001",
    deviceId: "device-a",
    payloadHash: "0".repeat(64),
    folioSeq: NEXT_FOLIO_SEQ,
    businessDate: SOLD_ON,
  }
  return { event, folio: NEXT_FOLIO }
}

interface RenderCheckoutOptions {
  channel?: Channel
  cart?: PricedCart
  recordSale?: CheckoutPorts["recordSale"]
  printTickets?: CheckoutPorts["printTickets"]
}

// The open dialog over a cart store that holds the same lines; every call starts from scratch.
export function renderCheckout(options: RenderCheckoutOptions = {}) {
  const user = userEvent.setup()
  const cart = options.cart ?? buildMockCart(options.channel ?? CHANNEL.counter)
  const cartStore = createCartStore({
    channel: cart.channel,
    lines: cart.lines.map(({ lineId, variantId, quantity, note }) => ({
      id: lineId,
      variantId,
      quantity,
      note,
    })),
    nextLineNumber: cart.lines.length + 1,
  })
  const ports = {
    recordSale: vi.fn<CheckoutPorts["recordSale"]>(
      options.recordSale ?? (async (draft) => enqueued(draft)),
    ),
    printTickets: vi.fn<CheckoutPorts["printTickets"]>(
      options.printTickets ?? (async () => undefined),
    ),
  }
  const onOpenChange = vi.fn()
  render(
    <CartProvider value={cartStore}>
      <ClockProvider value={fixedClock(SOLD_AT)}>
        <CheckoutDialogView open onOpenChange={onOpenChange} cart={cart} ports={ports} />
      </ClockProvider>
    </CartProvider>,
  )
  return { user, ports, cartStore, onOpenChange }
}

export function paymentMethods() {
  const group = screen.getByRole("group", { name: CHECKOUT_COPY.payment.label })
  return within(group).getAllByRole("button")
}

export function confirmButton(channel: Channel) {
  return screen.getByRole("button", { name: CHECKOUT_COPY.channels[channel].confirm })
}

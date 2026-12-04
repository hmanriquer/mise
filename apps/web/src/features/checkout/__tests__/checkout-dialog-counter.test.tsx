import { screen } from "@testing-library/react"
import { CHANNEL, formatMxn, PAYMENT_METHOD, toCents } from "@workspace/contracts"
import { describe, expect, it } from "vitest"
import { PAYMENT_METHOD_LABELS } from "@/features/shared"
import { DeviceNotRegisteredError, type EnqueuedOrder } from "@/features/sync"
import { CHECKOUT_COPY } from "../constants/copy"
import {
  confirmButton,
  enqueued,
  NEXT_FOLIO,
  paymentMethods,
  renderCheckout,
} from "./support/render-checkout"

const COUNTER = CHANNEL.counter
const CASH = CHECKOUT_COPY.cash

function receivedInput() {
  return screen.getByLabelText(CASH.received)
}

describe("Checkout at the counter", () => {
  it("offers only Efectivo (pressed) and Terminal propia, with no DiDi record", () => {
    renderCheckout()

    expect(
      screen.getByRole("heading", { name: CHECKOUT_COPY.channels[COUNTER].title }),
    ).toBeVisible()
    expect(paymentMethods().map((button) => button.textContent)).toEqual([
      PAYMENT_METHOD_LABELS[PAYMENT_METHOD.cash],
      PAYMENT_METHOD_LABELS[PAYMENT_METHOD.cardTerminal],
    ])
    expect(paymentMethods()[0]).toHaveAttribute("aria-pressed", "true")
    expect(screen.queryByText(CHECKOUT_COPY.manualRecord.title)).not.toBeInTheDocument()
    expect(screen.queryByLabelText(CHECKOUT_COPY.details.externalRef)).not.toBeInTheDocument()
  })

  it("shows $15.00 change for $100 received on an $85 total", async () => {
    const { user } = renderCheckout()

    await user.click(screen.getByRole("button", { name: CASH.quickAmount(100) }))

    expect(receivedInput()).toHaveValue("100.00")
    expect(screen.getByRole("status", { name: CASH.change })).toHaveTextContent(
      formatMxn(toCents(15)),
    )
    expect(confirmButton(COUNTER)).toBeEnabled()
  })

  it("blocks confirm while $80 received does not cover $85", async () => {
    const { user } = renderCheckout()

    await user.type(receivedInput(), "80")

    expect(screen.getByRole("status", { name: CASH.missing })).toHaveTextContent(
      formatMxn(toCents(5)),
    )
    expect(confirmButton(COUNTER)).toBeDisabled()
    await user.click(screen.getByRole("button", { name: CASH.exact }))
    expect(confirmButton(COUNTER)).toBeEnabled()
  })

  it("records the sale, empties the cart, shows the folio and then prints", async () => {
    const { user, ports, cartStore } = renderCheckout()

    await user.type(receivedInput(), "100")
    await user.type(screen.getByLabelText(CHECKOUT_COPY.details.customerName), "Ana")
    await user.click(confirmButton(COUNTER))

    expect(
      await screen.findByRole("status", { name: CHECKOUT_COPY.done.folioLabel }),
    ).toHaveTextContent(NEXT_FOLIO)
    expect(ports.recordSale).toHaveBeenCalledTimes(1)
    expect(ports.recordSale.mock.calls[0]?.[0]).toMatchObject({
      channel: COUNTER,
      paymentMethod: PAYMENT_METHOD.cash,
      totalCents: toCents(85),
      cashReceivedCents: toCents(100),
      changeCents: toCents(15),
      customerName: "Ana",
      externalRef: null,
    })
    expect(cartStore.getState().cart.lines).toEqual([])
    expect(ports.printTickets).toHaveBeenCalledWith(expect.objectContaining({ folio: NEXT_FOLIO }))
    expect(screen.getByRole("button", { name: CHECKOUT_COPY.done.newOrder })).toBeVisible()
  })

  it("needs no received amount for Terminal propia", async () => {
    const { user, ports } = renderCheckout()

    await user.click(
      screen.getByRole("button", { name: PAYMENT_METHOD_LABELS[PAYMENT_METHOD.cardTerminal] }),
    )
    expect(screen.queryByLabelText(CASH.received)).not.toBeInTheDocument()
    await user.click(confirmButton(COUNTER))

    await screen.findByText(CHECKOUT_COPY.done.title)
    expect(ports.recordSale.mock.calls[0]?.[0]).toMatchObject({
      paymentMethod: PAYMENT_METHOD.cardTerminal,
      cashReceivedCents: null,
      changeCents: null,
    })
  })

  it("creates exactly one order on a double tap, with confirm disabled while saving", async () => {
    let finish: (order: EnqueuedOrder) => void = () => undefined
    const { user, ports } = renderCheckout({
      recordSale: () => new Promise<EnqueuedOrder>((resolve) => (finish = resolve)),
    })
    await user.click(screen.getByRole("button", { name: CASH.exact }))

    await user.dblClick(confirmButton(COUNTER))

    expect(confirmButton(COUNTER)).toBeDisabled()
    expect(ports.recordSale).toHaveBeenCalledTimes(1)
    const [draft] = ports.recordSale.mock.calls[0] ?? []
    expect(draft).toBeDefined()
    if (draft !== undefined) {
      finish(enqueued(draft))
    }
    await screen.findByText(CHECKOUT_COPY.done.title)
    expect(ports.recordSale).toHaveBeenCalledTimes(1)
  })

  it("never waits for the printer to show the sale as done", async () => {
    const { user } = renderCheckout({ printTickets: () => new Promise(() => undefined) })

    await user.click(screen.getByRole("button", { name: CASH.exact }))
    await user.click(confirmButton(COUNTER))

    expect(await screen.findByText(CHECKOUT_COPY.done.title)).toBeVisible()
  })

  it("explains an unregistered device and keeps the cart for another try", async () => {
    const { user, cartStore } = renderCheckout({
      recordSale: async () => {
        throw new DeviceNotRegisteredError()
      },
    })

    await user.click(screen.getByRole("button", { name: CASH.exact }))
    await user.click(confirmButton(COUNTER))

    expect(await screen.findByText(CHECKOUT_COPY.failure.deviceNotRegistered)).toBeVisible()
    expect(cartStore.getState().cart.lines).toHaveLength(2)
    expect(confirmButton(COUNTER)).toBeEnabled()
  })
})

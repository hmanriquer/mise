import { screen } from "@testing-library/react"
import { CHANNEL, PAYMENT_METHOD, toCents } from "@workspace/contracts"
import { describe, expect, it } from "vitest"
import { buildKitchenTicket, DEFAULT_TICKET_PROFILE, selectOrderTickets } from "@/features/printing"
import { PAYMENT_METHOD_LABELS } from "@/features/shared"
import { CHECKOUT_COPY } from "../constants/copy"
import {
  confirmButton,
  NEXT_FOLIO,
  paymentMethods,
  renderCheckout,
} from "./support/render-checkout"

const DIDI = CHANNEL.didiFood

describe("Checkout of a DiDi Food order (manual record)", () => {
  it("fixes the method to DiDi Food and shows the Registro manual alert", () => {
    renderCheckout({ channel: DIDI })

    expect(screen.getByRole("heading", { name: CHECKOUT_COPY.channels[DIDI].title })).toBeVisible()
    expect(paymentMethods().map((button) => button.textContent)).toEqual([
      PAYMENT_METHOD_LABELS[PAYMENT_METHOD.didiFood],
    ])
    expect(paymentMethods()[0]).toHaveAttribute("aria-pressed", "true")
    const alert = screen.getByRole("alert")
    expect(alert).toHaveTextContent(CHECKOUT_COPY.manualRecord.title)
    expect(alert).toHaveTextContent(CHECKOUT_COPY.manualRecord.description)
    expect(screen.getByText(CHECKOUT_COPY.channels[DIDI].description)).toBeVisible()
  })

  it("has no cash, received amount or change", () => {
    renderCheckout({ channel: DIDI })

    expect(screen.queryByLabelText(CHECKOUT_COPY.cash.received)).not.toBeInTheDocument()
    expect(screen.queryByRole("button", { name: CHECKOUT_COPY.cash.exact })).not.toBeInTheDocument()
    expect(
      screen.queryByRole("status", { name: CHECKOUT_COPY.cash.change }),
    ).not.toBeInTheDocument()
    expect(
      screen.queryByRole("button", { name: PAYMENT_METHOD_LABELS[PAYMENT_METHOD.cash] }),
    ).not.toBeInTheDocument()
  })

  it("keeps the DiDi method when its only option is tapped again", async () => {
    const { user } = renderCheckout({ channel: DIDI })
    const [didiFood] = paymentMethods()

    if (didiFood !== undefined) {
      await user.click(didiFood)
    }

    expect(paymentMethods()[0]).toHaveAttribute("aria-pressed", "true")
    expect(confirmButton(DIDI)).toBeEnabled()
  })

  it("accepts an empty Folio DiDi and prints the kitchen ticket only", async () => {
    const { user, ports } = renderCheckout({ channel: DIDI })

    expect(screen.getByLabelText(CHECKOUT_COPY.details.externalRef)).toHaveValue("")
    await user.click(confirmButton(DIDI))

    expect(
      await screen.findByRole("status", { name: CHECKOUT_COPY.done.folioLabel }),
    ).toHaveTextContent(NEXT_FOLIO)
    expect(ports.recordSale.mock.calls[0]?.[0]).toMatchObject({
      channel: DIDI,
      paymentMethod: PAYMENT_METHOD.didiFood,
      totalCents: toCents(85),
      cashReceivedCents: null,
      changeCents: null,
      externalRef: null,
    })
    const [order] = ports.printTickets.mock.calls[0] ?? []
    expect(order).toMatchObject({ channel: DIDI, folio: NEXT_FOLIO })
    // Even with the customer ticket switched on, a DiDi order prints the comanda alone.
    const profile = { ...DEFAULT_TICKET_PROFILE, printCustomerTicket: true }
    if (order !== undefined) {
      expect(selectOrderTickets(order, profile)).toEqual([buildKitchenTicket(order)])
    }
  })

  it("stores the Folio DiDi when the owner types it", async () => {
    const { user, ports } = renderCheckout({ channel: DIDI })

    await user.type(screen.getByLabelText(CHECKOUT_COPY.details.externalRef), "45821")
    await user.click(confirmButton(DIDI))

    await screen.findByText(CHECKOUT_COPY.done.title)
    expect(ports.recordSale.mock.calls[0]?.[0]).toMatchObject({ externalRef: "45821" })
  })
})

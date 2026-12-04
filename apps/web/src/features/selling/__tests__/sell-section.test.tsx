import { screen, waitFor } from "@testing-library/react"
import { formatMxn, toCents } from "@workspace/contracts"
import { describe, expect, it, vi } from "vitest"
import { SHELL_LAYOUT } from "@/features/shared"
import { SELL_COPY } from "../constants/copy"
import {
  cartRegion,
  checkoutButton,
  pricedOption,
  productTile,
  renderSell,
} from "./support/render-sell"

const TABLET = { shellLayout: SHELL_LAYOUT.tablet }

describe("SellSection", () => {
  it("shows the full grid on Todas with 'Desde $15.00' for the banderilla and an empty cart", async () => {
    await renderSell()

    expect(await productTile("Banderilla")).toHaveAccessibleName(
      `Banderilla ${SELL_COPY.startingPrice(formatMxn(toCents(15)))}`,
    )
    expect(screen.getByRole("tab", { name: SELL_COPY.categories.all })).toHaveAttribute(
      "aria-selected",
      "true",
    )
    expect(await productTile("Malteada")).toBeVisible()
    expect(cartRegion().getByText(SELL_COPY.cart.empty)).toBeVisible()
    expect(checkoutButton(SELL_COPY.cta.counter(formatMxn(0)))).toBeDisabled()
  })

  it("adds a banderilla in 3 taps on the tablet: tile, Sabor, Relleno", async () => {
    const { user } = await renderSell(TABLET)

    await user.click(await productTile("Banderilla"))
    await user.click(await screen.findByRole("button", { name: "Coreana" }))
    await user.click(pricedOption("Queso", 55))

    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument())
    const cart = cartRegion()
    expect(cart.getByText("Coreana · Queso")).toBeVisible()
    expect(cart.getByText(SELL_COPY.cart.summary("Mostrador", 1))).toBeVisible()
    expect(checkoutButton(SELL_COPY.cta.counter(formatMxn(toCents(55))))).toBeEnabled()
  })

  it("prices every Relleno for the chosen Sabor", async () => {
    const { user } = await renderSell()

    await user.click(await productTile("Banderilla"))
    await user.click(await screen.findByRole("button", { name: "Coreana" }))

    for (const [relleno, pesos] of [
      ["Mini Salchicha", 30],
      ["Mini Queso", 37],
      ["Salchicha", 40],
      ["Combinada", 47],
      ["Queso", 55],
    ] as const) {
      expect(pricedOption(relleno, pesos)).toBeVisible()
    }
  })

  it("adds a single-variant product on one tap and builds a mixed cart", async () => {
    const { user } = await renderSell()

    await user.click(await productTile("Banderilla"))
    await user.click(await screen.findByRole("button", { name: "Sencilla" }))
    await user.click(pricedOption("Queso", 40))
    await user.click(await productTile("Papas a la francesa"))
    await user.click(await productTile("Papas a la francesa"))

    const cart = cartRegion()
    expect(cart.getByText(SELL_COPY.cart.summary("Mostrador", 3))).toBeVisible()
    expect(
      cart.getByRole("status", { name: SELL_COPY.cart.quantity("Papas a la francesa") }),
    ).toHaveTextContent("2")
    expect(checkoutButton(SELL_COPY.cta.counter(formatMxn(toCents(130))))).toBeEnabled()
  })

  it("changes quantities, keeps a line note and removes lines", async () => {
    const { user, cart: store } = await renderSell()
    const line = "Papas a la francesa"

    await user.click(await productTile(line))
    const cart = cartRegion()
    await user.click(cart.getByRole("button", { name: SELL_COPY.cart.increment(line) }))
    await user.click(cart.getByRole("button", { name: SELL_COPY.cart.toggleNote(line) }))
    await user.type(cart.getByRole("textbox", { name: SELL_COPY.cart.toggleNote(line) }), "sin sal")

    expect(store.getState().cart.lines[0]).toMatchObject({ quantity: 2, note: "sin sal" })
    await user.click(cart.getByRole("button", { name: SELL_COPY.cart.decrement(line) }))
    expect(cart.getByRole("button", { name: SELL_COPY.cart.decrement(line) })).toBeDisabled()
    await user.click(cart.getByRole("button", { name: SELL_COPY.cart.remove(line) }))
    expect(cart.getByText(SELL_COPY.cart.empty)).toBeVisible()
  })

  it("hands the priced cart to the checkout slot when the CTA is tapped", async () => {
    const checkout = vi.fn(() => null)
    const { user } = await renderSell({ checkout })

    await user.click(await productTile("Refresco"))
    await user.click(checkoutButton(SELL_COPY.cta.counter(formatMxn(toCents(30)))))

    expect(checkout).toHaveBeenLastCalledWith(
      expect.objectContaining({
        open: true,
        cart: expect.objectContaining({ totalCents: toCents(30), itemCount: 1 }),
      }),
    )
  })

  it("asks to connect once when this device never stored a catalog", async () => {
    await renderSell({ catalog: null })

    expect(await screen.findByText(SELL_COPY.catalogMissing.title)).toBeVisible()
  })
})

import { screen, waitFor, within } from "@testing-library/react"
import { formatMxn, toCents } from "@workspace/contracts"
import { describe, expect, it } from "vitest"
import { SELL_COPY } from "../constants/copy"
import { buildMenuCatalog, MENU_IDS, type MenuOptions } from "./support/menu-catalog"
import {
  cartRegion,
  checkoutButton,
  pricedOption,
  productTile,
  renderSell,
} from "./support/render-sell"

const COUNTER = "Mostrador"
const DIDI = "DiDi Food"
const ALERT_TEXT = SELL_COPY.placeholderPrices.description

function channelButton(name: string) {
  return screen.getByRole("button", { name })
}

async function renderWithCoreanaAndPapas(options: MenuOptions = {}) {
  const rendered = await renderSell({ catalog: buildMenuCatalog(options) })
  const { user } = rendered
  await user.click(await productTile("Banderilla"))
  await user.click(await screen.findByRole("button", { name: "Coreana" }))
  await user.click(pricedOption("Queso", 55))
  await user.click(await productTile("Papas a la francesa"))
  return rendered
}

describe("Vender channels", () => {
  it("starts on Mostrador without the example-prices alert", async () => {
    await renderSell()

    expect(channelButton(COUNTER)).toHaveAttribute("aria-pressed", "true")
    expect(screen.queryByText(ALERT_TEXT)).not.toBeInTheDocument()
  })

  it("switches an empty cart to DiDi Food at once and shows the alert while prices are examples", async () => {
    const { user } = await renderSell()

    await user.click(channelButton(DIDI))

    expect(channelButton(DIDI)).toHaveAttribute("aria-pressed", "true")
    expect(screen.getByRole("alert")).toHaveTextContent(ALERT_TEXT)
    expect(cartRegion().getByText(SELL_COPY.cart.summary(DIDI, 0))).toBeVisible()
  })

  it("hides the alert once every DiDi Food price is confirmed", async () => {
    const { user } = await renderSell({ catalog: buildMenuCatalog({ didiPlaceholders: false }) })

    await user.click(channelButton(DIDI))

    expect(cartRegion().getByText(SELL_COPY.cart.summary(DIDI, 0))).toBeVisible()
    expect(screen.queryByText(ALERT_TEXT)).not.toBeInTheDocument()
  })

  it("shows the DiDi Food placeholder for Coreana · Queso, equal to Mostrador", async () => {
    const { user } = await renderWithCoreanaAndPapas()

    await user.click(channelButton(DIDI))
    await user.click(
      await screen.findByRole("button", { name: SELL_COPY.channelSwitch.confirm(DIDI) }),
    )

    expect(checkoutButton(SELL_COPY.cta.didiFood(formatMxn(toCents(100))))).toBeEnabled()
  })

  it("reprices every line after confirmation and removes what DiDi Food does not sell", async () => {
    const { user, cart } = await renderWithCoreanaAndPapas({
      notOnDidi: [MENU_IDS.papasFrancesa],
      didiPrices: { [MENU_IDS.coreanaQueso]: 62 },
    })

    await user.click(channelButton(DIDI))
    const dialog = within(await screen.findByRole("alertdialog"))
    expect(
      dialog.getByText(SELL_COPY.channelSwitch.description(DIDI, formatMxn(toCents(62)))),
    ).toBeVisible()
    expect(dialog.getByRole("listitem")).toHaveTextContent("Papas a la francesa")
    await user.click(dialog.getByRole("button", { name: SELL_COPY.channelSwitch.confirm(DIDI) }))

    await waitFor(() => expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument())
    expect(cartRegion().getByText(SELL_COPY.cart.summary(DIDI, 1))).toBeVisible()
    expect(checkoutButton(SELL_COPY.cta.didiFood(formatMxn(toCents(62))))).toBeEnabled()
    expect(cart.getState().cart.lines.map((line) => line.variantId)).toEqual([
      MENU_IDS.coreanaQueso,
    ])
  })

  it("keeps the cart and the channel when the switch is cancelled", async () => {
    const { user } = await renderWithCoreanaAndPapas()

    await user.click(channelButton(DIDI))
    await user.click(await screen.findByRole("button", { name: SELL_COPY.channelSwitch.cancel }))

    await waitFor(() => expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument())
    expect(channelButton(COUNTER)).toHaveAttribute("aria-pressed", "true")
    expect(checkoutButton(SELL_COPY.cta.counter(formatMxn(toCents(100))))).toBeEnabled()
  })
})

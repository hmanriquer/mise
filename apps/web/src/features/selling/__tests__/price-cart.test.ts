import { CHANNEL, toCents } from "@workspace/contracts"
import { describe, expect, it } from "vitest"
import { toChannelCatalog } from "@/features/catalog"
import {
  addVariant,
  createEmptyCart,
  incrementLine,
  setLineNote,
} from "../helpers/cart-transitions"
import { priceCart } from "../helpers/price-cart"
import { toOrderItems } from "../helpers/to-order-items"
import { buildMenuCatalog, MENU_IDS, type MenuOptions } from "./support/menu-catalog"

function counterCatalog(options: MenuOptions = {}) {
  return toChannelCatalog(buildMenuCatalog(options), CHANNEL.counter)
}

function didiCatalog(options: MenuOptions = {}) {
  return toChannelCatalog(buildMenuCatalog(options), CHANNEL.didiFood)
}

const mixedCart = () =>
  [MENU_IDS.coreanaQueso, MENU_IDS.papasFrancesa, MENU_IDS.coreanaQueso].reduce(
    addVariant,
    createEmptyCart(),
  )

describe("priceCart", () => {
  it("prices Coreana · Queso at $55.00 on Mostrador", () => {
    const cart = addVariant(createEmptyCart(), MENU_IDS.coreanaQueso)

    const priced = priceCart(cart, counterCatalog(), CHANNEL.counter)

    expect(priced.lines).toEqual([
      {
        lineId: "line-1",
        variantId: MENU_IDS.coreanaQueso,
        productName: "Banderilla",
        variantLabel: "Coreana · Queso",
        quantity: 1,
        unitPriceCents: toCents(55),
        lineTotalCents: toCents(55),
        unitCostCents: null,
        note: "",
      },
    ])
    expect(priced.totalCents).toBe(toCents(55))
  })

  it("adds line totals and item counts in integer cents", () => {
    const priced = priceCart(
      incrementLine(mixedCart(), "line-2"),
      counterCatalog(),
      CHANNEL.counter,
    )

    expect(priced.lines.map((line) => line.lineTotalCents)).toEqual([toCents(110), toCents(90)])
    expect(priced.itemCount).toBe(4)
    expect(priced.totalCents).toBe(toCents(200))
    expect(priced.channel).toBe(CHANNEL.counter)
  })

  it("uses the DiDi Food placeholder, equal to the counter price", () => {
    const cart = addVariant(createEmptyCart(), MENU_IDS.coreanaQueso)

    const priced = priceCart(cart, didiCatalog(), CHANNEL.didiFood)

    expect(priced.lines[0]?.unitPriceCents).toBe(toCents(55))
    expect(priced.channel).toBe(CHANNEL.didiFood)
  })

  it("uses the confirmed DiDi Food list price", () => {
    const options = { didiPlaceholders: false, didiPrices: { [MENU_IDS.coreanaQueso]: 62 } }
    const cart = addVariant(createEmptyCart(), MENU_IDS.coreanaQueso)

    const priced = priceCart(cart, didiCatalog(options), CHANNEL.didiFood)

    expect(priced.totalCents).toBe(toCents(62))
  })

  it("reprices every line for another channel and reports the unsold ones", () => {
    const options = {
      notOnDidi: [MENU_IDS.papasFrancesa],
      didiPrices: { [MENU_IDS.coreanaQueso]: 60 },
    }

    const priced = priceCart(mixedCart(), didiCatalog(options), CHANNEL.didiFood)

    expect(priced.lines.map((line) => line.unitPriceCents)).toEqual([toCents(60)])
    expect(priced.unpricedLineIds).toEqual(["line-2"])
    expect(priced.totalCents).toBe(toCents(120))
  })

  it("prices an empty cart at zero", () => {
    expect(priceCart(createEmptyCart(), counterCatalog(), CHANNEL.counter)).toMatchObject({
      lines: [],
      itemCount: 0,
      totalCents: 0,
    })
  })
})

describe("toOrderItems", () => {
  it("shapes priced lines into order item snapshots with blank notes as null", () => {
    const cart = setLineNote(setLineNote(mixedCart(), "line-1", "  sin salsa "), "line-2", "   ")

    const items = toOrderItems(priceCart(cart, counterCatalog(), CHANNEL.counter))

    expect(items.map((item) => item.note)).toEqual(["sin salsa", null])
    expect(items[0]).not.toHaveProperty("lineId")
  })
})

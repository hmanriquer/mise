import { CHANNEL, toCents } from "@workspace/contracts"
import { describe, expect, it } from "vitest"
import { type ChannelProduct, toChannelCatalog } from "@/features/catalog"
import { buildCategoryTabs, tabForShortcutKey } from "../helpers/category-tabs"
import { findVariant, optionPriceCents, startingPriceCents } from "../helpers/variant-selection"
import { buildMenuCatalog, MENU_IDS } from "./support/menu-catalog"

const catalog = toChannelCatalog(buildMenuCatalog(), CHANNEL.counter)

function product(id: string): ChannelProduct {
  const found = catalog.categories.flatMap((category) => category.products).find((p) => p.id === id)
  if (!found) {
    throw new Error(`No product ${id}`)
  }
  return found
}

describe("variant selection", () => {
  it("shows each Relleno price for the chosen Sabor", () => {
    const banderilla = product("banderilla")
    const relleno = banderilla.optionGroups[1]
    const prices = relleno?.values.map((value) =>
      optionPriceCents(banderilla, { sabor: "sabor-coreana" }, "relleno", value.id),
    )

    expect(prices).toEqual([30, 37, 40, 47, 55].map(toCents))
  })

  it("has no Relleno price until a Sabor is chosen", () => {
    expect(optionPriceCents(product("banderilla"), {}, "relleno", "relleno-queso")).toBeNull()
  })

  it("finds the variant only once every group has a value", () => {
    const banderilla = product("banderilla")

    expect(findVariant(banderilla, { sabor: "sabor-coreana" })).toBeNull()
    expect(findVariant(banderilla, { sabor: "sabor-coreana", relleno: "relleno-queso" })?.id).toBe(
      MENU_IDS.coreanaQueso,
    )
  })

  it("starts the banderilla at its cheapest price", () => {
    expect(startingPriceCents(product("banderilla"))).toBe(toCents(15))
  })
})

describe("category tabs", () => {
  const tabs = buildCategoryTabs(catalog)

  it("puts Todas first with every product, then each category", () => {
    expect(tabs.map((tab) => tab.label)).toEqual(["Todas", "Banderillas", "Papas", "Bebidas"])
    expect(tabs[0]?.products).toHaveLength(5)
    expect(tabs[2]?.products.map((p) => p.id)).toEqual([MENU_IDS.papasFrancesa, "papas-preparadas"])
  })

  it("maps number keys to tabs in order", () => {
    expect(tabForShortcutKey(tabs, "1")?.label).toBe("Todas")
    expect(tabForShortcutKey(tabs, "3")?.label).toBe("Papas")
    expect(tabForShortcutKey(tabs, "9")).toBeNull()
    expect(tabForShortcutKey(tabs, "a")).toBeNull()
  })
})

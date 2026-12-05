import { CHANNEL, LONG_TEXT_MAX_LENGTH, ORDER_MAX_LINES } from "@workspace/contracts"
import { describe, expect, it } from "vitest"
import {
  addVariant,
  clearCart,
  createEmptyCart,
  decrementLine,
  incrementLine,
  removeLine,
  setLineNote,
  switchChannel,
} from "../helpers/cart-transitions"
import type { Cart } from "../types/cart"
import { MENU_IDS } from "./support/menu-catalog"

function cartWith(...variantIds: string[]): Cart {
  return variantIds.reduce(addVariant, createEmptyCart())
}

describe("cart transitions", () => {
  it("starts empty on Mostrador", () => {
    expect(createEmptyCart()).toEqual({ channel: CHANNEL.counter, lines: [], nextLineNumber: 1 })
  })

  it("adds a new line per variant and merges a repeated variant", () => {
    const cart = cartWith(MENU_IDS.coreanaQueso, MENU_IDS.papasFrancesa, MENU_IDS.coreanaQueso)

    expect(cart.lines).toEqual([
      { id: "line-1", variantId: MENU_IDS.coreanaQueso, quantity: 2, note: "" },
      { id: "line-2", variantId: MENU_IDS.papasFrancesa, quantity: 1, note: "" },
    ])
  })

  it("starts a new line when the matching line carries a note", () => {
    const noted = setLineNote(cartWith(MENU_IDS.refresco), "line-1", "sin hielo")

    const cart = addVariant(noted, MENU_IDS.refresco)

    expect(cart.lines.map((line) => [line.id, line.quantity, line.note])).toEqual([
      ["line-1", 1, "sin hielo"],
      ["line-2", 1, ""],
    ])
  })

  it("never grows past the order line limit", () => {
    const ids = Array.from({ length: ORDER_MAX_LINES + 1 }, (_, index) => `variant-${index}`)

    expect(cartWith(...ids).lines).toHaveLength(ORDER_MAX_LINES)
  })

  it("increments and decrements a line, never below one", () => {
    const cart = cartWith(MENU_IDS.refresco)

    const incremented = incrementLine(incrementLine(cart, "line-1"), "line-1")
    expect(incremented.lines[0]?.quantity).toBe(3)
    const decremented = decrementLine(
      decrementLine(decrementLine(incremented, "line-1"), "line-1"),
      "line-1",
    )
    expect(decremented.lines[0]?.quantity).toBe(1)
  })

  it("removes a line and leaves the others", () => {
    const cart = removeLine(cartWith(MENU_IDS.refresco, MENU_IDS.papasFrancesa), "line-1")

    expect(cart.lines.map((line) => line.variantId)).toEqual([MENU_IDS.papasFrancesa])
  })

  it("caps a line note at the order note length", () => {
    const cart = setLineNote(
      cartWith(MENU_IDS.refresco),
      "line-1",
      "x".repeat(LONG_TEXT_MAX_LENGTH + 5),
    )

    expect(cart.lines[0]?.note).toHaveLength(LONG_TEXT_MAX_LENGTH)
  })

  it("clears the lines but keeps the channel", () => {
    const didi = switchChannel(cartWith(MENU_IDS.refresco), CHANNEL.didiFood, [])

    expect(clearCart(didi)).toMatchObject({ channel: CHANNEL.didiFood, lines: [] })
  })

  it("switches channel and drops the lines the new channel does not sell", () => {
    const cart = cartWith(MENU_IDS.coreanaQueso, MENU_IDS.papasFrancesa)

    const switched = switchChannel(cart, CHANNEL.didiFood, ["line-2"])

    expect(switched.channel).toBe(CHANNEL.didiFood)
    expect(switched.lines.map((line) => line.variantId)).toEqual([MENU_IDS.coreanaQueso])
  })

  it("never mutates the cart it is given", () => {
    const cart = Object.freeze(cartWith(MENU_IDS.refresco))

    expect(() => incrementLine(cart, "line-1")).not.toThrow()
    expect(cart.lines[0]?.quantity).toBe(1)
  })
})

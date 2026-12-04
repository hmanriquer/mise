import {
  CHANNEL,
  type Channel,
  LONG_TEXT_MAX_LENGTH,
  ORDER_MAX_LINES,
  ORDER_MIN_QUANTITY,
} from "@workspace/contracts"
import { CART_LINE_ID_PREFIX, FIRST_LINE_NUMBER } from "../constants/selling-settings"
import type { Cart, CartLine } from "../types/cart"

const QUANTITY_STEP = 1

// Pure transitions of the cart state machine: each returns a new cart and never mutates.

export function createEmptyCart(channel: Channel = CHANNEL.counter): Cart {
  return { channel, lines: [], nextLineNumber: FIRST_LINE_NUMBER }
}

function hasNote(line: CartLine): boolean {
  return line.note.trim() !== ""
}

function updateLine(cart: Cart, lineId: string, update: (line: CartLine) => CartLine): Cart {
  return {
    ...cart,
    lines: cart.lines.map((line) => (line.id === lineId ? update(line) : line)),
  }
}

// A repeated variant joins its line, unless that line has a note: the note is for that one.
export function addVariant(cart: Cart, variantId: string): Cart {
  const matching = cart.lines.find((line) => line.variantId === variantId && !hasNote(line))
  if (matching) {
    return incrementLine(cart, matching.id)
  }
  if (cart.lines.length >= ORDER_MAX_LINES) {
    return cart
  }
  const line: CartLine = {
    id: `${CART_LINE_ID_PREFIX}${cart.nextLineNumber}`,
    variantId,
    quantity: ORDER_MIN_QUANTITY,
    note: "",
  }
  return { ...cart, lines: [...cart.lines, line], nextLineNumber: cart.nextLineNumber + 1 }
}

export function incrementLine(cart: Cart, lineId: string): Cart {
  return updateLine(cart, lineId, (line) => ({ ...line, quantity: line.quantity + QUANTITY_STEP }))
}

export function decrementLine(cart: Cart, lineId: string): Cart {
  return updateLine(cart, lineId, (line) => ({
    ...line,
    quantity: Math.max(ORDER_MIN_QUANTITY, line.quantity - QUANTITY_STEP),
  }))
}

export function removeLine(cart: Cart, lineId: string): Cart {
  return { ...cart, lines: cart.lines.filter((line) => line.id !== lineId) }
}

export function setLineNote(cart: Cart, lineId: string, note: string): Cart {
  return updateLine(cart, lineId, (line) => ({
    ...line,
    note: note.slice(0, LONG_TEXT_MAX_LENGTH),
  }))
}

export function clearCart(cart: Cart): Cart {
  return { ...cart, lines: [] }
}

// Prices follow the channel on their own (see priceCart); only unsold lines must go.
export function switchChannel(
  cart: Cart,
  channel: Channel,
  droppedLineIds: readonly string[],
): Cart {
  return {
    ...cart,
    channel,
    lines: cart.lines.filter((line) => !droppedLineIds.includes(line.id)),
  }
}

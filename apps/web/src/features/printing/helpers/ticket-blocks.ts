import {
  TICKET_CHARS_PER_LINE,
  TICKET_ITEM_INDENT,
  TICKET_LARGE_CHARS_PER_LINE,
  TICKET_PAIR_MIN_GAP,
  TICKET_TEAR_FEED_LINES,
} from "../constants/ticket-layout"
import {
  TICKET_ALIGNMENT,
  TICKET_BLOCK_KIND,
  TICKET_TEXT_SIZE,
  type TicketAlignment,
  type TicketFeedBlock,
  type TicketLogoBlock,
  type TicketSeparatorBlock,
  type TicketTextBlock,
  type TicketTextSize,
} from "../types/ticket-document"
import { wrapText } from "./wrap-text"

export interface TicketTextStyle {
  alignment?: TicketAlignment
  size?: TicketTextSize
  emphasis?: boolean
}

const CHARS_PER_LINE_BY_SIZE = {
  [TICKET_TEXT_SIZE.normal]: TICKET_CHARS_PER_LINE,
  [TICKET_TEXT_SIZE.large]: TICKET_LARGE_CHARS_PER_LINE,
} as const satisfies Record<TicketTextSize, number>

export function charsPerLineFor(size: TicketTextSize): number {
  return CHARS_PER_LINE_BY_SIZE[size]
}

function lineBlock(text: string, style: TicketTextStyle): TicketTextBlock {
  return {
    kind: TICKET_BLOCK_KIND.text,
    text,
    alignment: style.alignment ?? TICKET_ALIGNMENT.left,
    size: style.size ?? TICKET_TEXT_SIZE.normal,
    emphasis: style.emphasis ?? false,
  }
}

export function textBlocks(text: string, style: TicketTextStyle = {}): TicketTextBlock[] {
  const width = charsPerLineFor(style.size ?? TICKET_TEXT_SIZE.normal)
  return wrapText(text, width).map((line) => lineBlock(line, style))
}

export function optionalTextBlocks(
  text: string | null,
  style: TicketTextStyle = {},
): TicketTextBlock[] {
  return text === null ? [] : textBlocks(text, style)
}

// Item details sit under the item, indented on every wrapped line.
export function indentedTextBlocks(text: string, style: TicketTextStyle = {}): TicketTextBlock[] {
  const width = charsPerLineFor(style.size ?? TICKET_TEXT_SIZE.normal) - TICKET_ITEM_INDENT.length
  return wrapText(text, width).map((line) => lineBlock(`${TICKET_ITEM_INDENT}${line}`, style))
}

// "TOTAL ......... $135.00": the label wraps in the room the amount leaves on the first line.
export function pairBlocks(
  label: string,
  amount: string,
  style: TicketTextStyle = {},
): TicketTextBlock[] {
  const width = charsPerLineFor(style.size ?? TICKET_TEXT_SIZE.normal)
  const labelWidth = width - amount.length - TICKET_PAIR_MIN_GAP
  const [first = "", ...rest] = wrapText(label, labelWidth)
  const firstLine = `${first.padEnd(labelWidth + TICKET_PAIR_MIN_GAP)}${amount}`
  return [firstLine, ...rest].map((line) => lineBlock(line, style))
}

export function separatorBlock(): TicketSeparatorBlock {
  return { kind: TICKET_BLOCK_KIND.separator }
}

export function tearFeedBlock(): TicketFeedBlock {
  return { kind: TICKET_BLOCK_KIND.feed, lines: TICKET_TEAR_FEED_LINES }
}

export function logoBlock(): TicketLogoBlock {
  return { kind: TICKET_BLOCK_KIND.logo }
}

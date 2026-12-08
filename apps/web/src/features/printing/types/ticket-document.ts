import type { EnumValue } from "@workspace/contracts"

export const TICKET_KIND = {
  customer: "customer",
  kitchen: "kitchen",
} as const

export type TicketKind = EnumValue<typeof TICKET_KIND>

export const TICKET_ALIGNMENT = {
  left: "left",
  center: "center",
  right: "right",
} as const

export type TicketAlignment = EnumValue<typeof TICKET_ALIGNMENT>

// Large is double width and double height, so it fits half the characters per line.
export const TICKET_TEXT_SIZE = {
  normal: "normal",
  large: "large",
} as const

export type TicketTextSize = EnumValue<typeof TICKET_TEXT_SIZE>

export const TICKET_BLOCK_KIND = {
  text: "text",
  separator: "separator",
  feed: "feed",
  logo: "logo",
} as const

// One printed line. The builders wrap text, so `text` always fits its size's line width.
export interface TicketTextBlock {
  kind: typeof TICKET_BLOCK_KIND.text
  text: string
  alignment: TicketAlignment
  size: TicketTextSize
  emphasis: boolean
}

export interface TicketSeparatorBlock {
  kind: typeof TICKET_BLOCK_KIND.separator
}

export interface TicketFeedBlock {
  kind: typeof TICKET_BLOCK_KIND.feed
  lines: number
}

// The business logo, as 1-bit line art the full width of the print head (constants/ticket-logo).
export interface TicketLogoBlock {
  kind: typeof TICKET_BLOCK_KIND.logo
}

export type TicketBlock = TicketTextBlock | TicketSeparatorBlock | TicketFeedBlock | TicketLogoBlock

// What a ticket says, independent of how it reaches paper (HTML or ESC/POS).
export interface TicketDocument {
  kind: TicketKind
  blocks: readonly TicketBlock[]
}

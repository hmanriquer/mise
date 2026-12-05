import type { OrderItemSnapshot } from "@workspace/contracts"
import { PRINTING_COPY } from "../constants/copy"
import { TICKET_ALIGNMENT, TICKET_TEXT_SIZE, type TicketTextBlock } from "../types/ticket-document"
import type { TicketOptions } from "../types/ticket-order"
import { textBlocks } from "./ticket-blocks"

const COPY = PRINTING_COPY.ticket

// Both tickets open with this on a reprint (#13), so nobody mistakes it for a new order.
export function reprintBlocks(options: TicketOptions): TicketTextBlock[] {
  if (options.reprint !== true) {
    return []
  }
  return textBlocks(COPY.reprint, {
    alignment: TICKET_ALIGNMENT.center,
    size: TICKET_TEXT_SIZE.large,
    emphasis: true,
  })
}

export function labeledBlocks(label: string, value: string): TicketTextBlock[] {
  return textBlocks(COPY.labeled(label, value))
}

// Single-variant products are labelled with their own name; printing it twice is noise.
export function variantLabelOf(item: Pick<OrderItemSnapshot, "productName" | "variantLabel">) {
  return item.variantLabel === item.productName ? null : item.variantLabel
}

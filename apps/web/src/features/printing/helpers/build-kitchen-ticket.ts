import type { OrderItemSnapshot } from "@workspace/contracts"
import { formatClockTime } from "@/features/shared"
import { PRINTING_COPY } from "../constants/copy"
import {
  TICKET_ALIGNMENT,
  TICKET_KIND,
  TICKET_TEXT_SIZE,
  type TicketBlock,
  type TicketDocument,
} from "../types/ticket-document"
import type { TicketOptions, TicketOrder } from "../types/ticket-order"
import {
  indentedTextBlocks,
  optionalTextBlocks,
  separatorBlock,
  tearFeedBlock,
  textBlocks,
} from "./ticket-blocks"
import { labeledBlocks, reprintBlocks, variantLabelOf } from "./ticket-sections"

const COPY = PRINTING_COPY.ticket
const CENTERED = { alignment: TICKET_ALIGNMENT.center }
const LARGE = { size: TICKET_TEXT_SIZE.large }

function headerBlocks(order: TicketOrder): TicketBlock[] {
  const didiFolio =
    order.externalRef === null
      ? null
      : COPY.labeled(PRINTING_COPY.kitchen.didiFolio, order.externalRef)
  return [
    ...textBlocks(PRINTING_COPY.kitchen.title, { ...CENTERED, emphasis: true }),
    ...textBlocks(order.folio, { ...CENTERED, ...LARGE, emphasis: true }),
    ...textBlocks(PRINTING_COPY.kitchenChannel[order.channel], { ...CENTERED, ...LARGE }),
    ...optionalTextBlocks(didiFolio, { ...CENTERED, emphasis: true }),
    ...(order.customerName === null ? [] : labeledBlocks(COPY.customer, order.customerName)),
    ...labeledBlocks(COPY.time, formatClockTime(order.soldAt)),
  ]
}

// Large and without prices: the kitchen only needs what to make.
function itemBlocks(item: OrderItemSnapshot): TicketBlock[] {
  const variantLabel = variantLabelOf(item)
  return [
    ...textBlocks(COPY.itemQuantity(item.quantity, item.productName), { ...LARGE, emphasis: true }),
    ...(variantLabel === null ? [] : indentedTextBlocks(variantLabel, LARGE)),
    ...(item.note === null ? [] : indentedTextBlocks(COPY.labeled(COPY.note, item.note))),
    separatorBlock(),
  ]
}

function orderNoteBlocks(note: string | null): TicketBlock[] {
  return note === null ? [] : textBlocks(COPY.labeled(COPY.note, note), { emphasis: true })
}

export function buildKitchenTicket(
  order: TicketOrder,
  options: TicketOptions = {},
): TicketDocument {
  return {
    kind: TICKET_KIND.kitchen,
    blocks: [
      ...reprintBlocks(options),
      ...headerBlocks(order),
      separatorBlock(),
      ...order.items.flatMap(itemBlocks),
      ...orderNoteBlocks(order.note),
      tearFeedBlock(),
    ],
  }
}

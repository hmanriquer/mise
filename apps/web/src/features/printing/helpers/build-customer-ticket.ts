import { formatMxn, type OrderItemSnapshot } from "@workspace/contracts"
import { PRINTING_COPY } from "../constants/copy"
import {
  TICKET_ALIGNMENT,
  TICKET_KIND,
  TICKET_TEXT_SIZE,
  type TicketBlock,
  type TicketDocument,
} from "../types/ticket-document"
import type { TicketOptions, TicketOrder } from "../types/ticket-order"
import type { TicketProfile } from "../types/ticket-profile"
import { formatTicketDateTime } from "./format-ticket-date"
import {
  indentedTextBlocks,
  logoBlock,
  optionalTextBlocks,
  pairBlocks,
  separatorBlock,
  tearFeedBlock,
  textBlocks,
} from "./ticket-blocks"
import { labeledBlocks, reprintBlocks, variantLabelOf } from "./ticket-sections"

const COPY = PRINTING_COPY.ticket
const CENTERED = { alignment: TICKET_ALIGNMENT.center }

function headerBlocks(profile: TicketProfile): TicketBlock[] {
  return [
    logoBlock(),
    ...textBlocks(profile.name, { ...CENTERED, size: TICKET_TEXT_SIZE.large, emphasis: true }),
    ...optionalTextBlocks(profile.tagline, CENTERED),
    ...optionalTextBlocks(profile.ticketHeader, CENTERED),
  ]
}

function saleBlocks(order: TicketOrder): TicketBlock[] {
  return [
    ...textBlocks(COPY.labeled(COPY.folio, order.folio), { emphasis: true }),
    ...labeledBlocks(COPY.date, formatTicketDateTime(order.soldAt)),
    ...labeledBlocks(COPY.channel, PRINTING_COPY.channel[order.channel]),
    ...(order.customerName === null ? [] : labeledBlocks(COPY.customer, order.customerName)),
  ]
}

function itemBlocks(item: OrderItemSnapshot): TicketBlock[] {
  const variantLabel = variantLabelOf(item)
  return [
    ...pairBlocks(
      COPY.itemQuantity(item.quantity, item.productName),
      formatMxn(item.lineTotalCents),
    ),
    ...(variantLabel === null ? [] : indentedTextBlocks(variantLabel)),
  ]
}

function amountBlocks(label: string, cents: number | null): TicketBlock[] {
  return cents === null ? [] : pairBlocks(label, formatMxn(cents))
}

function paymentBlocks(order: TicketOrder): TicketBlock[] {
  return [
    ...pairBlocks(COPY.total, formatMxn(order.totalCents), { emphasis: true }),
    ...labeledBlocks(COPY.payment, PRINTING_COPY.payment[order.paymentMethod]),
    ...amountBlocks(COPY.cashReceived, order.cashReceivedCents),
    ...amountBlocks(COPY.change, order.changeCents),
  ]
}

function footerBlocks(profile: TicketProfile): TicketBlock[] {
  return [
    ...optionalTextBlocks(profile.ticketFooter, CENTERED),
    ...textBlocks(COPY.notFiscal, CENTERED),
  ]
}

export function buildCustomerTicket(
  order: TicketOrder,
  profile: TicketProfile,
  options: TicketOptions = {},
): TicketDocument {
  return {
    kind: TICKET_KIND.customer,
    blocks: [
      ...reprintBlocks(options),
      ...headerBlocks(profile),
      separatorBlock(),
      ...saleBlocks(order),
      separatorBlock(),
      ...order.items.flatMap(itemBlocks),
      separatorBlock(),
      ...paymentBlocks(order),
      separatorBlock(),
      ...footerBlocks(profile),
      tearFeedBlock(),
    ],
  }
}

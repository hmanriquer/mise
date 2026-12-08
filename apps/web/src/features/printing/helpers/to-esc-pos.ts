import ReceiptPrinterEncoder from "@point-of-sale/receipt-printer-encoder"
import {
  ESC_POS_CODE_PAGE,
  ESC_POS_LARGE_SCALE,
  ESC_POS_LOGO_DITHER,
  ESC_POS_NORMAL_SCALE,
  ESC_POS_PRINTER_MODEL,
} from "../constants/esc-pos"
import { TICKET_SEPARATOR_LINE } from "../constants/ticket-layout"
import {
  TICKET_BLOCK_KIND,
  TICKET_TEXT_SIZE,
  type TicketBlock,
  type TicketDocument,
  type TicketTextBlock,
  type TicketTextSize,
} from "../types/ticket-document"
import { ticketLogoPixels } from "./ticket-logo-pixels"

const SCALE_BY_SIZE = {
  [TICKET_TEXT_SIZE.normal]: ESC_POS_NORMAL_SCALE,
  [TICKET_TEXT_SIZE.large]: ESC_POS_LARGE_SCALE,
} as const satisfies Record<TicketTextSize, number>

function writeText(encoder: ReceiptPrinterEncoder, block: TicketTextBlock) {
  const scale = SCALE_BY_SIZE[block.size]
  encoder.align(block.alignment).bold(block.emphasis).size(scale, scale).line(block.text)
}

function writePlainLine(encoder: ReceiptPrinterEncoder, text: string) {
  encoder.align("left").bold(false).size(ESC_POS_NORMAL_SCALE, ESC_POS_NORMAL_SCALE).line(text)
}

// The logo spans the whole print head, so it needs no alignment (clones ignore it for images).
function writeLogo(encoder: ReceiptPrinterEncoder) {
  const logo = ticketLogoPixels()
  encoder.image(logo, logo.width, logo.height, ESC_POS_LOGO_DITHER)
}

function writeBlock(encoder: ReceiptPrinterEncoder, block: TicketBlock) {
  if (block.kind === TICKET_BLOCK_KIND.text) {
    writeText(encoder, block)
    return
  }
  if (block.kind === TICKET_BLOCK_KIND.separator) {
    writePlainLine(encoder, TICKET_SEPARATOR_LINE)
    return
  }
  if (block.kind === TICKET_BLOCK_KIND.logo) {
    writeLogo(encoder)
    return
  }
  encoder.newline(block.lines)
}

// Raw bytes for the bulk OUT endpoint (Android, WebUSB). The code page is selected explicitly
// so accents and ñ never depend on the encoder's automatic choice.
export function toEscPos(doc: TicketDocument): Uint8Array {
  const encoder = new ReceiptPrinterEncoder({ printerModel: ESC_POS_PRINTER_MODEL })
    .initialize()
    .codepage(ESC_POS_CODE_PAGE)
  for (const block of doc.blocks) {
    writeBlock(encoder, block)
  }
  return encoder.cut().encode()
}

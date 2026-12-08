import { describe, expect, it } from "vitest"
import {
  TICKET_LOGO_BITS_BASE64,
  TICKET_LOGO_HEIGHT_DOTS,
  TICKET_LOGO_PNG_DATA_URL,
  TICKET_LOGO_WIDTH_DOTS,
} from "../constants/ticket-logo"
import { buildCustomerTicket } from "../helpers/build-customer-ticket"
import { buildKitchenTicket } from "../helpers/build-kitchen-ticket"
import { toEscPos } from "../helpers/to-esc-pos"
import { toHtml58mm } from "../helpers/to-html-58mm"
import { TICKET_BLOCK_KIND, type TicketDocument } from "../types/ticket-document"
import { buildCashCounterOrder, buildDidiOrder, buildProfile } from "./support/ticket-fixtures"

const ESC = 0x1b
const SELECT_CODE_PAGE_CP850 = [ESC, 0x74, 2]
const N_TILDE_LOWER_CP850 = 0xa4
const N_TILDE_UPPER_CP850 = 0xa5
const E_ACUTE_CP850 = 0x82
const UTF8_LEAD_BYTE = 0xc3
const HEX_RADIX = 16
const HEX_BYTES_PER_ROW = 16
const GS = 0x1d
const BITS_PER_BYTE = 8
const BYTE_MASK = 0xff
const BYTE_SHIFT = 8
// GS v 0, normal density, then width in bytes and height in dots, each little-endian.
const RASTER_LOGO_HEADER = [
  GS,
  0x76,
  0x30,
  0,
  (TICKET_LOGO_WIDTH_DOTS / BITS_PER_BYTE) & BYTE_MASK,
  (TICKET_LOGO_WIDTH_DOTS / BITS_PER_BYTE) >> BYTE_SHIFT,
  TICKET_LOGO_HEIGHT_DOTS & BYTE_MASK,
  TICKET_LOGO_HEIGHT_DOTS >> BYTE_SHIFT,
]

// The logo is checked on its own below; in the snapshots it would be thousands of bytes of noise.
function withoutLogo(doc: TicketDocument): TicketDocument {
  return { ...doc, blocks: doc.blocks.filter((block) => block.kind !== TICKET_BLOCK_KIND.logo) }
}

function decodeBase64(text: string): number[] {
  return Array.from(atob(text), (character) => character.charCodeAt(0))
}

function hexDump(bytes: Uint8Array): string {
  const rows: string[] = []
  for (let start = 0; start < bytes.length; start += HEX_BYTES_PER_ROW) {
    const row = Array.from(bytes.subarray(start, start + HEX_BYTES_PER_ROW), (byte) =>
      byte.toString(HEX_RADIX).padStart(2, "0"),
    )
    rows.push(row.join(" "))
  }
  return rows.join("\n")
}

function indexOfSequence(bytes: Uint8Array, sequence: number[]): number {
  for (let start = 0; start <= bytes.length - sequence.length; start++) {
    if (sequence.every((value, offset) => bytes[start + offset] === value)) {
      return start
    }
  }
  return -1
}

const TICKETS: Record<string, () => TicketDocument> = {
  "cash counter, customer ticket": () =>
    buildCustomerTicket(buildCashCounterOrder(), buildProfile()),
  "cash counter, kitchen ticket": () => buildKitchenTicket(buildCashCounterOrder()),
  "DiDi Food with folio, kitchen ticket": () => buildKitchenTicket(buildDidiOrder()),
}

describe("toHtml58mm", () => {
  it.each(Object.entries(TICKETS))("renders the %s", (_name, build) => {
    expect(toHtml58mm(withoutLogo(build()))).toMatchSnapshot()
  })

  it("sizes the page to the 58 mm roll with no margins, in monospace", () => {
    const html = toHtml58mm(buildKitchenTicket(buildCashCounterOrder()))

    expect(html).toContain("@page { size: 58mm auto; margin: 0; }")
    expect(html).toContain("monospace")
  })

  it("escapes what the owner typed", () => {
    const html = toHtml58mm(
      buildKitchenTicket(buildCashCounterOrder({ customerName: "<b>Ana</b>" })),
    )

    expect(html).toContain("&lt;b&gt;Ana&lt;/b&gt;")
    expect(html).not.toContain("<b>Ana</b>")
  })

  it("prints the logo inline on the customer ticket only", () => {
    const customer = toHtml58mm(buildCustomerTicket(buildCashCounterOrder(), buildProfile()))
    const kitchen = toHtml58mm(buildKitchenTicket(buildCashCounterOrder()))

    expect(customer).toContain(`src="${TICKET_LOGO_PNG_DATA_URL}"`)
    expect(kitchen).not.toContain(TICKET_LOGO_PNG_DATA_URL)
  })
})

describe("toEscPos", () => {
  it.each(Object.entries(TICKETS))("encodes the %s", (_name, build) => {
    expect(hexDump(toEscPos(withoutLogo(build())))).toMatchSnapshot()
  })

  it("selects CP850 and prints ñ, Ñ and é with its bytes, never as UTF-8", () => {
    const bytes = toEscPos(buildKitchenTicket(buildDidiOrder()))

    expect(indexOfSequence(bytes, SELECT_CODE_PAGE_CP850)).toBeGreaterThan(0)
    expect(bytes).toContain(N_TILDE_LOWER_CP850)
    expect(bytes).toContain(N_TILDE_UPPER_CP850)
    expect(bytes).toContain(E_ACUTE_CP850)
    expect(bytes).not.toContain(UTF8_LEAD_BYTE)
  })

  it("prints the logo as one raster image with every dot exactly as drawn", () => {
    const bytes = toEscPos(buildCustomerTicket(buildCashCounterOrder(), buildProfile()))
    const start = indexOfSequence(bytes, RASTER_LOGO_HEADER) + RASTER_LOGO_HEADER.length
    const bits = decodeBase64(TICKET_LOGO_BITS_BASE64)

    expect(start).toBeGreaterThan(RASTER_LOGO_HEADER.length)
    expect(Array.from(bytes.subarray(start, start + bits.length))).toEqual(bits)
  })

  it("sends no image on the kitchen ticket", () => {
    const bytes = toEscPos(buildKitchenTicket(buildDidiOrder()))

    expect(indexOfSequence(bytes, RASTER_LOGO_HEADER)).toBe(-1)
  })
})

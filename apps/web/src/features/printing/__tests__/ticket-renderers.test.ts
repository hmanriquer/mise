import { describe, expect, it } from "vitest"
import { buildCustomerTicket } from "../helpers/build-customer-ticket"
import { buildKitchenTicket } from "../helpers/build-kitchen-ticket"
import { toEscPos } from "../helpers/to-esc-pos"
import { toHtml58mm } from "../helpers/to-html-58mm"
import type { TicketDocument } from "../types/ticket-document"
import { buildCashCounterOrder, buildDidiOrder, buildProfile } from "./support/ticket-fixtures"

const ESC = 0x1b
const SELECT_CODE_PAGE_CP850 = [ESC, 0x74, 2]
const N_TILDE_LOWER_CP850 = 0xa4
const N_TILDE_UPPER_CP850 = 0xa5
const E_ACUTE_CP850 = 0x82
const UTF8_LEAD_BYTE = 0xc3
const HEX_RADIX = 16
const HEX_BYTES_PER_ROW = 16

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
    expect(toHtml58mm(build())).toMatchSnapshot()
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
})

describe("toEscPos", () => {
  it.each(Object.entries(TICKETS))("encodes the %s", (_name, build) => {
    expect(hexDump(toEscPos(build()))).toMatchSnapshot()
  })

  it("selects CP850 and prints ñ, Ñ and é with its bytes, never as UTF-8", () => {
    const bytes = toEscPos(buildKitchenTicket(buildDidiOrder()))

    expect(indexOfSequence(bytes, SELECT_CODE_PAGE_CP850)).toBeGreaterThan(0)
    expect(bytes).toContain(N_TILDE_LOWER_CP850)
    expect(bytes).toContain(N_TILDE_UPPER_CP850)
    expect(bytes).toContain(E_ACUTE_CP850)
    expect(bytes).not.toContain(UTF8_LEAD_BYTE)
  })
})

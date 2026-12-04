import { describe, expect, it } from "vitest"
import { TICKET_CHARS_PER_LINE } from "../constants/ticket-layout"
import { pairBlocks, textBlocks } from "../helpers/ticket-blocks"
import { wrapText } from "../helpers/wrap-text"
import { TICKET_ALIGNMENT, TICKET_TEXT_SIZE } from "../types/ticket-document"

const NARROW = 10

describe("wrapText", () => {
  it("keeps a line that fits", () => {
    expect(wrapText("Papas", NARROW)).toEqual(["Papas"])
  })

  it("breaks between words", () => {
    expect(wrapText("Papas a la francesa", NARROW)).toEqual(["Papas a la", "francesa"])
  })

  it("splits a word longer than the line", () => {
    expect(wrapText("Supercalifragilístico", NARROW)).toEqual(["Supercalif", "ragilístic", "o"])
  })

  it("collapses extra spaces and drops blank text", () => {
    expect(wrapText("  Agua   de  jamaica ", NARROW)).toEqual(["Agua de", "jamaica"])
    expect(wrapText("   ", NARROW)).toEqual([])
  })

  it("keeps the customer's line breaks", () => {
    expect(wrapText("Sin salsa\nextra limón", NARROW)).toEqual(["Sin salsa", "extra", "limón"])
  })
})

describe("textBlocks", () => {
  it("wraps large text at half the width", () => {
    const blocks = textBlocks("Banderilla Coreana con queso", { size: TICKET_TEXT_SIZE.large })

    expect(blocks.map((block) => block.text)).toEqual(["Banderilla", "Coreana con", "queso"])
    expect(blocks.every((block) => block.size === TICKET_TEXT_SIZE.large)).toBe(true)
  })

  it("defaults to normal, left-aligned, plain text", () => {
    expect(textBlocks("Hola")).toEqual([
      {
        kind: "text",
        text: "Hola",
        alignment: TICKET_ALIGNMENT.left,
        size: TICKET_TEXT_SIZE.normal,
        emphasis: false,
      },
    ])
  })
})

describe("pairBlocks", () => {
  it("puts the amount flush right on the label's line", () => {
    const [line] = pairBlocks("TOTAL", "$135.00")

    expect(line?.text).toBe(`TOTAL${" ".repeat(20)}$135.00`)
    expect(line?.text).toHaveLength(TICKET_CHARS_PER_LINE)
  })

  it("wraps a long label and keeps the amount on its first line", () => {
    const lines = pairBlocks("2 x Banderilla Flamin' Hot con mini salchicha", "$70.00").map(
      (block) => block.text,
    )

    expect(lines).toEqual(["2 x Banderilla Flamin'    $70.00", "Hot con mini salchicha"])
    expect(lines.every((line) => line.length <= TICKET_CHARS_PER_LINE)).toBe(true)
  })
})

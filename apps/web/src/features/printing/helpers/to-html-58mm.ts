import {
  HTML_TICKET_FONT_FAMILY,
  HTML_TICKET_FONT_SIZE_MM,
  HTML_TICKET_LANGUAGE,
  HTML_TICKET_LARGE_FONT_SIZE_MM,
  HTML_TICKET_LINE_HEIGHT,
  HTML_TICKET_PAPER_WIDTH_MM,
  HTML_TICKET_PRINTABLE_WIDTH_MM,
} from "../constants/html-ticket"
import { TICKET_SEPARATOR_LINE } from "../constants/ticket-layout"
import { TICKET_LOGO_PNG_DATA_URL } from "../constants/ticket-logo"
import {
  TICKET_ALIGNMENT,
  TICKET_BLOCK_KIND,
  TICKET_TEXT_SIZE,
  type TicketBlock,
  type TicketDocument,
  type TicketTextBlock,
} from "../types/ticket-document"

const BLANK_LINE = " "
const LINE_CLASS = "line"
const EMPHASIS_CLASS = "emphasis"
const LOGO_CLASS = "logo"

const HTML_ESCAPES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
}
const HTML_SPECIAL_CHARACTERS = /[&<>"']/g

// Zero page margins keep the ticket on the printable width and stop Chrome adding its own
// date/URL header and footer. `pre` keeps the padding that right-aligns amounts.
const TICKET_STYLE = [
  `@page { size: ${HTML_TICKET_PAPER_WIDTH_MM}mm auto; margin: 0; }`,
  "html, body { margin: 0; padding: 0; background: #fff; color: #000; }",
  `body { width: ${HTML_TICKET_PRINTABLE_WIDTH_MM}mm; font-family: ${HTML_TICKET_FONT_FAMILY}; font-size: ${HTML_TICKET_FONT_SIZE_MM}mm; line-height: ${HTML_TICKET_LINE_HEIGHT}; }`,
  `.${LINE_CLASS} { margin: 0; white-space: pre; overflow: hidden; }`,
  ...Object.values(TICKET_ALIGNMENT).map(
    (alignment) => `.${alignment} { text-align: ${alignment}; }`,
  ),
  `.${TICKET_TEXT_SIZE.large} { font-size: ${HTML_TICKET_LARGE_FONT_SIZE_MM}mm; }`,
  `.${EMPHASIS_CLASS} { font-weight: bold; }`,
  // The logo PNG is exactly the print head's width, in dots; pixelated keeps its 1-bit edges.
  `.${LOGO_CLASS} { display: block; width: ${HTML_TICKET_PRINTABLE_WIDTH_MM}mm; image-rendering: pixelated; }`,
].join("\n")

function escapeHtml(text: string): string {
  return text.replace(HTML_SPECIAL_CHARACTERS, (character) => HTML_ESCAPES[character] ?? character)
}

function lineHtml(text: string, classNames: readonly string[] = []): string {
  return `<p class="${[LINE_CLASS, ...classNames].join(" ")}">${escapeHtml(text)}</p>`
}

function textHtml(block: TicketTextBlock): string {
  const emphasis = block.emphasis ? [EMPHASIS_CLASS] : []
  return lineHtml(block.text, [block.alignment, block.size, ...emphasis])
}

function blockHtml(block: TicketBlock): string {
  if (block.kind === TICKET_BLOCK_KIND.text) {
    return textHtml(block)
  }
  if (block.kind === TICKET_BLOCK_KIND.separator) {
    return lineHtml(TICKET_SEPARATOR_LINE)
  }
  if (block.kind === TICKET_BLOCK_KIND.logo) {
    // Inline, so the print frame never waits on the network or the service worker.
    return `<img class="${LOGO_CLASS}" src="${TICKET_LOGO_PNG_DATA_URL}" alt="">`
  }
  return Array.from({ length: block.lines }, () => lineHtml(BLANK_LINE)).join("\n")
}

// A standalone 58 mm document for one print job (Windows, vendor driver, --kiosk-printing).
export function toHtml58mm(doc: TicketDocument): string {
  return [
    "<!doctype html>",
    `<html lang="${HTML_TICKET_LANGUAGE}">`,
    `<head><meta charset="utf-8"><style>\n${TICKET_STYLE}\n</style></head>`,
    "<body>",
    ...doc.blocks.map(blockHtml),
    "</body>",
    "</html>",
  ].join("\n")
}

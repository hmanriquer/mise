const QUOTE = '"'
const COMMA = ","
const CR = "\r"
const LF = "\n"
const BOM = "﻿"

// A small RFC 4180 reader, independent from the writer under test, for assertions only.
export function parseCsv(text: string): string[][] {
  const records: string[][] = []
  let record: string[] = []
  let field = ""
  let quoted = false
  const body = text.startsWith(BOM) ? text.slice(BOM.length) : text
  for (let index = 0; index < body.length; index++) {
    const char = body[index]
    const following = body[index + 1]
    if (quoted && char === QUOTE && following === QUOTE) {
      field += QUOTE
      index++
    } else if (char === QUOTE) {
      quoted = !quoted
    } else if (!quoted && char === COMMA) {
      record.push(field)
      field = ""
    } else if (!quoted && char === CR && following === LF) {
      records.push([...record, field])
      record = []
      field = ""
      index++
    } else {
      field += char
    }
  }
  return records
}

// Keeps the BOM so tests can see it; Response#text() would drop it.
export async function readBody(response: Response): Promise<string> {
  return new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(
    await response.arrayBuffer(),
  )
}

export async function readStream(stream: ReadableStream<Uint8Array>): Promise<string> {
  return readBody(new Response(stream))
}

// Rows as objects keyed by the header, so assertions name columns instead of indexes.
export function toRecords(text: string): Record<string, string>[] {
  const [header = [], ...rows] = parseCsv(text)
  return rows.map((row) => Object.fromEntries(header.map((name, index) => [name, row[index]])))
}

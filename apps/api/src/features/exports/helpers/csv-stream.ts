import type { ExportCursor, ExportPage } from "../types/export-rows"
import { toCsvRecord, UTF8_BOM } from "./csv"

export type CsvSource<Row> = {
  header: readonly string[]
  firstCursor: ExportCursor
  readPage(after: ExportCursor): Promise<ExportPage<Row>>
  toCells(row: Row): string[]
}

// Reads one page per pull, so a long range never sits in memory at once and each D1 query
// stays small. A failed page errors the stream and the download ends incomplete.
export function createCsvStream<Row>(source: CsvSource<Row>): ReadableStream<Uint8Array> {
  const encoder = new TextEncoder()
  let cursor = source.firstCursor
  return new ReadableStream<Uint8Array>({
    start(controller) {
      controller.enqueue(encoder.encode(`${UTF8_BOM}${toCsvRecord(source.header)}`))
    },
    async pull(controller) {
      const page = await source.readPage(cursor)
      const records = page.rows.map((row) => toCsvRecord(source.toCells(row)))
      if (records.length > 0) {
        controller.enqueue(encoder.encode(records.join("")))
      }
      if (page.next === null) {
        controller.close()
        return
      }
      cursor = page.next
    },
  })
}

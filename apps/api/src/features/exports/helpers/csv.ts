// RFC 4180 CSV. Excel (es-MX) reads UTF-8 only when the file starts with a byte order mark.
export const UTF8_BOM = "﻿"

const FIELD_SEPARATOR = ","
const RECORD_SEPARATOR = "\r\n"
const QUOTE = '"'
const ESCAPED_QUOTE = '""'
const NEEDS_QUOTES = /[",\r\n]/
const ALL_QUOTES = /"/g

export function toCsvField(value: string): string {
  if (!NEEDS_QUOTES.test(value)) {
    return value
  }
  return `${QUOTE}${value.replace(ALL_QUOTES, ESCAPED_QUOTE)}${QUOTE}`
}

// One record, ending with CRLF as RFC 4180 asks.
export function toCsvRecord(values: readonly string[]): string {
  return `${values.map(toCsvField).join(FIELD_SEPARATOR)}${RECORD_SEPARATOR}`
}

const FOLIO_SEPARATOR = "-"
const FOLIO_SEQ_MIN_DIGITS = 3
const FOLIO_SEQ_PAD = "0"

// `{deviceCode}-{seq}`, e.g. A-042. Client and server both format folios through this.
export function formatFolio(deviceCode: string, folioSeq: number): string {
  return `${deviceCode}${FOLIO_SEPARATOR}${String(folioSeq).padStart(FOLIO_SEQ_MIN_DIGITS, FOLIO_SEQ_PAD)}`
}

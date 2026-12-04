import type { TicketDocument } from "../types/ticket-document"

// The encoder and its code page tables load on the first WebUSB print, not with the app.
export async function encodeEscPosLazily(doc: TicketDocument): Promise<Uint8Array> {
  const { toEscPos } = await import("./to-esc-pos")
  return toEscPos(doc)
}

import {
  TICKET_LOGO_BITS_BASE64,
  TICKET_LOGO_HEIGHT_DOTS,
  TICKET_LOGO_WIDTH_DOTS,
} from "../constants/ticket-logo"

const RGBA_CHANNELS = 4
const COLOR_CHANNELS = 3
const BITS_PER_BYTE = 8
// Dots past the end of the data are white, like the padding the encoder adds.
const NO_DOTS = 0
const MOST_SIGNIFICANT_BIT = 7
const BLACK = 0
const WHITE = 255
const OPAQUE = 255

export interface TicketLogoPixels {
  width: number
  height: number
  data: Uint8ClampedArray
}

function decodeBase64(text: string): Uint8Array {
  return Uint8Array.from(atob(text), (character) => character.charCodeAt(0))
}

function isBlackDot(bits: Uint8Array, bytesPerRow: number, x: number, y: number): boolean {
  const byte = bits[y * bytesPerRow + Math.floor(x / BITS_PER_BYTE)] ?? NO_DOTS
  return ((byte >> (MOST_SIGNIFICANT_BIT - (x % BITS_PER_BYTE))) & 1) === 1
}

// The logo as the opaque RGBA pixels the ESC/POS encoder reads: black dots 0, white dots 255.
export function ticketLogoPixels(): TicketLogoPixels {
  const width = TICKET_LOGO_WIDTH_DOTS
  const height = TICKET_LOGO_HEIGHT_DOTS
  const bits = decodeBase64(TICKET_LOGO_BITS_BASE64)
  const bytesPerRow = Math.ceil(width / BITS_PER_BYTE)
  const data = new Uint8ClampedArray(width * height * RGBA_CHANNELS)
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const offset = (y * width + x) * RGBA_CHANNELS
      const value = isBlackDot(bits, bytesPerRow, x, y) ? BLACK : WHITE
      data.fill(value, offset, offset + COLOR_CHANNELS)
      data[offset + COLOR_CHANNELS] = OPAQUE
    }
  }
  return { width, height, data }
}

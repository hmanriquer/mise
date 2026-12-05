import { describe, expect, it } from "vitest"
import { updateBusinessProfileRequestSchema } from "../settings/profile-schemas"
import { LONG_TEXT_MAX_LENGTH } from "../sync/sync-constants"

const REQUEST = {
  version: 1,
  name: "Reina de Espadas",
  tagline: "Sabor digno de la realeza",
  ticketHeader: "Calle 5 de Mayo 12",
  ticketFooter: "¡Gracias por tu compra!",
  printCustomerTicket: true,
}

describe("updateBusinessProfileRequestSchema", () => {
  it("trims the texts", () => {
    const parsed = updateBusinessProfileRequestSchema.parse({ ...REQUEST, name: "  Reina  " })

    expect(parsed.name).toBe("Reina")
  })

  it("turns blank optional texts into null", () => {
    const parsed = updateBusinessProfileRequestSchema.parse({
      ...REQUEST,
      tagline: "   ",
      ticketHeader: "",
      ticketFooter: null,
    })

    expect(parsed).toMatchObject({ tagline: null, ticketHeader: null, ticketFooter: null })
  })

  it.each([
    ["a blank name", { name: "  " }],
    ["a missing version", { version: undefined }],
    ["version 0", { version: 0 }],
    ["a footer too long", { ticketFooter: "x".repeat(LONG_TEXT_MAX_LENGTH + 1) }],
    ["a missing switch", { printCustomerTicket: undefined }],
  ])("rejects %s", (_, override) => {
    const parsed = updateBusinessProfileRequestSchema.safeParse({ ...REQUEST, ...override })

    expect(parsed.success).toBe(false)
  })
})

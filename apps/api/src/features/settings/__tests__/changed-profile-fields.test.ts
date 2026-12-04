import { describe, expect, it } from "vitest"
import { changedProfileFields } from "../helpers/changed-profile-fields"

const PROFILE = {
  name: "Reina de Espadas",
  tagline: "Sabor digno de la realeza",
  ticketHeader: null,
  ticketFooter: "¡Gracias!",
  printCustomerTicket: true,
}

describe("changedProfileFields", () => {
  it("is empty when nothing changed", () => {
    expect(changedProfileFields(PROFILE, { ...PROFILE })).toEqual([])
  })

  it("lists the changed fields in a stable order", () => {
    const next = { ...PROFILE, printCustomerTicket: false, ticketHeader: "Sucursal Centro" }

    expect(changedProfileFields(PROFILE, next)).toEqual(["ticketHeader", "printCustomerTicket"])
  })

  it("sees a cleared text as a change", () => {
    expect(changedProfileFields(PROFILE, { ...PROFILE, ticketFooter: null })).toEqual([
      "ticketFooter",
    ])
  })
})

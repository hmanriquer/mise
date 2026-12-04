import { describe, expect, it } from "vitest"
import { DEVICE_PHASE } from "@/features/shared"
import { SETTINGS_COPY } from "../constants/copy"
import {
  toBusinessProfileForm,
  toPreviewProfile,
  toUpdateRequest,
} from "../helpers/business-profile-form"
import {
  describeDeviceStatus,
  formatLastSeen,
  isThisDevice,
  thisDeviceCodeOf,
} from "../helpers/device-display"
import { settingsSearchSchema } from "../types/settings-search"
import {
  buildBusinessProfile,
  buildDevice,
  FRIDAY_EVENING,
  NOVEMBER_THIRD,
} from "./support/settings-fixtures"

const COPY = SETTINGS_COPY.devices

describe("business profile form", () => {
  it("edits missing texts as empty fields", () => {
    expect(toBusinessProfileForm(buildBusinessProfile({ tagline: null }))).toEqual({
      name: "Reina de Espadas",
      tagline: "",
      ticketHeader: "",
      ticketFooter: "¡Gracias por tu compra!",
      printCustomerTicket: true,
    })
  })

  it("previews blank texts as skipped lines, trimmed as they will be saved", () => {
    const form = { ...toBusinessProfileForm(buildBusinessProfile()), ticketFooter: "  Vuelve  " }

    expect(toPreviewProfile({ ...form, tagline: "   " })).toMatchObject({
      tagline: null,
      ticketFooter: "Vuelve",
    })
  })

  it("sends the version the form was loaded from, with blank texts as null", () => {
    const form = { ...toBusinessProfileForm(buildBusinessProfile()), ticketFooter: " " }

    expect(toUpdateRequest(form, 3)).toEqual({
      version: 3,
      name: "Reina de Espadas",
      tagline: "Sabor digno de la realeza",
      ticketHeader: null,
      ticketFooter: null,
      printCustomerTicket: true,
    })
  })
})

describe("device display", () => {
  it("knows this device only once it is registered", () => {
    expect(thisDeviceCodeOf({ phase: DEVICE_PHASE.registered, code: "B", label: "Tablet" })).toBe(
      "B",
    )
    expect(thisDeviceCodeOf({ phase: DEVICE_PHASE.unregistered })).toBeNull()
  })

  it("never marks a revoked device as this one, even with the same letter", () => {
    expect(isThisDevice(buildDevice(), "A")).toBe(true)
    expect(isThisDevice(buildDevice({ revokedAt: NOVEMBER_THIRD }), "A")).toBe(false)
    expect(isThisDevice(buildDevice(), null)).toBe(false)
  })

  it("says Hoy for a connection on today's business date", () => {
    expect(formatLastSeen(FRIDAY_EVENING, FRIDAY_EVENING)).toBe(COPY.today("21:16"))
    expect(formatLastSeen(NOVEMBER_THIRD, FRIDAY_EVENING)).toBe(
      COPY.onDate("3 de noviembre de 2026", "12:00"),
    )
  })

  it("describes each device's last connection or when it was switched off", () => {
    expect(describeDeviceStatus(buildDevice(), FRIDAY_EVENING)).toBe(
      COPY.lastSeenShort(COPY.today("21:16")),
    )
    expect(describeDeviceStatus(buildDevice({ lastSeenAt: null }), FRIDAY_EVENING)).toBe(
      COPY.neverSeen,
    )
    expect(describeDeviceStatus(buildDevice({ revokedAt: NOVEMBER_THIRD }), FRIDAY_EVENING)).toBe(
      COPY.revokedOn("3 de noviembre de 2026"),
    )
  })
})

describe("settingsSearchSchema", () => {
  it("keeps a known section and drops an unknown one", () => {
    expect(settingsSearchSchema.parse({ seccion: "impresora" })).toEqual({ seccion: "impresora" })
    expect(settingsSearchSchema.parse({ seccion: "otra" })).toEqual({ seccion: undefined })
  })
})

import type { BusinessProfile, DeviceSummary } from "@workspace/contracts"

// Friday 2026-11-20 21:16 and Tuesday 2026-11-03 12:00 in Mexico City (UTC-6).
export const FRIDAY_EVENING = Date.UTC(2026, 10, 21, 3, 16)
export const NOVEMBER_THIRD = Date.UTC(2026, 10, 3, 18, 0)

export function buildBusinessProfile(overrides: Partial<BusinessProfile> = {}): BusinessProfile {
  return {
    name: "Reina de Espadas",
    tagline: "Sabor digno de la realeza",
    ticketHeader: null,
    ticketFooter: "¡Gracias por tu compra!",
    printCustomerTicket: true,
    version: 3,
    updatedAt: NOVEMBER_THIRD,
    ...overrides,
  }
}

export function buildDevice(overrides: Partial<DeviceSummary> = {}): DeviceSummary {
  return {
    id: "device-a",
    code: "A",
    label: "Mostrador",
    createdAt: NOVEMBER_THIRD,
    lastSeenAt: FRIDAY_EVENING,
    revokedAt: null,
    ...overrides,
  }
}

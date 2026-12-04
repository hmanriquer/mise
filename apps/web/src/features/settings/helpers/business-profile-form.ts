import {
  type BusinessProfile,
  type UpdateBusinessProfileRequest,
  updateBusinessProfileRequestSchema,
} from "@workspace/contracts"
import type { TicketProfile } from "@/features/printing"
import type { BusinessProfileForm } from "../types/business-profile-form"

const EMPTY_TEXT = ""

export function toBusinessProfileForm(profile: BusinessProfile): BusinessProfileForm {
  return {
    name: profile.name,
    tagline: profile.tagline ?? EMPTY_TEXT,
    ticketHeader: profile.ticketHeader ?? EMPTY_TEXT,
    ticketFooter: profile.ticketFooter ?? EMPTY_TEXT,
    printCustomerTicket: profile.printCustomerTicket,
  }
}

function optionalText(text: string): string | null {
  const trimmed = text.trim()
  return trimmed === EMPTY_TEXT ? null : trimmed
}

// What the ticket would print with these texts, as the owner types them (the live preview).
export function toPreviewProfile(form: BusinessProfileForm): TicketProfile {
  return {
    name: form.name.trim(),
    tagline: optionalText(form.tagline),
    ticketHeader: optionalText(form.ticketHeader),
    ticketFooter: optionalText(form.ticketFooter),
    printCustomerTicket: form.printCustomerTicket,
  }
}

// The PUT body, carrying the version the form was loaded from so a stale save gets 409.
export function toUpdateRequest(
  form: BusinessProfileForm,
  version: number,
): UpdateBusinessProfileRequest {
  return updateBusinessProfileRequestSchema.parse({ ...form, version })
}

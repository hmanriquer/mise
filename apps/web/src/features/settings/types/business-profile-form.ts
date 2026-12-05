import { LONG_TEXT_MAX_LENGTH, SHORT_TEXT_MAX_LENGTH } from "@workspace/contracts"
import { z } from "zod"
import { SETTINGS_COPY } from "../constants/copy"

const COPY = SETTINGS_COPY.business
const MIN_NAME_LENGTH = 1

function optionalText(maxLength: number) {
  return z.string().max(maxLength, { error: COPY.tooLong(maxLength) })
}

// Negocio y tickets: what the owner types. Blank optional texts are sent as NULL.
export const businessProfileFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(MIN_NAME_LENGTH, { error: COPY.nameRequired })
    .max(SHORT_TEXT_MAX_LENGTH, { error: COPY.tooLong(SHORT_TEXT_MAX_LENGTH) }),
  tagline: optionalText(SHORT_TEXT_MAX_LENGTH),
  ticketHeader: optionalText(LONG_TEXT_MAX_LENGTH),
  ticketFooter: optionalText(LONG_TEXT_MAX_LENGTH),
  printCustomerTicket: z.boolean(),
})

export type BusinessProfileForm = z.input<typeof businessProfileFormSchema>

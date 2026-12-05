import { z } from "zod"
import { LONG_TEXT_MAX_LENGTH, SHORT_TEXT_MAX_LENGTH } from "../sync/sync-constants"

// Under `${API_PATH_PREFIX}${API_VERSION_PREFIX}`.
export const SETTINGS_PROFILE_PATH = "/settings/profile"

export const PROFILE_ERROR = {
  notFound: "profile_not_found",
  // Someone saved first: reload the profile and edit again.
  versionConflict: "profile_version_conflict",
} as const

const versionSchema = z.number().int().positive()

// A blank optional text is stored as NULL, so tickets skip the line instead of printing it empty.
function optionalTextSchema(maxLength: number) {
  return z
    .string()
    .trim()
    .max(maxLength)
    .transform((text) => (text === "" ? null : text))
    .nullable()
}

// Everything a ticket needs to print the business's own text, plus the edit version.
export const businessProfileSchema = z.object({
  name: z.string().min(1),
  tagline: z.string().nullable(),
  ticketHeader: z.string().nullable(),
  ticketFooter: z.string().nullable(),
  // Counter orders print it after the kitchen ticket. DiDi Food orders only print the kitchen one.
  printCustomerTicket: z.boolean(),
  version: versionSchema,
  updatedAt: z.number().int().nonnegative(),
})

export type BusinessProfile = z.infer<typeof businessProfileSchema>

export const updateBusinessProfileRequestSchema = z.object({
  version: versionSchema,
  name: z.string().trim().min(1).max(SHORT_TEXT_MAX_LENGTH),
  tagline: optionalTextSchema(SHORT_TEXT_MAX_LENGTH),
  ticketHeader: optionalTextSchema(LONG_TEXT_MAX_LENGTH),
  ticketFooter: optionalTextSchema(LONG_TEXT_MAX_LENGTH),
  printCustomerTicket: z.boolean(),
})

export type UpdateBusinessProfileRequest = z.infer<typeof updateBusinessProfileRequestSchema>

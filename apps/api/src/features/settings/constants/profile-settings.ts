export const PROFILE_ENTITY_TYPE = "business_profile"

// The owner edits these; version and updatedAt only move with a save.
export const EDITABLE_PROFILE_FIELDS = [
  "name",
  "tagline",
  "ticketHeader",
  "ticketFooter",
  "printCustomerTicket",
] as const

// Audit details hold flat values, so the changed field names are joined.
export const CHANGED_FIELDS_SEPARATOR = ","

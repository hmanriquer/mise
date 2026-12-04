import { z } from "zod"
import { SHORT_TEXT_MAX_LENGTH } from "../sync/sync-constants"

export const CATALOG_ERROR = {
  notFound: "catalog_not_found",
  // Someone saved the row after this client read it: reload, then edit again.
  staleVersion: "catalog_stale_version",
} as const

export const catalogIdSchema = z.string().min(1).max(SHORT_TEXT_MAX_LENGTH)
// Optimistic concurrency: the version the client read. A stale one gets 409.
export const catalogVersionSchema = z.number().int().positive()
export const catalogNameSchema = z.string().trim().min(1).max(SHORT_TEXT_MAX_LENGTH)
export const catalogSortOrderSchema = z.number().int().nonnegative()

export const archiveRequestSchema = z.object({ version: catalogVersionSchema })

export type ArchiveRequest = z.infer<typeof archiveRequestSchema>

// A category, product or variant after a save: the version to send with the next edit.
export const catalogWriteResponseSchema = z.object({
  id: catalogIdSchema,
  version: catalogVersionSchema,
})

export type CatalogWriteResponse = z.infer<typeof catalogWriteResponseSchema>

export const catalogConflictResponseSchema = z.object({
  error: z.literal(CATALOG_ERROR.staleVersion),
  staleIds: z.array(catalogIdSchema),
})

export type CatalogConflictResponse = z.infer<typeof catalogConflictResponseSchema>

export function hasAnyEditField(fields: readonly unknown[]): boolean {
  return fields.some((field) => field !== undefined)
}

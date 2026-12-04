import { z } from "zod"

export const FIRST_PAGE = 1

// Query strings carry numbers as text.
export const pageNumberSchema = z.coerce.number().int().min(FIRST_PAGE).default(FIRST_PAGE)

export const pageInfoSchema = z.object({
  page: z.number().int().min(FIRST_PAGE),
  pageSize: z.number().int().positive(),
  totalItems: z.number().int().nonnegative(),
  // Zero when nothing matches.
  totalPages: z.number().int().nonnegative(),
})

export type PageInfo = z.infer<typeof pageInfoSchema>

export function toPageInfo(page: number, pageSize: number, totalItems: number): PageInfo {
  return { page, pageSize, totalItems, totalPages: Math.ceil(totalItems / pageSize) }
}

// Rows to skip before the given page.
export function pageOffset(page: number, pageSize: number): number {
  return (page - FIRST_PAGE) * pageSize
}

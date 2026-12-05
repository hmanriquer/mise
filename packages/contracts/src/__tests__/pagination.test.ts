import { describe, expect, it } from "vitest"
import { FIRST_PAGE, pageNumberSchema, pageOffset, toPageInfo } from "../api/pagination"

const PAGE_SIZE = 50

describe("pagination", () => {
  it("starts at the first page when none is given and reads page numbers from text", () => {
    expect(pageNumberSchema.parse(undefined)).toBe(FIRST_PAGE)
    expect(pageNumberSchema.parse("3")).toBe(3)
  })

  it.each(["0", "-1", "1.5", "uno", ""])("rejects page %o", (page) => {
    expect(pageNumberSchema.safeParse(page).success).toBe(false)
  })

  it("skips the rows of the pages before", () => {
    expect(pageOffset(FIRST_PAGE, PAGE_SIZE)).toBe(0)
    expect(pageOffset(3, PAGE_SIZE)).toBe(100)
  })

  it.each([
    { totalItems: 0, totalPages: 0 },
    { totalItems: 1, totalPages: 1 },
    { totalItems: 50, totalPages: 1 },
    { totalItems: 51, totalPages: 2 },
  ])("counts $totalPages pages for $totalItems items", ({ totalItems, totalPages }) => {
    expect(toPageInfo(2, PAGE_SIZE, totalItems)).toEqual({
      page: 2,
      pageSize: PAGE_SIZE,
      totalItems,
      totalPages,
    })
  })
})

import { EXPORT_MAX_RANGE_DAYS } from "@workspace/contracts"
import { describe, expect, it } from "vitest"
import { attachmentFileName } from "../helpers/attachment-file-name"
import { defaultCustomRange, describeRange, isExportableRange } from "../helpers/export-range"

describe("describeRange", () => {
  it.each([
    [{ from: "2026-11-01", to: "2026-11-20" }, "Del 1 al 20 de noviembre de 2026 · 20 días"],
    [
      { from: "2026-10-28", to: "2026-11-02" },
      "Del 28 de octubre al 2 de noviembre de 2026 · 6 días",
    ],
    [
      { from: "2025-12-29", to: "2026-01-04" },
      "Del 29 de diciembre de 2025 al 4 de enero de 2026 · 7 días",
    ],
    [{ from: "2026-11-20", to: "2026-11-20" }, "El 20 de noviembre de 2026 · 1 día"],
  ])("describes %o", (range, label) => {
    expect(describeRange(range)).toBe(label)
  })
})

describe("export ranges", () => {
  it("starts the custom range at the first of this month", () => {
    expect(defaultCustomRange("2026-11-20")).toEqual({ from: "2026-11-01", to: "2026-11-20" })
  })

  it("allows a whole year, leap day included, and no more", () => {
    expect(isExportableRange({ from: "2024-01-01", to: "2024-12-31" })).toBe(true)
    expect(EXPORT_MAX_RANGE_DAYS).toBe(366)
    expect(isExportableRange({ from: "2024-01-01", to: "2025-01-01" })).toBe(false)
  })
})

describe("attachmentFileName", () => {
  it("reads the server's file name, or falls back", () => {
    const headers = new Headers({
      "content-disposition": 'attachment; filename="pedidos_2026-11-01_2026-11-20.csv"',
    })

    expect(attachmentFileName(headers, "pedidos.csv")).toBe("pedidos_2026-11-01_2026-11-20.csv")
    expect(attachmentFileName(new Headers(), "pedidos.csv")).toBe("pedidos.csv")
  })
})

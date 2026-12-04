import { describe, expect, it, vi } from "vitest"

vi.mock("@point-of-sale/receipt-printer-encoder", () => {
  throw new Error("The printing barrel must not load the ESC/POS encoder eagerly")
})

describe("printing barrel", () => {
  it("keeps the ESC/POS encoder out of its eager imports", async () => {
    const printing = await import("../index")

    expect(printing.buildKitchenTicket).toBeTypeOf("function")
    expect(printing.createBrowserPrintingService).toBeTypeOf("function")
  })
})

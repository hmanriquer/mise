import { CHANNEL, EXPORT_ERROR, PAYMENT_METHOD } from "@workspace/contracts"
import { describe, expect, it } from "vitest"
import { ERROR_CODES } from "../../shared"
import { createOwnerClient } from "../../shared/__tests__/support/owner-client"
import { EXPENSE_EXPORT_COLUMNS, ORDER_EXPORT_COLUMNS } from "../constants/export-columns"
import {
  COREANA_QUESO,
  EXPENSES_CSV_URL,
  ORDERS_CSV_URL,
  REFRESCO,
  rangeUrl,
  startExportSession,
} from "./support/export-client"
import { parseCsv, readBody, toRecords } from "./support/read-csv"

const NOVEMBER = { from: "2026-11-01", to: "2026-11-30" }
const UTF8_BOM_BYTES = [0xef, 0xbb, 0xbf]

describe("GET /api/v1/exports/orders.csv", () => {
  it("downloads UTF-8 CSV with a BOM, es-MX headers and a dated file name", async () => {
    const { owner } = await startExportSession()

    const response = await owner.request(rangeUrl(ORDERS_CSV_URL, NOVEMBER))

    expect(response.status).toBe(200)
    expect(response.headers.get("content-type")).toBe("text/csv; charset=utf-8")
    expect(response.headers.get("content-disposition")).toBe(
      'attachment; filename="pedidos_2026-11-01_2026-11-30.csv"',
    )
    const bytes = new Uint8Array(await response.clone().arrayBuffer())
    expect([...bytes.slice(0, UTF8_BOM_BYTES.length)]).toEqual(UTF8_BOM_BYTES)
    expect(parseCsv(await readBody(response))).toEqual([[...ORDER_EXPORT_COLUMNS]])
  })

  it("writes one row per line, repeats the order, keeps accents and shows voids", async () => {
    const { owner, fixtures } = await startExportSession()
    const counter = await fixtures.addOrder({
      businessDate: "2026-11-20",
      customerName: 'Peña, "La Reina"',
      lines: [
        { ...COREANA_QUESO, quantity: 2, unitCostCents: 1850 },
        { ...REFRESCO, quantity: 1 },
      ],
    })
    await fixtures.voidOrder(counter, "Cliente canceló")
    await fixtures.addOrder({
      businessDate: "2026-11-21",
      channel: CHANNEL.didiFood,
      paymentMethod: PAYMENT_METHOD.didiFood,
      externalRef: "DD-981",
      lines: [{ ...REFRESCO, quantity: 3 }],
    })

    const records = toRecords(
      await readBody(await owner.request(rangeUrl(ORDERS_CSV_URL, NOVEMBER))),
    )

    expect(records).toMatchObject([
      {
        Folio: "A-001",
        Cliente: 'Peña, "La Reina"',
        Variante: "Coreana · Queso",
        "Costo unitario": "18.50",
        "Total del pedido": "140.00",
        Cancelado: "Sí",
        "Motivo de cancelación": "Cliente canceló",
      },
      { Folio: "A-001", Producto: "Refresco", Importe: "30.00", "Costo unitario": "" },
      {
        Folio: "A-002",
        Canal: "DiDi Food",
        "Folio DiDi": "DD-981",
        Cantidad: "3",
        Cancelado: "No",
      },
    ])
  })

  it("leaves out orders outside the range", async () => {
    const { owner, fixtures } = await startExportSession()
    await fixtures.addOrder({ businessDate: "2026-10-31", lines: [{ ...REFRESCO, quantity: 1 }] })
    await fixtures.addOrder({ businessDate: "2026-12-01", lines: [{ ...REFRESCO, quantity: 1 }] })

    const body = await readBody(await owner.request(rangeUrl(ORDERS_CSV_URL, NOVEMBER)))

    expect(toRecords(body)).toEqual([])
  })

  it("accepts a whole leap year and refuses one day more with 400", async () => {
    const { owner } = await startExportSession()

    const year = await owner.request(
      rangeUrl(ORDERS_CSV_URL, { from: "2028-01-01", to: "2028-12-31" }),
    )
    const tooLong = await owner.request(
      rangeUrl(ORDERS_CSV_URL, { from: "2028-01-01", to: "2029-01-01" }),
    )

    expect(year.status).toBe(200)
    await year.body?.cancel()
    expect(tooLong.status).toBe(400)
    expect(await tooLong.json()).toEqual({ error: EXPORT_ERROR.rangeTooLarge })
  })

  it.each([
    ["a reversed range", { from: "2026-11-30", to: "2026-11-01" }],
    ["a missing end", { from: "2026-11-01" }],
  ])("returns 400 for %s", async (_, range) => {
    const { owner } = await startExportSession()

    const response = await owner.request(rangeUrl(ORDERS_CSV_URL, range))

    expect(response.status).toBe(400)
    expect(await response.json()).toEqual({ error: ERROR_CODES.invalidQuery })
  })

  it("returns 401 without a session", async () => {
    const response = await createOwnerClient().request(rangeUrl(ORDERS_CSV_URL, NOVEMBER))

    expect(response.status).toBe(401)
  })
})

describe("GET /api/v1/exports/expenses.csv", () => {
  it("lists live expenses with es-MX headers and leaves deleted ones out", async () => {
    const { owner, fixtures } = await startExportSession()
    await fixtures.addExpense({
      businessDate: "2026-11-18",
      amountCents: 18250,
      description: "Salchichas, queso",
      supplier: "Costco",
    })
    const deleted = await fixtures.addExpense({ businessDate: "2026-11-19", amountCents: 9999 })
    await fixtures.deleteExpense(deleted)

    const response = await owner.request(rangeUrl(EXPENSES_CSV_URL, NOVEMBER))

    expect(response.headers.get("content-disposition")).toBe(
      'attachment; filename="gastos_2026-11-01_2026-11-30.csv"',
    )
    const [header, ...rows] = parseCsv(await readBody(response))
    expect(header).toEqual([...EXPENSE_EXPORT_COLUMNS])
    expect(rows).toEqual([
      ["2026-11-18", "12:00", "Insumos", "Salchichas, queso", "Costco", "182.50"],
    ])
  })
})

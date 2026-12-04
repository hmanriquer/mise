import { CHANNEL, FIRST_PAGE, ORDER_STATUS } from "@workspace/contracts"
import { describe, expect, it } from "vitest"
import {
  DETAIL_STATUS,
  localDetailView,
  pickOrderDetail,
  toReprintOrder,
  withLocalVoid,
} from "../helpers/order-detail-view"
import { dateFilterLabel, describeTotals, exportPeriodLabel } from "../helpers/order-labels"
import { resolveOrdersView, searchWithFilters, toListQuery } from "../helpers/orders-view"
import {
  buildDetail,
  buildLocalOrder,
  DEVICE_CODE,
  soldMinutesAgo,
  TODAY,
  YESTERDAY,
} from "./support/order-fixtures"

const TOMORROW = "2026-11-21"

describe("resolveOrdersView", () => {
  it("shows today, every status and the first page by default", () => {
    const view = resolveOrdersView({}, TODAY, false)

    expect(toListQuery(view)).toEqual({
      from: TODAY,
      to: TODAY,
      status: ORDER_STATUS.all,
      page: FIRST_PAGE,
      channel: undefined,
      paymentMethod: undefined,
    })
  })

  it("reads a past date online, but never a future one", () => {
    expect(resolveOrdersView({ date: YESTERDAY, page: 2 }, TODAY, false)).toMatchObject({
      date: YESTERDAY,
      page: 2,
    })
    expect(resolveOrdersView({ date: TOMORROW }, TODAY, false).date).toBe(TODAY)
  })

  it("stays on today's first page offline", () => {
    expect(resolveOrdersView({ date: YESTERDAY, page: 2 }, TODAY, true)).toMatchObject({
      date: TODAY,
      page: FIRST_PAGE,
      offline: true,
    })
  })

  it("starts a new filter over at the first page and keeps the open order", () => {
    const search = { page: 3, pedido: "abc", channel: CHANNEL.counter }

    expect(searchWithFilters(search, { channel: CHANNEL.didiFood })).toEqual({
      pedido: "abc",
      channel: CHANNEL.didiFood,
      page: undefined,
    })
  })
})

describe("labels", () => {
  it("names today and past dates as the mocks do", () => {
    const today = resolveOrdersView({}, TODAY, false)
    const yesterday = resolveOrdersView({ date: YESTERDAY }, TODAY, false)

    expect(dateFilterLabel(today)).toBe("Hoy · viernes 20 de noviembre")
    expect(dateFilterLabel(yesterday)).toBe("Jueves 19 de noviembre")
    expect(exportPeriodLabel(today)).toBe("hoy, viernes 20 de noviembre")
    expect(exportPeriodLabel(yesterday)).toBe("jueves 19 de noviembre")
  })

  it("describes the totals with voided and queued orders only when there are any", () => {
    const totals = { orderCount: 18, salesCents: 248_000, voidedCount: 1, voidedCents: 4500 }

    expect(describeTotals({ ...totals, queuedCount: 0 })).toBe(
      "18 pedidos · $2,480.00 en ventas · 1 anulado ($45.00) no cuenta en los totales",
    )
    expect(describeTotals({ ...totals, voidedCount: 0, queuedCount: 3 })).toBe(
      "18 pedidos · $2,480.00 en ventas · 3 en cola",
    )
    expect(describeTotals({ ...totals, voidedCount: 2, voidedCents: 9000, queuedCount: 0 })).toBe(
      "18 pedidos · $2,480.00 en ventas · 2 anulados ($90.00) no cuentan en los totales",
    )
  })
})

describe("detail views", () => {
  it("reads a local sale as the detail sheet's order, lines numbered", () => {
    const local = buildLocalOrder({ voidedAt: soldMinutesAgo(1), voidReason: "Duplicado" })

    const detail = localDetailView(local, DEVICE_CODE)

    expect(detail).toMatchObject({
      id: local.id,
      folio: "A-043",
      deviceCode: DEVICE_CODE,
      voidReason: "Duplicado",
      flags: [],
    })
    expect(detail.items.map((item) => item.lineNumber)).toEqual([1])
  })

  it("shows a void queued here on top of the server's detail", () => {
    const detail = buildDetail()
    const local = buildLocalOrder({ id: detail.id, voidedAt: soldMinutesAgo(1), voidReason: "X" })

    expect(withLocalVoid(detail, local)).toMatchObject({ voidReason: "X" })
    expect(withLocalVoid(detail, undefined)).toBe(detail)
  })

  it("reprints the sale as it was sold", () => {
    const detail = buildDetail()

    expect(toReprintOrder(detail)).toMatchObject({
      folio: "A-039",
      items: detail.items,
      totalCents: 12000,
      cashReceivedCents: 20000,
    })
  })

  it("prefers the server's detail, else this device's record, else says it is unavailable", () => {
    const detail = buildDetail()
    const local = buildLocalOrder()
    const nothing = { unavailable: false, data: undefined }
    const failed = { unavailable: true, data: undefined }
    const known = { deviceCode: DEVICE_CODE }

    expect(pickOrderDetail({ server: { ...nothing, data: detail }, local, ...known })).toEqual({
      status: DETAIL_STATUS.ready,
      detail,
    })
    expect(pickOrderDetail({ server: failed, local, ...known })).toMatchObject({
      detail: { id: local.id },
    })
    expect(pickOrderDetail({ server: nothing, local: undefined, deviceCode: null })).toEqual({
      status: DETAIL_STATUS.loading,
    })
    expect(pickOrderDetail({ server: failed, local: undefined, deviceCode: null })).toEqual({
      status: DETAIL_STATUS.unavailable,
    })
  })
})

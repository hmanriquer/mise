import { screen, within } from "@testing-library/react"
import { CHANNEL, FIRST_PAGE, ORDER_FLAG, ORDER_STATUS, PAYMENT_METHOD } from "@workspace/contracts"
import { describe, expect, it } from "vitest"
import { LOCAL_ORDER_SYNC_STATE } from "@/features/sync"
import { ORDERS_COPY } from "../constants/copy"
import {
  buildLocalOrder,
  buildSummary,
  listResponse,
  soldMinutesAgo,
  YESTERDAY,
} from "./support/order-fixtures"
import { ordersPath, renderOrders, respondWithList } from "./support/render-orders"

const COPY = ORDERS_COPY
const SEPARATOR = COPY.summary.separator

async function rowOf(folio: string) {
  return screen.findByRole("row", { name: new RegExp(folio) })
}

describe("Pedidos list", () => {
  it("merges the server's orders with the sales still queued on this device", async () => {
    const server = buildSummary({ folio: "A-042" })
    const queued = buildLocalOrder({ order: { folioSeq: 43, totalCents: 7000 } })
    renderOrders({
      localOrders: [queued],
      list: respondWithList(
        listResponse([server], { orderCount: 1, salesCents: 8500, voidedCount: 0, voidedCents: 0 }),
      ),
    })

    expect(within(await rowOf("A-043")).getByText(COPY.status.pending)).toBeInTheDocument()
    expect(within(await rowOf("A-042")).getByText(COPY.status.synced)).toBeInTheDocument()
    expect(
      await screen.findByText(
        [COPY.summary.orders(2), COPY.summary.sales("$155.00"), COPY.summary.queued(1)].join(
          SEPARATOR,
        ),
      ),
    ).toBeInTheDocument()
  })

  it("shows a synced sale once, as the server has it", async () => {
    const synced = buildLocalOrder({ sync: { state: LOCAL_ORDER_SYNC_STATE.synced } })
    const server = buildSummary({ id: synced.id, folio: synced.folio })
    renderOrders({ localOrders: [synced], list: respondWithList(listResponse([server])) })

    await rowOf(synced.folio)
    expect(screen.getAllByRole("row", { name: new RegExp(synced.folio) })).toHaveLength(1)
  })

  it("marks voided orders and keeps them out of the totals", async () => {
    const voided = buildSummary({ folio: "A-040", totalCents: 4500, voidedAt: soldMinutesAgo(2) })
    renderOrders({
      list: respondWithList(
        listResponse([voided], { orderCount: 0, salesCents: 0, voidedCount: 1, voidedCents: 4500 }),
      ),
    })

    expect(within(await rowOf("A-040")).getByText(COPY.status.voided)).toBeInTheDocument()
    expect(
      screen.getByText(
        [
          COPY.summary.orders(0),
          COPY.summary.sales("$0.00"),
          COPY.summary.voided(1, "$45.00"),
        ].join(SEPARATOR),
      ),
    ).toBeInTheDocument()
  })

  it("shows the server's flags as badges", async () => {
    const drift = buildSummary({ folio: "A-041", flags: [ORDER_FLAG.priceDrift] })
    const skew = buildSummary({ folio: "B-007", flags: [ORDER_FLAG.clockSkew] })
    renderOrders({ list: respondWithList(listResponse([drift, skew])) })

    expect(within(await rowOf("A-041")).getByText(COPY.status.priceDrift)).toBeInTheDocument()
    expect(within(await rowOf("B-007")).getByText(COPY.status.clockSkew)).toBeInTheDocument()
  })

  it("asks the server for the date and filters in the address", async () => {
    const list = respondWithList(listResponse([]))
    renderOrders({
      list,
      initialPath: ordersPath({
        date: YESTERDAY,
        channel: CHANNEL.counter,
        paymentMethod: PAYMENT_METHOD.cash,
        status: ORDER_STATUS.voided,
      }),
    })

    expect(await screen.findByText(COPY.empty.title)).toBeInTheDocument()
    expect(list).toHaveBeenCalledWith(
      expect.objectContaining({
        from: YESTERDAY,
        to: YESTERDAY,
        channel: CHANNEL.counter,
        paymentMethod: PAYMENT_METHOD.cash,
        status: ORDER_STATUS.voided,
        page: FIRST_PAGE,
      }),
    )
  })

  it("offers to retry and still shows this device's sales when the server fails", async () => {
    const queued = buildLocalOrder()
    renderOrders({
      localOrders: [queued],
      list: async () => {
        throw new Error("500")
      },
    })

    expect(await screen.findByText(COPY.failure.list)).toBeInTheDocument()
    expect(screen.getByRole("button", { name: COPY.failure.retry })).toBeInTheDocument()
    expect(await rowOf(queued.folio)).toBeInTheDocument()
  })
})

describe("Pedidos offline", () => {
  it("lists only today's sales on this device and never asks the server", async () => {
    const queued = buildLocalOrder({ order: { folioSeq: 43 } })
    const synced = buildLocalOrder({
      order: { folioSeq: 42, totalCents: 4500 },
      sync: { state: LOCAL_ORDER_SYNC_STATE.synced },
    })
    const { gateway } = renderOrders({
      online: false,
      localOrders: [queued, synced],
      initialPath: ordersPath({ date: YESTERDAY }),
    })

    expect(await screen.findByText(COPY.offline.title)).toBeInTheDocument()
    expect(within(await rowOf("A-043")).getByText(COPY.status.pending)).toBeInTheDocument()
    expect(within(await rowOf("A-042")).getByText(COPY.status.synced)).toBeInTheDocument()
    expect(screen.getByRole("button", { name: COPY.offline.dateLocked })).toBeDisabled()
    expect(
      screen.getByText(
        [COPY.summary.orders(2), COPY.summary.sales("$115.00"), COPY.summary.queued(1)].join(
          SEPARATOR,
        ),
      ),
    ).toBeInTheDocument()
    expect(gateway.list).not.toHaveBeenCalled()
  })
})

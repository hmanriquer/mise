import { screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { CHANNEL, ORDER_FLAG, PAYMENT_METHOD } from "@workspace/contracts"
import { toast } from "sonner"
import { afterEach, describe, expect, it } from "vitest"
import { ORDERS_COPY } from "../constants/copy"
import {
  buildDetail,
  buildLocalOrder,
  buildSummary,
  listResponse,
  soldMinutesAgo,
} from "./support/order-fixtures"
import { ordersPath, renderOrders, respondWithList } from "./support/render-orders"

const COPY = ORDERS_COPY.detail
const REPRINT = { reprint: true }

async function openSheet(folio: string) {
  return screen.findByRole("dialog", { name: COPY.title(folio) })
}

describe("order detail sheet", () => {
  afterEach(() => {
    toast.dismiss()
  })

  it("opens from the list with the server's lines, customer and note", async () => {
    const user = userEvent.setup()
    const detail = buildDetail()
    renderOrders({
      list: respondWithList(listResponse([buildSummary({ id: detail.id, folio: detail.folio })])),
      details: [detail],
    })

    await user.click(await screen.findByRole("button", { name: ORDERS_COPY.table.open("A-039") }))

    const sheet = await openSheet("A-039")
    expect(await within(sheet).findByText("Mariana")).toBeInTheDocument()
    expect(within(sheet).getByText("Una sin chile")).toBeInTheDocument()
    expect(within(sheet).getByText(COPY.lineCount(1, "Malteada"))).toBeInTheDocument()
  })

  it("explains a price drift flag", async () => {
    const detail = buildDetail({ flags: [ORDER_FLAG.priceDrift] })
    renderOrders({ details: [detail], initialPath: ordersPath({ pedido: detail.id }) })

    const sheet = await openSheet("A-039")
    expect(await within(sheet).findByText(COPY.priceDriftTitle)).toBeInTheDocument()
    expect(within(sheet).getByText(COPY.priceDriftBody)).toBeInTheDocument()
  })

  it("reprints the customer ticket and the comanda marked as reprints", async () => {
    const user = userEvent.setup()
    const detail = buildDetail()
    const { actions } = renderOrders({
      details: [detail],
      initialPath: ordersPath({ pedido: detail.id }),
    })
    const sheet = await openSheet("A-039")
    await within(sheet).findByText("Mariana")

    await user.click(within(sheet).getByRole("button", { name: COPY.reprintTicket }))
    await user.click(within(sheet).getByRole("button", { name: COPY.reprintKitchen }))

    const printed = expect.objectContaining({ folio: "A-039", customerName: "Mariana" })
    expect(actions.printCustomerTicket).toHaveBeenCalledWith(printed, REPRINT)
    expect(actions.printKitchenTicket).toHaveBeenCalledWith(printed, REPRINT)
    expect(await screen.findAllByText(COPY.reprinted("A-039"))).not.toHaveLength(0)
  })

  it("offers only the comanda for a DiDi Food order", async () => {
    const detail = buildDetail({
      channel: CHANNEL.didiFood,
      paymentMethod: PAYMENT_METHOD.didiFood,
      cashReceivedCents: null,
      changeCents: null,
      externalRef: "DD-88231",
    })
    renderOrders({ details: [detail], initialPath: ordersPath({ pedido: detail.id }) })

    const sheet = await openSheet("A-039")
    expect(await within(sheet).findByText("DD-88231")).toBeInTheDocument()
    expect(within(sheet).getByRole("button", { name: COPY.reprintKitchen })).toBeInTheDocument()
    expect(within(sheet).queryByRole("button", { name: COPY.reprintTicket })).toBeNull()
  })

  it("shows a voided order's reason and offers only Cerrar", async () => {
    const detail = buildDetail({ voidedAt: soldMinutesAgo(1), voidReason: "Pedido duplicado" })
    renderOrders({ details: [detail], initialPath: ordersPath({ pedido: detail.id }) })

    const sheet = await openSheet("A-039")
    expect(await within(sheet).findByText("Pedido duplicado")).toBeInTheDocument()
    expect(within(sheet).getByText(COPY.voidedBody)).toBeInTheDocument()
    expect(within(sheet).getAllByRole("button", { name: COPY.close })).not.toHaveLength(0)
    expect(within(sheet).queryByRole("button", { name: COPY.void })).toBeNull()
    expect(within(sheet).queryByRole("button", { name: COPY.reprintKitchen })).toBeNull()
  })

  it("opens a queued sale from this device without asking the server", async () => {
    const queued = buildLocalOrder({ order: { folioSeq: 43, customerName: "Toño" } })
    const { gateway } = renderOrders({
      online: false,
      localOrders: [queued],
      initialPath: ordersPath({ pedido: queued.id }),
    })

    const sheet = await openSheet("A-043")
    expect(await within(sheet).findByText("Toño")).toBeInTheDocument()
    expect(gateway.detail).not.toHaveBeenCalled()
  })
})

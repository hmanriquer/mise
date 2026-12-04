import { screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { toast } from "sonner"
import { afterEach, describe, expect, it, vi } from "vitest"
import { ORDERS_COPY } from "../constants/copy"
import { buildDetail, NOW } from "./support/order-fixtures"
import { ordersPath, renderOrders } from "./support/render-orders"

const COPY = ORDERS_COPY.void
const [QUICK_REASON] = COPY.quickReasons

async function openVoidDialog() {
  const user = userEvent.setup()
  const detail = buildDetail()
  const rendered = renderOrders({
    details: [detail],
    initialPath: ordersPath({ pedido: detail.id }),
  })
  const sheet = await screen.findByRole("dialog", { name: ORDERS_COPY.detail.title(detail.folio) })
  await within(sheet).findByText("Mariana")
  await user.click(within(sheet).getByRole("button", { name: ORDERS_COPY.detail.void }))
  const dialog = await screen.findByRole("alertdialog", { name: COPY.title(detail.folio) })
  return { ...rendered, user, detail, dialog }
}

describe("void order", () => {
  afterEach(() => {
    toast.dismiss()
  })

  it("needs a reason before it voids", async () => {
    const { user, dialog, actions } = await openVoidDialog()

    await user.type(within(dialog).getByLabelText(COPY.reason), "   ")
    await user.click(within(dialog).getByRole("button", { name: COPY.confirm }))

    expect(await within(dialog).findByText(COPY.reasonRequired)).toBeInTheDocument()
    expect(actions.voidOrder).not.toHaveBeenCalled()
  })

  it("queues the void with a quick reason and confirms it", async () => {
    const { user, dialog, actions, detail } = await openVoidDialog()

    await user.click(within(dialog).getByRole("button", { name: QUICK_REASON }))
    expect(within(dialog).getByLabelText(COPY.reason)).toHaveValue(QUICK_REASON)
    await user.click(within(dialog).getByRole("button", { name: COPY.confirm }))

    expect(actions.voidOrder).toHaveBeenCalledWith({
      orderId: detail.id,
      reason: QUICK_REASON,
      voidedAt: NOW,
    })
    expect(await screen.findByText(COPY.voided(detail.folio))).toBeInTheDocument()
    expect(screen.queryByRole("alertdialog")).toBeNull()
  })

  it("sends a typed reason without surrounding spaces", async () => {
    const { user, dialog, actions, detail } = await openVoidDialog()

    await user.type(within(dialog).getByLabelText(COPY.reason), "  Se cobró dos veces ")
    await user.click(within(dialog).getByRole("button", { name: COPY.confirm }))

    expect(actions.voidOrder).toHaveBeenCalledWith(
      expect.objectContaining({ orderId: detail.id, reason: "Se cobró dos veces" }),
    )
  })

  it("closes without voiding on Cancelar", async () => {
    const { user, dialog, actions } = await openVoidDialog()

    await user.click(within(dialog).getByRole("button", { name: COPY.cancel }))

    expect(screen.queryByRole("alertdialog")).toBeNull()
    expect(actions.voidOrder).not.toHaveBeenCalled()
  })

  it("keeps the dialog open and says so when the outbox fails", async () => {
    const { user, dialog, actions } = await openVoidDialog()
    vi.mocked(actions.voidOrder).mockRejectedValueOnce(new Error("IndexedDB is full"))

    await user.click(within(dialog).getByRole("button", { name: QUICK_REASON }))
    await user.click(within(dialog).getByRole("button", { name: COPY.confirm }))

    expect(await screen.findByText(COPY.failed)).toBeInTheDocument()
    expect(screen.getByRole("alertdialog")).toBeInTheDocument()
  })
})

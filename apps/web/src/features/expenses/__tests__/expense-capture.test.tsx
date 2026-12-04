import { onlineManager } from "@tanstack/react-query"
import { screen, within } from "@testing-library/react"
import { EXPENSE_CATEGORY, toBusinessDate } from "@workspace/contracts"
import { afterEach, describe, expect, it } from "vitest"
import { EXPENSE_CATEGORY_LABELS } from "@/features/dashboard"
import { SHELL_LAYOUT } from "@/features/shared"
import { DeviceNotRegisteredError } from "@/features/sync"
import { EXPENSES_COPY } from "../constants/copy"
import { NOW, WEDNESDAY } from "./support/expense-fixtures"
import { registerButton, renderExpenses } from "./support/render-expenses"

const FORM = EXPENSES_COPY.form

function form() {
  return within(screen.getByRole("dialog", { name: FORM.newTitle }))
}

async function openRegister(options: Parameters<typeof renderExpenses>[0] = {}) {
  const rendered = renderExpenses(options)
  await rendered.user.click(await registerButton())
  await screen.findByRole("dialog", { name: FORM.newTitle })
  return rendered
}

describe("Registrar gasto", () => {
  afterEach(() => {
    onlineManager.setOnline(true)
  })

  it("opens with today, Insumos and the amount limit", async () => {
    await openRegister()

    expect(form().getByRole("button", { name: FORM.date })).toHaveTextContent(
      "Hoy, viernes 20 de noviembre",
    )
    expect(form().getByRole("combobox", { name: FORM.category })).toHaveTextContent(
      EXPENSE_CATEGORY_LABELS.supplies,
    )
    expect(form().getByText(FORM.amountHint)).toBeInTheDocument()
  })

  it("does not save without a valid amount and a description", async () => {
    const { user, recorder } = await openRegister()

    await user.type(form().getByLabelText(FORM.amount), "12.345")
    await user.click(form().getByRole("button", { name: FORM.save }))

    expect(await form().findByText(FORM.errors.amount)).toBeInTheDocument()
    expect(form().getByText(FORM.errors.description)).toBeInTheDocument()
    expect(form().getByLabelText(FORM.amount)).toHaveAttribute("aria-invalid", "true")
    expect(recorder.enqueueExpense).not.toHaveBeenCalled()
  })

  it("records offline through the outbox, in centavos, and closes with a toast", async () => {
    const { user, recorder } = await openRegister({ online: false })
    // The browser is offline too: TanStack Query would pause an ordinary mutation.
    onlineManager.setOnline(false)

    await user.type(form().getByLabelText(FORM.amount), "350")
    await user.click(form().getByRole("combobox", { name: FORM.category }))
    await user.click(await screen.findByRole("option", { name: EXPENSE_CATEGORY_LABELS.packaging }))
    await user.type(form().getByLabelText(FORM.description), "Vasos de 16 oz")
    await user.type(form().getByLabelText(FORM.supplier), "Desechables La Económica")
    await user.click(form().getByRole("button", { name: FORM.save }))

    expect(await screen.findByText(EXPENSES_COPY.toasts.recorded)).toBeInTheDocument()
    expect(recorder.enqueueExpense).toHaveBeenCalledExactlyOnceWith({
      category: EXPENSE_CATEGORY.packaging,
      amountCents: 35_000,
      description: "Vasos de 16 oz",
      supplier: "Desechables La Económica",
      spentAt: NOW,
    })
    expect(screen.queryByRole("dialog", { name: FORM.newTitle })).not.toBeInTheDocument()
  })

  it("dates the expense on the day picked in the calendar", async () => {
    const { user, recorder } = await openRegister()

    await user.type(form().getByLabelText(FORM.amount), "220")
    await user.type(form().getByLabelText(FORM.description), "Recarga de gas")
    await user.click(form().getByRole("button", { name: FORM.date }))
    await user.click(await screen.findByRole("button", { name: /18 de noviembre/ }))
    expect(form().getByRole("button", { name: FORM.date })).toHaveTextContent(
      "Miércoles 18 de noviembre",
    )
    await user.click(form().getByRole("button", { name: FORM.save }))

    await screen.findByText(EXPENSES_COPY.toasts.recorded)
    const [draft] = recorder.enqueueExpense.mock.calls[0] ?? []
    expect(toBusinessDate(draft?.spentAt ?? NOW)).toBe(WEDNESDAY)
  })

  it("keeps the form and explains when this device has no code yet", async () => {
    const { user } = await openRegister({
      recordExpense: async () => {
        throw new DeviceNotRegisteredError()
      },
    })

    await user.type(form().getByLabelText(FORM.amount), "350")
    await user.type(form().getByLabelText(FORM.description), "Aceite y harina")
    await user.click(form().getByRole("button", { name: FORM.save }))

    expect(await form().findByText(FORM.failures.deviceNotRegistered)).toBeInTheDocument()
    expect(form().getByLabelText(FORM.amount)).toHaveValue("350")
  })

  it("is a drawer on the tablet", async () => {
    const { user } = renderExpenses({ layout: SHELL_LAYOUT.tablet })

    await user.click(await registerButton())

    const drawer = await screen.findByRole("dialog", { name: FORM.newTitle })
    expect(drawer).toHaveAttribute("data-slot", "drawer-popup")
  })
})

import { screen, waitFor, within } from "@testing-library/react"
import { EXPENSE_CATEGORY, formatMxn } from "@workspace/contracts"
import { describe, expect, it } from "vitest"
import { EXPENSES_COPY } from "../constants/copy"
import { buildExpense } from "./support/expense-fixtures"
import { renderExpenses, rowActions } from "./support/render-expenses"

const FORM = EXPENSES_COPY.form
const DELETE = EXPENSES_COPY.deleteDialog

function editor() {
  return within(screen.getByRole("dialog", { name: FORM.editTitle }))
}

async function openEditor(rendered: ReturnType<typeof renderExpenses>, description: string) {
  await rendered.user.click(await rowActions(description))
  await rendered.user.click(await screen.findByRole("menuitem", { name: EXPENSES_COPY.table.edit }))
  await screen.findByRole("dialog", { name: FORM.editTitle })
}

describe("Editar gasto", () => {
  it("saves at the loaded version and shows the new amount in the list", async () => {
    const expense = buildExpense({ amountCents: 67_000, version: 2 })
    const rendered = renderExpenses({ expenses: [expense] })
    await openEditor(rendered, expense.description)

    expect(editor().getByLabelText(FORM.amount)).toHaveValue("670.00")
    await rendered.user.clear(editor().getByLabelText(FORM.amount))
    await rendered.user.type(editor().getByLabelText(FORM.amount), "690")
    await rendered.user.click(editor().getByRole("button", { name: FORM.saveChanges }))

    expect(await screen.findByText(EXPENSES_COPY.toasts.saved)).toBeInTheDocument()
    expect(rendered.api.patches).toEqual([
      expect.objectContaining({ version: 2, amountCents: 69_000, spentAt: expense.spentAt }),
    ])
    expect(await screen.findByRole("cell", { name: formatMxn(69_000) })).toBeInTheDocument()
    expect(screen.queryByRole("dialog", { name: FORM.editTitle })).not.toBeInTheDocument()
  })

  it("with a stale version says it changed on another device and reloads it", async () => {
    const expense = buildExpense({ description: "Harina, aceite y Flamin' Hot" })
    const rendered = renderExpenses({ expenses: [expense] })
    await openEditor(rendered, expense.description)
    rendered.api.changeElsewhere(expense.id, { amountCents: 71_000, supplier: "Costco" })

    await rendered.user.clear(editor().getByLabelText(FORM.amount))
    await rendered.user.type(editor().getByLabelText(FORM.amount), "690")
    await rendered.user.click(editor().getByRole("button", { name: FORM.saveChanges }))

    expect(await editor().findByText(FORM.conflictTitle)).toBeInTheDocument()
    expect(editor().getByText(FORM.conflictBody)).toBeInTheDocument()
    expect(editor().getByLabelText(FORM.amount)).toHaveValue("710.00")
    expect(rendered.api.stored(expense.id)?.amountCents).toBe(71_000)

    await rendered.user.click(editor().getByRole("button", { name: FORM.saveChanges }))

    expect(await screen.findByText(EXPENSES_COPY.toasts.saved)).toBeInTheDocument()
    expect(rendered.api.patches.at(-1)).toMatchObject({ version: expense.version + 1 })
  })

  it("says why nothing was saved when the API cannot be reached", async () => {
    const expense = buildExpense()
    const rendered = renderExpenses({ expenses: [expense] })
    await openEditor(rendered, expense.description)
    rendered.api.fetch.mockRejectedValueOnce(new TypeError("Failed to fetch"))

    await rendered.user.click(editor().getByRole("button", { name: FORM.saveChanges }))

    expect(await editor().findByText(FORM.failures.notSaved)).toBeInTheDocument()
  })
})

describe("Eliminar gasto", () => {
  it("asks first, then takes the expense out of the list and the totals", async () => {
    const kept = buildExpense({
      category: EXPENSE_CATEGORY.packaging,
      amountCents: 23_000,
      description: "Charolas",
    })
    const deleted = buildExpense({ amountCents: 78_000, description: "Salchicha" })
    const rendered = renderExpenses({ expenses: [kept, deleted] })
    expect(await screen.findByText(formatMxn(101_000))).toBeInTheDocument()

    await rendered.user.click(await rowActions(deleted.description))
    await rendered.user.click(
      await screen.findByRole("menuitem", { name: EXPENSES_COPY.table.delete }),
    )
    const confirm = await screen.findByRole("alertdialog", { name: DELETE.title })
    await rendered.user.click(within(confirm).getByRole("button", { name: DELETE.confirm }))

    expect(await screen.findByText(EXPENSES_COPY.toasts.deleted)).toBeInTheDocument()
    await waitFor(() => expect(screen.queryByText(deleted.description)).not.toBeInTheDocument())
    expect(screen.getAllByText(formatMxn(23_000)).length).toBeGreaterThan(0)
    expect(screen.queryByText(formatMxn(101_000))).not.toBeInTheDocument()
    expect(rendered.api.stored(deleted.id)).toBeUndefined()
  })

  it("from the editor, with a stale version, reloads the expense instead of deleting it", async () => {
    const expense = buildExpense()
    const rendered = renderExpenses({ expenses: [expense] })
    await openEditor(rendered, expense.description)
    rendered.api.changeElsewhere(expense.id, { amountCents: 12_300 })

    await rendered.user.click(editor().getByRole("button", { name: FORM.delete }))
    const confirm = await screen.findByRole("alertdialog", { name: DELETE.title })
    await rendered.user.click(within(confirm).getByRole("button", { name: DELETE.confirm }))

    expect(await editor().findByText(FORM.conflictTitle)).toBeInTheDocument()
    expect(editor().getByLabelText(FORM.amount)).toHaveValue("123.00")
    expect(rendered.api.stored(expense.id)).toBeDefined()
  })
})

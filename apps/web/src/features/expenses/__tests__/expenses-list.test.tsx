import { screen, waitFor, within } from "@testing-library/react"
import { EXPENSE_CATEGORY, formatMxn } from "@workspace/contracts"
import { describe, expect, it } from "vitest"
import { EXPENSE_CATEGORY_LABELS } from "@/features/dashboard"
import { EXPENSES_COPY } from "../constants/copy"
import { buildExpense, mockWeekExpenses, SUPPLIES_BALANCE_CENTS } from "./support/expense-fixtures"
import { registerButton, renderExpenses, rowActions } from "./support/render-expenses"

const COPY = EXPENSES_COPY

async function totalsByCategory() {
  const list = await screen.findByRole("list", { name: COPY.totals.title })
  return within(list)
    .getAllByRole("listitem")
    .map((item) => item.textContent)
}

describe("Gastos list", () => {
  it("lists this week's expenses newest first with the API's totals by category", async () => {
    renderExpenses({ expenses: mockWeekExpenses() })

    expect(
      await screen.findByText("Harina, aceite y Flamin' Hot", { selector: "p" }),
    ).toBeInTheDocument()
    expect(screen.getByRole("heading", { level: 1, name: COPY.title })).toBeInTheDocument()
    expect(screen.getByText("Semana del 16 al 22 de noviembre")).toBeInTheDocument()
    const rows = screen.getAllByRole("row").slice(1)
    expect(rows.map((row) => within(row).getAllByRole("cell")[0]?.textContent)).toEqual([
      "Vie 20",
      "Vie 20",
      "Vie 20",
      "Mié 18",
    ])
    expect(within(rows[2] as HTMLElement).getByText(COPY.table.noSupplier)).toBeInTheDocument()

    expect(await totalsByCategory()).toEqual([
      `${EXPENSE_CATEGORY_LABELS.supplies}${formatMxn(145_000)}`,
      `${EXPENSE_CATEGORY_LABELS.packaging}${formatMxn(23_000)}`,
      `${EXPENSE_CATEGORY_LABELS.utilities}${formatMxn(20_000)}`,
      `${EXPENSE_CATEGORY_LABELS.other}${formatMxn(0)}`,
    ])
    expect(screen.getByText(formatMxn(188_000))).toBeInTheDocument()
    expect(await screen.findByText(formatMxn(SUPPLIES_BALANCE_CENTS))).toBeInTheDocument()
  })

  it("filters by category through the API", async () => {
    const { user, api } = renderExpenses({ expenses: mockWeekExpenses() })
    await screen.findByText("Charolas, vasos y popotes")

    await user.click(screen.getByRole("combobox", { name: COPY.table.category }))
    await user.click(await screen.findByRole("option", { name: EXPENSE_CATEGORY_LABELS.packaging }))

    await waitFor(() =>
      expect(screen.queryByText("Salchicha y queso para banderillas")).not.toBeInTheDocument(),
    )
    expect(screen.getByText("Charolas, vasos y popotes")).toBeInTheDocument()
    const lastList = api.requestsOf("GET").at(-1)
    expect(new URL(lastList?.url ?? "").searchParams.get("category")).toBe(
      EXPENSE_CATEGORY.packaging,
    )
  })

  it("says when the period has no expenses", async () => {
    renderExpenses({ expenses: [] })

    expect(await screen.findByText(COPY.table.empty)).toBeInTheDocument()
  })

  it("offline: keeps Registrar gasto, says the list needs a connection and locks edit and delete", async () => {
    const expense = buildExpense()
    renderExpenses({ expenses: [expense], online: false })

    expect(await screen.findByText(COPY.offline.title)).toBeInTheDocument()
    expect(await registerButton()).toBeEnabled()
    expect(await rowActions(expense.description)).toBeDisabled()
  })
})

describe("Gastos row actions", () => {
  it("offers Editar and Eliminar online", async () => {
    const expense = buildExpense()
    const { user } = renderExpenses({ expenses: [expense] })

    await user.click(await rowActions(expense.description))

    expect(await screen.findByRole("menuitem", { name: COPY.table.edit })).toBeInTheDocument()
    expect(screen.getByRole("menuitem", { name: COPY.table.delete })).toBeInTheDocument()
  })
})

import {
  API_PATH_PREFIX,
  API_VERSION_PREFIX,
  EXPENSE_CATEGORY,
  EXPENSE_ERROR,
  EXPENSE_VERSION_QUERY_PARAM,
  EXPENSES_PAGE_SIZE,
  EXPENSES_PATH,
  type Expense,
  type ExpenseListResponse,
  FIRST_PAGE,
  REPORT_SUMMARY_PATH,
  toBusinessDate,
  type UpdateExpenseRequest,
  updateExpenseRequestSchema,
} from "@workspace/contracts"
import { vi } from "vitest"
import { buildSummary, SUPPLIES_BALANCE_CENTS, TODAY } from "./expense-fixtures"

const API_BASE = `${API_PATH_PREFIX}${API_VERSION_PREFIX}`
const EXPENSE_ID_PATTERN = new RegExp(`^${EXPENSES_PATH}/([^/]+)$`)
const NO_CONTENT = 204
const NOT_FOUND = 404
const CONFLICT = 409

function listFor(expenses: Expense[], params: URLSearchParams): ExpenseListResponse {
  const from = params.get("from") ?? TODAY
  const to = params.get("to") ?? TODAY
  const category = params.get("category")
  const matches = expenses
    .filter((expense) => expense.businessDate >= from && expense.businessDate <= to)
    .filter((expense) => category === null || expense.category === category)
    .sort((a, b) => b.spentAt - a.spentAt)
  const sum = (rows: Expense[]) => rows.reduce((total, row) => total + row.amountCents, 0)
  return {
    page: FIRST_PAGE,
    pageSize: EXPENSES_PAGE_SIZE,
    totalItems: matches.length,
    totalPages: Math.ceil(matches.length / EXPENSES_PAGE_SIZE),
    items: matches,
    totals: {
      totalCents: sum(matches),
      byCategory: Object.values(EXPENSE_CATEGORY).map((value) => ({
        category: value,
        amountCents: sum(matches.filter((expense) => expense.category === value)),
      })),
    },
  }
}

// An in-memory stand-in for /api/v1/expenses and the report, with the server's version rules,
// reached through the real Ky client.
export function createFakeExpensesApi(initial: Expense[]) {
  const expenses = new Map(initial.map((expense) => [expense.id, expense]))
  const live = () => [...expenses.values()]
  const patches: UpdateExpenseRequest[] = []

  function write(id: string, version: number, change: (expense: Expense) => Expense | null) {
    const current = expenses.get(id)
    if (current === undefined) {
      return Response.json({ error: EXPENSE_ERROR.notFound }, { status: NOT_FOUND })
    }
    if (current.version !== version) {
      return Response.json({ error: EXPENSE_ERROR.versionConflict }, { status: CONFLICT })
    }
    const next = change(current)
    next === null ? expenses.delete(id) : expenses.set(id, next)
    return next === null ? new Response(null, { status: NO_CONTENT }) : Response.json(next)
  }

  async function respond(request: Request): Promise<Response> {
    const url = new URL(request.url)
    const path = url.pathname.slice(API_BASE.length)
    if (path === REPORT_SUMMARY_PATH) {
      return Response.json(buildSummary(TODAY, SUPPLIES_BALANCE_CENTS))
    }
    if (path === EXPENSES_PATH) {
      return Response.json(listFor(live(), url.searchParams))
    }
    const id = decodeURIComponent(EXPENSE_ID_PATTERN.exec(path)?.[1] ?? "")
    if (request.method === "PATCH") {
      const body = updateExpenseRequestSchema.parse(await request.json())
      patches.push(body)
      return write(id, body.version, (current) => {
        const spentAt = body.spentAt ?? current.spentAt
        return {
          ...current,
          ...body,
          businessDate: toBusinessDate(spentAt),
          version: current.version + 1,
        }
      })
    }
    if (request.method === "DELETE") {
      const version = Number(url.searchParams.get(EXPENSE_VERSION_QUERY_PARAM))
      return write(id, version, () => null)
    }
    const expense = expenses.get(id)
    return expense === undefined
      ? Response.json({ error: EXPENSE_ERROR.notFound }, { status: NOT_FOUND })
      : Response.json(expense)
  }

  const fetch = vi.fn(respond)
  return {
    fetch,
    patches,
    stored: (id: string) => expenses.get(id),
    // Another device saved this expense: its version moves on.
    changeElsewhere(id: string, change: Partial<Expense>) {
      const current = expenses.get(id)
      if (current !== undefined) {
        expenses.set(id, { ...current, ...change, version: current.version + 1 })
      }
    },
    requestsOf: (method: string) =>
      fetch.mock.calls.map(([request]) => request).filter((request) => request.method === method),
  }
}

export type FakeExpensesApi = ReturnType<typeof createFakeExpensesApi>

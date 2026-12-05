import {
  deleteExpenseQuerySchema,
  EXPENSE_ERROR,
  EXPENSE_PATH,
  EXPENSES_PATH,
  expenseListQuerySchema,
  updateExpenseRequestSchema,
} from "@workspace/contracts"
import { type Context, Hono } from "hono"
import { type AppEnv, ERROR_CODES, HTTP_STATUS } from "../../shared"
import { expenseServiceFrom } from "../providers/expense-service-provider"
import { EXPENSE_OUTCOME, type ExpenseNotWritten } from "../services/expense-service"

function unwrittenResponse(c: Context<AppEnv>, { outcome }: ExpenseNotWritten) {
  return outcome === EXPENSE_OUTCOME.notFound
    ? c.json({ error: EXPENSE_ERROR.notFound }, HTTP_STATUS.notFound)
    : c.json({ error: EXPENSE_ERROR.versionConflict }, HTTP_STATUS.conflict)
}

export const expenseRoutes = new Hono<AppEnv>()
  .get(EXPENSES_PATH, async (c) => {
    const query = expenseListQuerySchema.safeParse(c.req.query())
    if (!query.success) {
      return c.json({ error: ERROR_CODES.invalidQuery }, HTTP_STATUS.badRequest)
    }
    return c.json(await expenseServiceFrom(c.var).list(query.data), HTTP_STATUS.ok)
  })
  .get(EXPENSE_PATH, async (c) => {
    const expense = await expenseServiceFrom(c.var).find(c.req.param("id"))
    if (expense === null) {
      return c.json({ error: EXPENSE_ERROR.notFound }, HTTP_STATUS.notFound)
    }
    return c.json(expense, HTTP_STATUS.ok)
  })
  .patch(EXPENSE_PATH, async (c) => {
    const request = updateExpenseRequestSchema.safeParse(await c.req.json().catch(() => null))
    if (!request.success) {
      return c.json({ error: ERROR_CODES.invalidBody }, HTTP_STATUS.badRequest)
    }
    const result = await expenseServiceFrom(c.var).update(c.req.param("id"), request.data)
    if (result.outcome !== EXPENSE_OUTCOME.saved) {
      return unwrittenResponse(c, result)
    }
    return c.json(result.expense, HTTP_STATUS.ok)
  })
  .delete(EXPENSE_PATH, async (c) => {
    const query = deleteExpenseQuerySchema.safeParse(c.req.query())
    if (!query.success) {
      return c.json({ error: ERROR_CODES.invalidQuery }, HTTP_STATUS.badRequest)
    }
    const result = await expenseServiceFrom(c.var).remove(c.req.param("id"), query.data.version)
    if (result.outcome !== EXPENSE_OUTCOME.deleted) {
      return unwrittenResponse(c, result)
    }
    return c.body(null, HTTP_STATUS.noContent)
  })

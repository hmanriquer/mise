import { CATALOG_ERROR, CATALOG_ID_PARAM } from "@workspace/contracts"
import type { Context } from "hono"
import type { z } from "zod"
import { type AppEnv, type AppVariables, ERROR_CODES, HTTP_STATUS } from "../../shared"
import { EDIT_OUTCOME } from "../constants/catalog-edit"
import type { EditResult } from "../types/edit-result"

type SuccessStatus = typeof HTTP_STATUS.ok | typeof HTTP_STATUS.created

// What a route hands its service: the parsed body, the `:id` path param ("" without one)
// and the request's variables to build the service from.
type EditInput<Body> = { body: Body; id: string; variables: AppVariables }

const NO_ID = ""

// Every catalog edit: zod-validated body → service → 200/201, 404, or 409 with stale ids.
export function editHandler<Schema extends z.ZodType, Value extends object>(
  schema: Schema,
  run: (input: EditInput<z.infer<Schema>>) => Promise<EditResult<Value>>,
  successStatus: SuccessStatus = HTTP_STATUS.ok,
) {
  return async (c: Context<AppEnv>) => {
    const body = schema.safeParse(await c.req.json().catch(() => null))
    if (!body.success) {
      return c.json({ error: ERROR_CODES.invalidBody }, HTTP_STATUS.badRequest)
    }
    const id = c.req.param(CATALOG_ID_PARAM) ?? NO_ID
    const result = await run({ body: body.data, id, variables: c.var })
    if (result.outcome === EDIT_OUTCOME.notFound) {
      return c.json({ error: CATALOG_ERROR.notFound }, HTTP_STATUS.notFound)
    }
    if (result.outcome === EDIT_OUTCOME.stale) {
      const conflict = { error: CATALOG_ERROR.staleVersion, staleIds: result.staleIds }
      return c.json(conflict, HTTP_STATUS.conflict)
    }
    return c.json(result.value, successStatus)
  }
}

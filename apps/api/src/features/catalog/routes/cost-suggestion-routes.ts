import {
  acceptCostSuggestionsRequestSchema,
  COST_SUGGESTIONS_ACCEPT_PATH,
  COST_SUGGESTIONS_PATH,
  costSuggestionsQuerySchema,
} from "@workspace/contracts"
import { Hono } from "hono"
import { type AppEnv, ERROR_CODES, HTTP_STATUS } from "../../shared"
import { variantEditServiceFrom } from "../providers/catalog-edit-providers"
import { costSuggestionServiceFrom } from "../providers/cost-suggestion-provider"
import { editHandler } from "./edit-handler"

export const costSuggestionRoutes = new Hono<AppEnv>()
  .get(COST_SUGGESTIONS_PATH, async (c) => {
    const query = costSuggestionsQuerySchema.safeParse(c.req.query())
    if (!query.success) {
      return c.json({ error: ERROR_CODES.invalidQuery }, HTTP_STATUS.badRequest)
    }
    const suggestions = await costSuggestionServiceFrom(c.var).suggest(query.data)
    return c.json(suggestions, HTTP_STATUS.ok)
  })
  .post(
    COST_SUGGESTIONS_ACCEPT_PATH,
    editHandler(acceptCostSuggestionsRequestSchema, ({ body, variables }) =>
      variantEditServiceFrom(variables).acceptSuggestedCosts(body),
    ),
  )

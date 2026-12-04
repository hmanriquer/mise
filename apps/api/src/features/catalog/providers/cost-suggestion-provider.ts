import { type AppVariables, systemClock } from "../../shared"
import { createCostSuggestionRepository } from "../repositories/cost-suggestion-repository"
import { createCostSuggestionService } from "../services/cost-suggestion-service"

export function costSuggestionServiceFrom({ db }: Pick<AppVariables, "db">) {
  return createCostSuggestionService({
    suggestions: createCostSuggestionRepository(db),
    clock: systemClock,
  })
}

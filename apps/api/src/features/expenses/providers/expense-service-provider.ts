import { type AppVariables, randomIdGenerator, systemClock } from "../../shared"
import { createExpenseRepository } from "../repositories/expense-repository"
import { createExpenseService } from "../services/expense-service"

export function expenseServiceFrom(variables: Pick<AppVariables, "db">) {
  return createExpenseService({
    expenses: createExpenseRepository(variables.db),
    clock: systemClock,
    idGenerator: randomIdGenerator,
  })
}

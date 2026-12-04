import { type AppVariables, randomIdGenerator, systemClock } from "../../shared"
import { createProfileRepository } from "../repositories/profile-repository"
import { createProfileService } from "../services/profile-service"

export function profileServiceFrom(variables: Pick<AppVariables, "db">) {
  return createProfileService({
    profiles: createProfileRepository(variables.db),
    clock: systemClock,
    idGenerator: randomIdGenerator,
  })
}

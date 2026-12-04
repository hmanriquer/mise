import { type AppVariables, randomIdGenerator, systemClock } from "../../shared"
import { createDeviceRepository } from "../repositories/device-repository"
import { createDeviceService } from "../services/device-service"

export function deviceServiceFrom(variables: Pick<AppVariables, "db">) {
  return createDeviceService({
    devices: createDeviceRepository(variables.db),
    clock: systemClock,
    idGenerator: randomIdGenerator,
  })
}

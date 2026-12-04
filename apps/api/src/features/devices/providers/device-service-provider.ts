import { type AppVariables, randomIdGenerator, systemClock } from "../../shared"
import { createDeviceManagementRepository } from "../repositories/device-management-repository"
import { createDeviceRepository } from "../repositories/device-repository"
import { createDeviceManagementService } from "../services/device-management-service"
import { createDeviceService } from "../services/device-service"

export function deviceServiceFrom(variables: Pick<AppVariables, "db">) {
  return createDeviceService({
    devices: createDeviceRepository(variables.db),
    clock: systemClock,
    idGenerator: randomIdGenerator,
  })
}

export function deviceManagementServiceFrom(variables: Pick<AppVariables, "db">) {
  return createDeviceManagementService({
    devices: createDeviceManagementRepository(variables.db),
    clock: systemClock,
    idGenerator: randomIdGenerator,
  })
}

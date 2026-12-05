import { DeviceNotRegisteredError } from "@/features/sync"
import { EXPENSES_COPY } from "../constants/copy"

const FAILURES = EXPENSES_COPY.form.failures

// A device without its code cannot record events yet; anything else wrote nothing and can be retried.
export function toRecordFailure(error: unknown): string {
  return error instanceof DeviceNotRegisteredError
    ? FAILURES.deviceNotRegistered
    : FAILURES.notRecorded
}

import { SYNC_FEATURE_COPY } from "../constants/copy"
import {
  type ClaimDeviceResult,
  DEVICE_OUTCOME,
  type RegisterDeviceResult,
} from "../types/gateways"

const COPY = SYNC_FEATURE_COPY.deviceRegistration

// Null while nothing went wrong. A thrown error (storage failed) reads like a failed request.
export function describeRegistrationFailure(
  result: RegisterDeviceResult | undefined,
  error: Error | null,
): string | null {
  if (error !== null || result?.outcome === DEVICE_OUTCOME.failed) {
    return COPY.failed
  }
  return result?.outcome === DEVICE_OUTCOME.codesExhausted ? COPY.codesExhausted : null
}

// The same for taking back a device: one revoked or removed meanwhile can't be taken back.
export function describeClaimFailure(
  result: ClaimDeviceResult | undefined,
  error: Error | null,
): string | null {
  if (error !== null || result?.outcome === DEVICE_OUTCOME.failed) {
    return COPY.failed
  }
  const unavailable =
    result?.outcome === DEVICE_OUTCOME.revoked || result?.outcome === DEVICE_OUTCOME.notFound
  return unavailable ? COPY.claim.unavailable : null
}

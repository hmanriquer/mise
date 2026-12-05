import type { DeviceSummary } from "@workspace/contracts"

// What the dialog shows of an active device the owner can take back.
export type ClaimableDevice = Pick<DeviceSummary, "id" | "code" | "label">

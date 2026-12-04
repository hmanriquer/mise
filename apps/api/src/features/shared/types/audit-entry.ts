import type { AuditAction } from "@workspace/contracts"

// Details are small facts (method, outcome, counts). Never passwords, tokens or credentials.
// NULL records an unknown value, such as a cost before the owner entered one.
export type AuditDetails = Record<string, string | number | boolean | null>

export type AuditEntry = {
  action: AuditAction
  entityType?: string
  entityId?: string
  details?: AuditDetails
}

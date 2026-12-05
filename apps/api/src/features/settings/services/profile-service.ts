import {
  AUDIT_ACTION,
  type BusinessProfile,
  type UpdateBusinessProfileRequest,
} from "@workspace/contracts"
import { BUSINESS_PROFILE_ID } from "@workspace/db"
import { buildAuditLogRow, type Clock, type IdGenerator } from "../../shared"
import { CHANGED_FIELDS_SEPARATOR, PROFILE_ENTITY_TYPE } from "../constants/profile-settings"
import { changedProfileFields } from "../helpers/changed-profile-fields"
import type { ProfileRepository } from "../repositories/profile-repository"
import type { EditableProfileField } from "../types/profile-fields"

export const PROFILE_OUTCOME = {
  found: "found",
  notFound: "not_found",
  versionConflict: "version_conflict",
} as const

export type ProfileResult =
  | { outcome: typeof PROFILE_OUTCOME.found; profile: BusinessProfile }
  | { outcome: typeof PROFILE_OUTCOME.notFound }
  | { outcome: typeof PROFILE_OUTCOME.versionConflict }

type ProfileServiceDependencies = {
  profiles: ProfileRepository
  clock: Clock
  idGenerator: IdGenerator
}

export function createProfileService({ profiles, clock, idGenerator }: ProfileServiceDependencies) {
  function auditRow(changedFields: EditableProfileField[], occurredAt: number) {
    return buildAuditLogRow(
      {
        action: AUDIT_ACTION.profileUpdated,
        entityType: PROFILE_ENTITY_TYPE,
        entityId: String(BUSINESS_PROFILE_ID),
        details: { changedFields: changedFields.join(CHANGED_FIELDS_SEPARATOR) },
      },
      { id: idGenerator.next(), occurredAt },
    )
  }

  return {
    async get(): Promise<ProfileResult> {
      const profile = await profiles.find()
      return profile
        ? { outcome: PROFILE_OUTCOME.found, profile }
        : { outcome: PROFILE_OUTCOME.notFound }
    },

    // Optimistic concurrency: a save based on an older version gets a conflict, never a merge.
    async update({ version, ...next }: UpdateBusinessProfileRequest): Promise<ProfileResult> {
      const current = await profiles.find()
      if (!current) {
        return { outcome: PROFILE_OUTCOME.notFound }
      }
      if (current.version !== version) {
        return { outcome: PROFILE_OUTCOME.versionConflict }
      }
      const changedFields = changedProfileFields(current, next)
      if (changedFields.length === 0) {
        return { outcome: PROFILE_OUTCOME.found, profile: current }
      }
      const now = clock.now()
      const updated = await profiles.updateWithAudit(
        { ...next, expectedVersion: version, updatedAt: now },
        auditRow(changedFields, now),
      )
      return updated
        ? { outcome: PROFILE_OUTCOME.found, profile: updated }
        : { outcome: PROFILE_OUTCOME.versionConflict }
    },
  }
}

export type ProfileService = ReturnType<typeof createProfileService>

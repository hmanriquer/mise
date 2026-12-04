import type { BusinessProfile } from "@workspace/contracts"
import type { EDITABLE_PROFILE_FIELDS } from "../constants/profile-settings"

export type EditableProfileField = (typeof EDITABLE_PROFILE_FIELDS)[number]

export type EditableProfile = Pick<BusinessProfile, EditableProfileField>

export type ProfileChange = EditableProfile & { expectedVersion: number; updatedAt: number }

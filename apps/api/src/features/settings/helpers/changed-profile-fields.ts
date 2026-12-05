import { EDITABLE_PROFILE_FIELDS } from "../constants/profile-settings"
import type { EditableProfile, EditableProfileField } from "../types/profile-fields"

// The fields whose value differs, in a stable order, for the audit entry.
export function changedProfileFields(
  current: EditableProfile,
  next: EditableProfile,
): EditableProfileField[] {
  return EDITABLE_PROFILE_FIELDS.filter((field) => current[field] !== next[field])
}

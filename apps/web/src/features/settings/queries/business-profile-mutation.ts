import { useMutation, useQueryClient } from "@tanstack/react-query"
import {
  type BusinessProfile,
  businessProfileSchema,
  SETTINGS_PROFILE_PATH,
} from "@workspace/contracts"
import { BUSINESS_PROFILE_QUERY_KEY } from "@/features/printing"
import { HTTP_STATUS, useApiClient } from "@/features/shared"
import { toUpdateRequest } from "../helpers/business-profile-form"
import type { BusinessProfileForm } from "../types/business-profile-form"

export const PROFILE_SAVE_OUTCOME = {
  saved: "saved",
  // Another device saved first: the form reloads the new version.
  conflict: "conflict",
} as const

export type ProfileSaveResult =
  | { outcome: typeof PROFILE_SAVE_OUTCOME.saved; profile: BusinessProfile }
  | { outcome: typeof PROFILE_SAVE_OUTCOME.conflict }

interface ProfileSave {
  form: BusinessProfileForm
  version: number
}

const NO_HTTP_ERRORS = { throwHttpErrors: false } as const

// PUT /settings/profile with the loaded version. Printing reads the same query, so the next
// ticket prints the new texts.
export function useSaveBusinessProfile() {
  const api = useApiClient()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ form, version }: ProfileSave): Promise<ProfileSaveResult> => {
      const response = await api.put(SETTINGS_PROFILE_PATH, {
        json: toUpdateRequest(form, version),
        ...NO_HTTP_ERRORS,
      })
      if (response.status === HTTP_STATUS.conflict) {
        return { outcome: PROFILE_SAVE_OUTCOME.conflict }
      }
      if (!response.ok) {
        throw new Error(String(response.status))
      }
      return {
        outcome: PROFILE_SAVE_OUTCOME.saved,
        profile: businessProfileSchema.parse(await response.json()),
      }
    },
    onSuccess: (result) => {
      if (result.outcome === PROFILE_SAVE_OUTCOME.saved) {
        queryClient.setQueryData(BUSINESS_PROFILE_QUERY_KEY, result.profile)
      }
      return queryClient.invalidateQueries({ queryKey: BUSINESS_PROFILE_QUERY_KEY })
    },
  })
}

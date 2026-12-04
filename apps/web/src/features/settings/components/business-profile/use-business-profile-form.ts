import { useForm } from "@tanstack/react-form"
import type { BusinessProfile } from "@workspace/contracts"
import { toBusinessProfileForm } from "../../helpers/business-profile-form"
import {
  type BusinessProfileForm,
  businessProfileFormSchema,
} from "../../types/business-profile-form"

// The Negocio y tickets form, loaded from one version of the profile.
export function useBusinessProfileForm(
  profile: BusinessProfile,
  onSave: (form: BusinessProfileForm) => Promise<void>,
) {
  return useForm({
    defaultValues: toBusinessProfileForm(profile),
    validators: { onSubmit: businessProfileFormSchema },
    onSubmit: ({ value }) => onSave(value),
  })
}

export type BusinessProfileFormApi = ReturnType<typeof useBusinessProfileForm>

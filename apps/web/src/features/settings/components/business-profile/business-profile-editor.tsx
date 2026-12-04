import { useStore } from "@tanstack/react-form"
import type { BusinessProfile } from "@workspace/contracts"
import { toast } from "sonner"
import { TICKET_KIND, TicketPreviewCard } from "@/features/printing"
import { SETTINGS_COPY } from "../../constants/copy"
import { toPreviewProfile } from "../../helpers/business-profile-form"
import {
  PROFILE_SAVE_OUTCOME,
  useSaveBusinessProfile,
} from "../../queries/business-profile-mutation"
import type { BusinessProfileForm } from "../../types/business-profile-form"
import { BusinessProfileCard } from "./business-profile-card"
import { useBusinessProfileForm } from "./use-business-profile-form"

const COPY = SETTINGS_COPY.business

interface BusinessProfileEditorProps {
  // One version of the profile; a new version (saved here or elsewhere) remounts the editor.
  profile: BusinessProfile
}

// The form on the left, and on the right the customer ticket as it would print right now.
export function BusinessProfileEditor({ profile }: BusinessProfileEditorProps) {
  const save = useSaveBusinessProfile()

  const saveForm = async (form: BusinessProfileForm) => {
    try {
      const result = await save.mutateAsync({ form, version: profile.version })
      if (result.outcome === PROFILE_SAVE_OUTCOME.conflict) {
        toast.error(COPY.conflict)
        return
      }
      toast.success(COPY.saved)
    } catch {
      toast.error(COPY.failed)
    }
  }

  const form = useBusinessProfileForm(profile, saveForm)
  const values = useStore(form.store, (state) => state.values)

  return (
    <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_22rem]">
      <BusinessProfileCard form={form} saving={save.isPending} />
      <TicketPreviewCard profile={toPreviewProfile(values)} initialKind={TICKET_KIND.customer} />
    </div>
  )
}

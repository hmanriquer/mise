import { Skeleton } from "@workspace/ui/components/skeleton"
import { useBusinessProfile } from "@/features/printing"
import { LoadFailedAlert } from "@/features/shared"
import { BusinessProfileEditor } from "../components/business-profile/business-profile-editor"
import { SETTINGS_COPY } from "../constants/copy"

// Negocio y tickets. Offline it shows the last profile this device saw, and saving fails with
// a toast (the profile is edited online only).
export function BusinessSection() {
  const profile = useBusinessProfile()

  if (profile.data !== undefined) {
    return <BusinessProfileEditor key={profile.data.version} profile={profile.data} />
  }
  if (profile.isError) {
    return (
      <LoadFailedAlert
        message={SETTINGS_COPY.business.loadFailed}
        retryLabel={SETTINGS_COPY.business.retry}
        onRetry={() => void profile.refetch()}
      />
    )
  }
  return <Skeleton className="h-96 rounded-4xl" />
}

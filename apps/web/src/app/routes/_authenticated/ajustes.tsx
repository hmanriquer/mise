import { createFileRoute } from "@tanstack/react-router"
import {
  DEFAULT_SETTINGS_SECTION,
  SettingsSection,
  settingsSearchSchema,
} from "@/features/settings"
import { CLIENT_ONLY_ROUTE } from "@/features/shared"

export const Route = createFileRoute("/_authenticated/ajustes")({
  ...CLIENT_ONLY_ROUTE,
  validateSearch: settingsSearchSchema,
  component: SettingsPage,
})

function SettingsPage() {
  const navigate = Route.useNavigate()
  return (
    <SettingsSection
      section={Route.useSearch().seccion ?? DEFAULT_SETTINGS_SECTION}
      onSectionChange={(seccion) => navigate({ search: { seccion } })}
      appOrigin={window.location.origin}
      copyText={(text) => navigator.clipboard.writeText(text)}
    />
  )
}

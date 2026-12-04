import { z } from "zod"
import { SETTINGS_SECTION } from "../constants/settings-sections"

// `/ajustes?seccion=impresora`. A bad or missing value opens Negocio y tickets instead of
// breaking a shared link.
export const settingsSearchSchema = z.object({
  seccion: z.enum(SETTINGS_SECTION).optional().catch(undefined),
})

export type SettingsSearch = z.infer<typeof settingsSearchSchema>

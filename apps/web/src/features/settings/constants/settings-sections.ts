import type { EnumValue } from "@workspace/contracts"

// The tabs of /ajustes, as `?seccion=` names them (linkable, e.g. from the printer chip).
export const SETTINGS_SECTION = {
  business: "negocio",
  printer: "impresora",
  devices: "dispositivos",
  security: "seguridad",
} as const

export type SettingsSection = EnumValue<typeof SETTINGS_SECTION>

export const DEFAULT_SETTINGS_SECTION: SettingsSection = SETTINGS_SECTION.business

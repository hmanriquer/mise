import { Tabs, TabsContent, TabsList, TabsTrigger } from "@workspace/ui/components/tabs"
import { AccountSecuritySection } from "@/features/auth"
import { PrinterSetupSection } from "@/features/printing"
import { SETTINGS_COPY } from "../constants/copy"
import { SETTINGS_SECTION, type SettingsSection as Section } from "../constants/settings-sections"
import { BusinessSection } from "./business-section"
import { DevicesSection } from "./devices-section"

const SECTIONS = Object.values(SETTINGS_SECTION)

interface SettingsSectionProps {
  section: Section
  onSectionChange: (section: Section) => void
  // The printer tab's kiosk shortcut: the app's origin and a way to copy it.
  appOrigin: string
  copyText: (text: string) => Promise<void>
}

function isSection(value: unknown): value is Section {
  return SECTIONS.some((section) => section === value)
}

// /ajustes: one tab per `?seccion=`, so the printer chip can link straight to Impresora.
export function SettingsSection({
  section,
  onSectionChange,
  appOrigin,
  copyText,
}: SettingsSectionProps) {
  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 p-6">
      <h1 className="font-heading text-2xl font-semibold">{SETTINGS_COPY.title}</h1>
      <Tabs
        value={section}
        onValueChange={(next) => (isSection(next) ? onSectionChange(next) : undefined)}
        className="gap-4"
      >
        <TabsList className="min-h-11 w-full">
          {SECTIONS.map((value) => (
            <TabsTrigger key={value} value={value} className="min-h-10">
              {SETTINGS_COPY.tabs[value]}
            </TabsTrigger>
          ))}
        </TabsList>
        <TabsContent value={SETTINGS_SECTION.business}>
          <BusinessSection />
        </TabsContent>
        <TabsContent value={SETTINGS_SECTION.printer}>
          <PrinterSetupSection appOrigin={appOrigin} copyText={copyText} />
        </TabsContent>
        <TabsContent value={SETTINGS_SECTION.devices}>
          <DevicesSection />
        </TabsContent>
        <TabsContent value={SETTINGS_SECTION.security}>
          <AccountSecuritySection />
        </TabsContent>
      </Tabs>
    </div>
  )
}

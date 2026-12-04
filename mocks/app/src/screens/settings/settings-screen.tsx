import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { PageHeader } from "@/components/v2/page-header"
import { SETTINGS_COPY } from "@/copy/settings"
import { navigate } from "@/lib/nav"
import { BusinessTab } from "@/screens/settings/business-tab"
import { DevicesTab } from "@/screens/settings/devices-tab"
import { PrinterTab } from "@/screens/settings/printer-tab"
import { SecurityTab } from "@/screens/settings/security-tab"

const COPY = SETTINGS_COPY
const SECTIONS = ["negocio", "impresora", "dispositivos", "seguridad"] as const
type Section = (typeof SECTIONS)[number]

const LABELS: Record<Section, string> = {
  negocio: COPY.tabs.business,
  impresora: COPY.tabs.printer,
  dispositivos: COPY.tabs.devices,
  seguridad: COPY.tabs.security,
}

/** /ajustes with one tab per section; the tab lives in `?seccion=` so it can be linked (e.g. from the printer chip). */
export function SettingsScreen({
  tablet,
  params,
}: {
  tablet: boolean
  params: URLSearchParams
}) {
  const requested = params.get("seccion") as Section | null
  const section: Section =
    requested && SECTIONS.includes(requested) ? requested : "negocio"

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 p-6">
      <PageHeader title={COPY.title} />
      <Tabs
        value={section}
        onValueChange={(value) =>
          navigate("/ajustes", { seccion: String(value) })
        }
        className="gap-4"
      >
        <TabsList className="h-auto min-h-11 w-full justify-start">
          {SECTIONS.map((value) => (
            <TabsTrigger key={value} value={value} className="min-h-11 flex-1">
              {LABELS[value]}
            </TabsTrigger>
          ))}
        </TabsList>
        <TabsContent value="negocio">
          <BusinessTab />
        </TabsContent>
        <TabsContent value="impresora">
          <PrinterTab platform={tablet ? "android" : "windows"} />
        </TabsContent>
        <TabsContent value="dispositivos">
          <DevicesTab tablet={tablet} />
        </TabsContent>
        <TabsContent value="seguridad">
          <SecurityTab tablet={tablet} />
        </TabsContent>
      </Tabs>
    </div>
  )
}

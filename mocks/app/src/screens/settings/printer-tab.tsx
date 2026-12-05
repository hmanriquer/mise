import { HugeiconsIcon } from "@hugeicons/react"
import {
  Copy01Icon,
  LinkSquare02Icon,
  PrinterCheckIcon,
  PrinterIcon,
  PrinterOffIcon,
  UsbIcon,
} from "@hugeicons/core-free-icons"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item"
import { SimpleSelect } from "@/components/v2/simple-select"
import { SETTINGS_COPY } from "@/copy/settings"
import { PreviewCard } from "@/screens/settings/business-tab"

const COPY = SETTINGS_COPY.printer
type Platform = "windows" | "android"

function StatusBadge({ platform }: { platform: Platform }) {
  if (platform === "android") {
    return (
      <Badge variant="outline" className="h-8 gap-1.5 px-3">
        <HugeiconsIcon
          icon={PrinterOffIcon}
          strokeWidth={2}
          data-icon="inline-start"
        />
        {COPY.notPaired}
      </Badge>
    )
  }
  return (
    <Badge variant="secondary" className="h-8 gap-1.5 px-3">
      <HugeiconsIcon
        icon={PrinterCheckIcon}
        strokeWidth={2}
        data-icon="inline-start"
      />
      {COPY.ready}
    </Badge>
  )
}

function Connection({ platform }: { platform: Platform }) {
  const android = platform === "android"
  return (
    <Item variant="outline">
      <ItemMedia variant="icon">
        <HugeiconsIcon icon={android ? UsbIcon : PrinterIcon} strokeWidth={2} />
      </ItemMedia>
      <ItemContent>
        <ItemTitle>{android ? COPY.notPaired : COPY.windowsPrinter}</ItemTitle>
        <ItemDescription>
          {android ? COPY.connectHint : COPY.windowsPrinterHint}
        </ItemDescription>
      </ItemContent>
      <ItemActions>
        {android ? (
          <>
            <Button variant="outline" className="min-h-11" disabled>
              {COPY.test}
            </Button>
            <Button className="min-h-11">
              <HugeiconsIcon
                icon={UsbIcon}
                strokeWidth={2}
                data-icon="inline-start"
              />
              {COPY.connect}
            </Button>
          </>
        ) : (
          <Button className="min-h-11">
            <HugeiconsIcon
              icon={PrinterIcon}
              strokeWidth={2}
              data-icon="inline-start"
            />
            {COPY.test}
          </Button>
        )}
      </ItemActions>
    </Item>
  )
}

function Steps({ platform }: { platform: Platform }) {
  const android = platform === "android"
  const steps = android ? COPY.stepsAndroid : COPY.stepsWindows
  return (
    <Card>
      <CardHeader>
        <CardTitle>
          {android ? COPY.stepsAndroidTitle : COPY.stepsWindowsTitle}
        </CardTitle>
        <CardAction>
          <Button variant="ghost" className="min-h-11">
            {COPY.guide}
            <HugeiconsIcon
              icon={LinkSquare02Icon}
              strokeWidth={2}
              data-icon="inline-end"
            />
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent>
        <ol className="flex list-decimal flex-col gap-3 pl-5 text-sm">
          {steps.map((step, index) => (
            <li key={step}>
              {step}
              {!android && index === 1 ? (
                <div className="mt-2 flex items-center gap-2 rounded-2xl bg-muted py-1 pr-1 pl-4">
                  <code className="min-w-0 flex-1 truncate font-mono text-xs">
                    {COPY.shortcut}
                  </code>
                  <Button variant="outline" className="min-h-11">
                    <HugeiconsIcon
                      icon={Copy01Icon}
                      strokeWidth={2}
                      data-icon="inline-start"
                    />
                    {COPY.copyShortcut}
                  </Button>
                </div>
              ) : null}
            </li>
          ))}
        </ol>
      </CardContent>
    </Card>
  )
}

/** Ajustes → Impresora (#12). The PC shot shows the Windows path; the tablet shot the Android one, unpaired. */
export function PrinterTab({ platform }: { platform: Platform }) {
  return (
    <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_22rem]">
      <div className="flex flex-col gap-4">
        <Card>
          <CardHeader>
            <CardTitle>{COPY.title}</CardTitle>
            <CardDescription>{COPY.description}</CardDescription>
            <CardAction>
              <StatusBadge platform={platform} />
            </CardAction>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <Field>
              <FieldLabel htmlFor="printer-adapter">{COPY.adapter}</FieldLabel>
              <SimpleSelect
                id="printer-adapter"
                className="w-full sm:max-w-md"
                value={
                  platform === "android" ? "web_usb" : "kiosk_browser_print"
                }
                options={[
                  { value: "kiosk_browser_print", label: COPY.adapters.kiosk },
                  { value: "web_usb", label: COPY.adapters.webUsb },
                ]}
              />
              <FieldDescription>
                {platform === "android"
                  ? COPY.detectedAndroid
                  : COPY.detectedWindows}
              </FieldDescription>
            </Field>
            <Connection platform={platform} />
          </CardContent>
        </Card>
        <Steps platform={platform} />
      </div>
      <PreviewCard kind="kitchen" />
    </div>
  )
}

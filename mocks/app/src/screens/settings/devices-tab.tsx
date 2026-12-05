import { HugeiconsIcon } from "@hugeicons/react"
import { ComputerIcon, Tablet01Icon } from "@hugeicons/core-free-icons"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item"
import { SETTINGS_COPY } from "@/copy/settings"
import { DEVICES, type DeviceRow } from "@/lib/data-v2"
import { DESTRUCTIVE_OUTLINE } from "@/components/v2/destructive"

const COPY = SETTINGS_COPY.devices

function DeviceItem({ device }: { device: DeviceRow }) {
  const isPc = device.kind.startsWith("PC")
  return (
    <Item
      variant="outline"
      className={device.revoked ? "opacity-70" : undefined}
    >
      <ItemMedia variant="icon">
        <HugeiconsIcon
          icon={isPc ? ComputerIcon : Tablet01Icon}
          strokeWidth={2}
        />
      </ItemMedia>
      <ItemContent>
        <ItemTitle>
          {device.code} · {device.label}
          {device.current ? (
            <Badge variant="secondary">{COPY.current}</Badge>
          ) : null}
          {device.revoked ? (
            <Badge variant="outline" className={DESTRUCTIVE_OUTLINE}>
              {COPY.revokedBadge}
            </Badge>
          ) : null}
        </ItemTitle>
        <ItemDescription>
          {device.kind} ·{" "}
          {device.revoked ?? COPY.lastSyncShort(device.lastSync)}
        </ItemDescription>
      </ItemContent>
      {device.revoked ? null : (
        <ItemActions>
          <Button variant="outline" className="min-h-11">
            {COPY.rename}
          </Button>
          {device.current ? null : (
            <Button
              variant="outline"
              className={`min-h-11 ${DESTRUCTIVE_OUTLINE}`}
            >
              {COPY.revoke}
            </Button>
          )}
        </ItemActions>
      )}
    </Item>
  )
}

export function DevicesTab({ tablet }: { tablet: boolean }) {
  const current = tablet
    ? { code: "B", label: "Tablet", lastSync: "Hoy, 21:02" }
    : { code: "A", label: "Mostrador", lastSync: "Hoy, 21:16" }
  const devices = DEVICES.map((device) => ({
    ...device,
    current: device.code === current.code,
  }))

  return (
    <div className="grid gap-4 xl:grid-cols-[22rem_minmax(0,1fr)]">
      <Card className="self-start">
        <CardHeader>
          <CardTitle>{COPY.thisDevice}</CardTitle>
          <CardDescription>{COPY.thisDeviceDescription}</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <Field>
            <FieldLabel htmlFor="device-label">{COPY.label}</FieldLabel>
            <Input
              id="device-label"
              className="min-h-11"
              defaultValue={current.label}
            />
          </Field>
          <dl className="grid grid-cols-2 gap-3 text-sm">
            <div className="rounded-2xl bg-muted px-4 py-3">
              <dt className="text-xs text-muted-foreground">{COPY.code}</dt>
              <dd className="font-heading text-2xl font-semibold">
                {current.code}
              </dd>
            </div>
            <div className="rounded-2xl bg-muted px-4 py-3">
              <dt className="text-xs text-muted-foreground">{COPY.lastSync}</dt>
              <dd className="font-medium">{current.lastSync}</dd>
            </div>
          </dl>
        </CardContent>
        <CardFooter className="justify-end border-t">
          <Button className="min-h-11">{COPY.saveLabel}</Button>
        </CardFooter>
      </Card>
      <Card className="self-start">
        <CardHeader>
          <CardTitle>{COPY.listTitle}</CardTitle>
          <CardDescription>{COPY.listDescription}</CardDescription>
        </CardHeader>
        <CardContent>
          <ItemGroup className="gap-3">
            {devices.map((device) => (
              <DeviceItem key={device.code} device={device} />
            ))}
          </ItemGroup>
        </CardContent>
      </Card>
    </div>
  )
}

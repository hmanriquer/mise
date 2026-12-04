import type { DeviceSummary } from "@workspace/contracts"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card"
import { ItemGroup } from "@workspace/ui/components/item"
import { useClock } from "@/features/shared"
import { SETTINGS_COPY } from "../../constants/copy"
import { describeDeviceStatus, isThisDevice } from "../../helpers/device-display"
import { DeviceItem } from "./device-item"

const COPY = SETTINGS_COPY.devices

interface DeviceListCardProps {
  devices: readonly DeviceSummary[]
  thisDeviceCode: string | null
  onRename: (device: DeviceSummary) => void
  onRevoke: (device: DeviceSummary) => void
}

export function DeviceListCard({
  devices,
  thisDeviceCode,
  onRename,
  onRevoke,
}: DeviceListCardProps) {
  const nowMs = useClock().now()

  return (
    <Card className="self-start">
      <CardHeader>
        <CardTitle>{COPY.listTitle}</CardTitle>
        <CardDescription>{COPY.listDescription}</CardDescription>
      </CardHeader>
      <CardContent>
        <ItemGroup className="gap-3">
          {devices.map((device) => (
            <DeviceItem
              key={device.id}
              device={device}
              status={describeDeviceStatus(device, nowMs)}
              isThisDevice={isThisDevice(device, thisDeviceCode)}
              onRename={() => onRename(device)}
              onRevoke={() => onRevoke(device)}
            />
          ))}
        </ItemGroup>
      </CardContent>
    </Card>
  )
}

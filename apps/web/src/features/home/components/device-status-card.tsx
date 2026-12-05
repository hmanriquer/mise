import { Card, CardContent, CardHeader, CardTitle } from "@workspace/ui/components/card"
import {
  type PrinterStatus,
  PrinterStatusChip,
  type SyncStatus,
  SyncStatusChip,
} from "@/features/shared"
import { HOME_COPY } from "../constants/copy"
import { describeDeviceReadiness } from "../helpers/describe-home-status"

interface DeviceStatusCardProps {
  syncStatus: SyncStatus
  printerStatus: PrinterStatus
}

export function DeviceStatusCard({ syncStatus, printerStatus }: DeviceStatusCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{HOME_COPY.deviceStatus.title}</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <div className="flex flex-wrap gap-2">
          <SyncStatusChip status={syncStatus} />
          <PrinterStatusChip status={printerStatus} />
        </div>
        <p className="text-sm text-muted-foreground">
          {describeDeviceReadiness(syncStatus, printerStatus)}
        </p>
      </CardContent>
    </Card>
  )
}

import type { DeviceSummary } from "@workspace/contracts"
import { Alert, AlertDescription } from "@workspace/ui/components/alert"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { useState } from "react"
import { toast } from "sonner"
import {
  ConfirmDestructiveDialog,
  LoadFailedAlert,
  RenameDialog,
  useClock,
  useDeviceIdentity,
} from "@/features/shared"
import { DeviceListCard } from "../components/devices/device-list-card"
import { ThisDeviceCard } from "../components/devices/this-device-card"
import { SETTINGS_COPY } from "../constants/copy"
import { formatLastSeen, isThisDevice, thisDeviceCodeOf } from "../helpers/device-display"
import { useDevices, useRenameDevice, useRevokeDevice } from "../queries/device-queries"

const COPY = SETTINGS_COPY.devices

function ThisDevicePanel({
  device,
  onSaveLabel,
  saving,
}: {
  device: DeviceSummary | undefined
  saving: boolean
  onSaveLabel: (device: DeviceSummary, label: string) => void
}) {
  const nowMs = useClock().now()
  if (device === undefined) {
    return (
      <Alert className="self-start">
        <AlertDescription>{COPY.unregistered}</AlertDescription>
      </Alert>
    )
  }
  return (
    <ThisDeviceCard
      key={`${device.id}:${device.label}`}
      device={device}
      lastSeen={device.lastSeenAt === null ? COPY.never : formatLastSeen(device.lastSeenAt, nowMs)}
      saving={saving}
      onSaveLabel={(label) => onSaveLabel(device, label)}
    />
  )
}

// Dispositivos: this device's name, and every device that ever sold (rename, switch off).
export function DevicesSection() {
  const devices = useDevices()
  const thisDeviceCode = thisDeviceCodeOf(useDeviceIdentity())
  const renameDevice = useRenameDevice()
  const revokeDevice = useRevokeDevice()
  const [renaming, setRenaming] = useState<DeviceSummary | null>(null)
  const [revoking, setRevoking] = useState<DeviceSummary | null>(null)

  const rename = (device: DeviceSummary, label: string) =>
    renameDevice.mutate(
      { id: device.id, label },
      {
        onSuccess: () => {
          setRenaming(null)
          toast.success(COPY.renamed)
        },
        onError: () => toast.error(COPY.renameFailed),
      },
    )

  const revoke = (device: DeviceSummary) =>
    revokeDevice.mutate(device.id, {
      onSuccess: () => {
        setRevoking(null)
        toast.success(COPY.revoked)
      },
      onError: () => toast.error(COPY.revokeFailed),
    })

  if (devices.isError) {
    return (
      <LoadFailedAlert
        message={COPY.loadFailed}
        retryLabel={COPY.retry}
        onRetry={() => void devices.refetch()}
      />
    )
  }
  if (devices.data === undefined) {
    return <Skeleton className="h-96 rounded-4xl" />
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.8fr)]">
      <ThisDevicePanel
        device={devices.data.find((device) => isThisDevice(device, thisDeviceCode))}
        saving={renameDevice.isPending}
        onSaveLabel={rename}
      />
      <DeviceListCard
        devices={devices.data}
        thisDeviceCode={thisDeviceCode}
        onRename={setRenaming}
        onRevoke={setRevoking}
      />
      <RenameDialog
        copy={SETTINGS_COPY.renameDevice}
        currentName={renaming?.label ?? null}
        saving={renameDevice.isPending}
        onSave={(label) => (renaming === null ? undefined : rename(renaming, label))}
        onCancel={() => setRenaming(null)}
      />
      <ConfirmDestructiveDialog
        open={revoking !== null}
        title={COPY.revokeDialogTitle(revoking?.code ?? "")}
        description={COPY.revokeDialogBody}
        confirmLabel={COPY.revokeConfirm}
        cancelLabel={COPY.cancel}
        pending={revokeDevice.isPending}
        onConfirm={() => (revoking === null ? undefined : revoke(revoking))}
        onCancel={() => setRevoking(null)}
      />
    </div>
  )
}

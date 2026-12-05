import { ComputerPhoneSyncIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import type { DeviceSummary } from "@workspace/contracts"
import { Badge } from "@workspace/ui/components/badge"
import { Button } from "@workspace/ui/components/button"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@workspace/ui/components/item"
import { cn } from "@workspace/ui/lib/utils"
import { DESTRUCTIVE_OUTLINE_CLASS } from "@/features/shared"
import { SETTINGS_COPY } from "../../constants/copy"

const COPY = SETTINGS_COPY.devices

interface DeviceItemProps {
  device: DeviceSummary
  // "Última conexión: Hoy, 21:16" or "Desactivado el …".
  status: string
  isThisDevice: boolean
  onRename: () => void
  onRevoke: () => void
}

function DeviceActions({ device, isThisDevice, onRename, onRevoke }: DeviceItemProps) {
  return (
    <ItemActions>
      <Button
        variant="outline"
        className="min-h-11"
        aria-label={COPY.renameNamed(device.code)}
        onClick={onRename}
      >
        {COPY.rename}
      </Button>
      {/* This device cannot switch itself off: it would stop syncing what it just sold. */}
      {isThisDevice ? null : (
        <Button
          variant="outline"
          className={cn("min-h-11", DESTRUCTIVE_OUTLINE_CLASS)}
          aria-label={COPY.revokeNamed(device.code)}
          onClick={onRevoke}
        >
          {COPY.revoke}
        </Button>
      )}
    </ItemActions>
  )
}

export function DeviceItem(props: DeviceItemProps) {
  const { device, status, isThisDevice } = props
  const revoked = device.revokedAt !== null
  const title = COPY.itemTitle(device.code, device.label)

  return (
    <Item
      variant="outline"
      role="listitem"
      aria-label={title}
      className={revoked ? "opacity-70" : undefined}
    >
      <ItemMedia variant="icon">
        <HugeiconsIcon icon={ComputerPhoneSyncIcon} strokeWidth={2} />
      </ItemMedia>
      <ItemContent>
        <ItemTitle>
          {title}
          {isThisDevice ? <Badge variant="secondary">{COPY.current}</Badge> : null}
          {revoked ? (
            <Badge variant="outline" className={DESTRUCTIVE_OUTLINE_CLASS}>
              {COPY.revokedBadge}
            </Badge>
          ) : null}
        </ItemTitle>
        <ItemDescription>{status}</ItemDescription>
      </ItemContent>
      {revoked ? null : <DeviceActions {...props} />}
    </Item>
  )
}

import {
  Alert02Icon,
  BlockedIcon,
  CloudOffIcon,
  CloudSyncIcon,
  CloudUploadIcon,
} from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { badgeVariants } from "@workspace/ui/components/badge"
import { Popover, PopoverContent, PopoverTrigger } from "@workspace/ui/components/popover"
import { describeSyncStatus } from "../helpers/describe-status"
import { toSyncDisplay } from "../helpers/sync-status-transitions"
import { SYNC_DISPLAY, type SyncStatus } from "../types/sync-status"
import { CHIP_CLASSES } from "./status-chip"
import { SyncStatusDetails } from "./sync-status-details"

const ICON_BY_DISPLAY = {
  [SYNC_DISPLAY.synced]: CloudSyncIcon,
  [SYNC_DISPLAY.pending]: CloudUploadIcon,
  [SYNC_DISPLAY.offline]: CloudOffIcon,
  [SYNC_DISPLAY.attention]: Alert02Icon,
  [SYNC_DISPLAY.deviceRevoked]: BlockedIcon,
} as const

// The chip keeps the mock's 32 px pill; the invisible ::after stretches the tap area to 44 px.
const TAP_AREA_CLASSES = "relative cursor-pointer after:absolute after:-inset-y-1.5 after:inset-x-0"

export function SyncStatusChip({ status }: { status: SyncStatus }) {
  const display = toSyncDisplay(status)
  const label = describeSyncStatus(status)

  return (
    <Popover>
      <PopoverTrigger
        className={badgeVariants({
          variant: display === SYNC_DISPLAY.synced ? "secondary" : "outline",
          className: `${CHIP_CLASSES} ${TAP_AREA_CLASSES}`,
        })}
      >
        <HugeiconsIcon icon={ICON_BY_DISPLAY[display]} strokeWidth={2} data-icon="inline-start" />
        <span className="truncate">{label}</span>
      </PopoverTrigger>
      <PopoverContent align="end">
        <SyncStatusDetails status={status} title={label} />
      </PopoverContent>
    </Popover>
  )
}

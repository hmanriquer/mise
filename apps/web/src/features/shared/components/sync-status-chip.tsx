import { CloudOffIcon, CloudSyncIcon, CloudUploadIcon } from "@hugeicons/core-free-icons"
import { describeSyncStatus } from "../helpers/describe-status"
import { SYNC_PHASE, type SyncStatus } from "../types/sync-status"
import { StatusChip } from "./status-chip"

const ICON_BY_PHASE = {
  [SYNC_PHASE.synced]: CloudSyncIcon,
  [SYNC_PHASE.pending]: CloudUploadIcon,
  [SYNC_PHASE.offline]: CloudOffIcon,
} as const

export function SyncStatusChip({ status }: { status: SyncStatus }) {
  return (
    <StatusChip
      icon={ICON_BY_PHASE[status.phase]}
      label={describeSyncStatus(status)}
      healthy={status.phase === SYNC_PHASE.synced}
    />
  )
}

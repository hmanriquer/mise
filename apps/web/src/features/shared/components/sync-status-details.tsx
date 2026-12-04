import { PopoverDescription, PopoverHeader, PopoverTitle } from "@workspace/ui/components/popover"
import { SYNC_COPY } from "../constants/sync-copy"
import {
  describeAttentionReason,
  describeAttentionSubject,
  describeSyncDetails,
} from "../helpers/describe-status"
import type { SyncAttentionItem, SyncStatus } from "../types/sync-status"

const NO_ITEMS = 0

function AttentionList({ items }: { items: readonly SyncAttentionItem[] }) {
  return (
    <ul aria-label={SYNC_COPY.attentionListLabel} className="flex flex-col gap-2">
      {items.map((item) => (
        <li key={item.id} className="flex flex-col">
          <span className="font-medium tabular-nums">{describeAttentionSubject(item)}</span>
          <span className="text-muted-foreground">{describeAttentionReason(item)}</span>
        </li>
      ))}
    </ul>
  )
}

interface SyncStatusDetailsProps {
  status: SyncStatus
  title: string
}

export function SyncStatusDetails({ status, title }: SyncStatusDetailsProps) {
  return (
    <>
      <PopoverHeader>
        <PopoverTitle>{title}</PopoverTitle>
        <PopoverDescription>{describeSyncDetails(status)}</PopoverDescription>
      </PopoverHeader>
      {status.attention.length > NO_ITEMS ? <AttentionList items={status.attention} /> : null}
    </>
  )
}

import { formatMxn } from "@workspace/contracts"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@workspace/ui/components/alert-dialog"
import { useState } from "react"
import { SELL_COPY } from "../constants/copy"

interface ChannelSwitchDialogProps {
  // The channel being switched to; null keeps the dialog closed.
  channelLabel: string | null
  newTotalCents: number
  droppedLineLabels: readonly string[]
  onConfirm: () => void
  onCancel: () => void
}

export function ChannelSwitchDialog({
  channelLabel,
  newTotalCents,
  droppedLineLabels,
  onConfirm,
  onCancel,
}: ChannelSwitchDialogProps) {
  // Keeps the last channel on screen while the dialog animates closed.
  const [channel, setChannel] = useState(channelLabel ?? "")
  if (channelLabel !== null && channelLabel !== channel) {
    setChannel(channelLabel)
  }
  const copy = SELL_COPY.channelSwitch

  return (
    <AlertDialog
      open={channelLabel !== null}
      onOpenChange={(open) => (open ? undefined : onCancel())}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{copy.title(channel)}</AlertDialogTitle>
          <AlertDialogDescription>
            {copy.description(channel, formatMxn(newTotalCents))}
          </AlertDialogDescription>
        </AlertDialogHeader>
        {droppedLineLabels.length === 0 ? null : (
          <div className="flex flex-col gap-2 text-sm">
            <p>{copy.droppedIntro(channel)}</p>
            <ul className="list-disc pl-5">
              {droppedLineLabels.map((label) => (
                <li key={label}>{label}</li>
              ))}
            </ul>
          </div>
        )}
        <AlertDialogFooter>
          <AlertDialogCancel className="min-h-11">{copy.cancel}</AlertDialogCancel>
          <AlertDialogAction className="min-h-11" onClick={onConfirm}>
            {copy.confirm(channel)}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

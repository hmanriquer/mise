import { CHANNEL, type Channel, channelSchema } from "@workspace/contracts"
import { ToggleGroup, ToggleGroupItem } from "@workspace/ui/components/toggle-group"
import { CHANNEL_LABELS } from "@/features/shared"
import { SELL_COPY } from "../constants/copy"

interface ChannelToggleProps {
  channel: Channel
  onRequest: (channel: Channel) => void
}

export function ChannelToggle({ channel, onRequest }: ChannelToggleProps) {
  const handleValueChange = (values: unknown[]) => {
    const parsed = channelSchema.safeParse(values[0])
    if (parsed.success) {
      onRequest(parsed.data)
    }
  }

  return (
    <ToggleGroup
      aria-label={SELL_COPY.channelToggle}
      variant="outline"
      spacing={0}
      value={[channel]}
      onValueChange={handleValueChange}
    >
      {Object.values(CHANNEL).map((value) => (
        <ToggleGroupItem key={value} value={value} className="min-h-11 px-4">
          {CHANNEL_LABELS[value]}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  )
}

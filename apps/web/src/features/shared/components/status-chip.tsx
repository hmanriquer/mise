import type { IconSvgElement } from "@hugeicons/react"
import { HugeiconsIcon } from "@hugeicons/react"
import { Badge } from "@workspace/ui/components/badge"

export const CHIP_CLASSES = "h-8 max-w-full gap-1.5 px-3 text-xs font-medium"

interface StatusChipProps {
  icon: IconSvgElement
  label: string
  healthy: boolean
}

// A healthy state reads as a quiet secondary chip; anything that needs attention is outlined.
export function StatusChip({ icon, label, healthy }: StatusChipProps) {
  return (
    <Badge variant={healthy ? "secondary" : "outline"} className={CHIP_CLASSES}>
      <HugeiconsIcon icon={icon} strokeWidth={2} data-icon="inline-start" />
      <span className="truncate">{label}</span>
    </Badge>
  )
}

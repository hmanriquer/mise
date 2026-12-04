import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react"
import { Card, CardDescription, CardHeader, CardTitle } from "@workspace/ui/components/card"

interface ProductTileProps {
  name: string
  priceLabel: string
  icon: IconSvgElement
  onSelect: () => void
}

export function ProductTile({ name, priceLabel, icon, onSelect }: ProductTileProps) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className="rounded-2xl text-left outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
    >
      <Card size="sm" className="h-full min-h-28 transition-colors hover:bg-muted/60">
        <CardHeader className="flex flex-row items-start gap-3">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-muted">
            <HugeiconsIcon icon={icon} strokeWidth={2} />
          </span>
          <span className="flex min-w-0 flex-col gap-1">
            <CardTitle>{name}</CardTitle>
            <CardDescription className="tabular-nums">{priceLabel}</CardDescription>
          </span>
        </CardHeader>
      </Card>
    </button>
  )
}

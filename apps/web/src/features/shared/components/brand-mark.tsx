import { SpadesIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { cn } from "@workspace/ui/lib/utils"
import { SHARED_COPY } from "../constants/copy"

export function BrandIcon({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground",
        className,
      )}
    >
      <HugeiconsIcon icon={SpadesIcon} strokeWidth={2} aria-hidden />
    </div>
  )
}

export function BrandMark() {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <BrandIcon />
      <div className="flex min-w-0 flex-col">
        <span className="truncate font-heading text-sm font-semibold">
          {SHARED_COPY.businessName}
        </span>
        <span className="truncate text-xs text-muted-foreground">{SHARED_COPY.tagline}</span>
      </div>
    </div>
  )
}

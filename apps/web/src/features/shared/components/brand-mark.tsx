import { cn } from "@workspace/ui/lib/utils"
import { BRAND_LOGO_PATH } from "../constants/brand"
import { SHARED_COPY } from "../constants/copy"

// Decorative: the business name always sits next to it.
export function BrandIcon({ className }: { className?: string }) {
  return (
    <img src={BRAND_LOGO_PATH} alt="" className={cn("size-10 shrink-0 rounded-full", className)} />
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

import { BrandIcon, SHARED_COPY } from "@/features/shared"

export function LoginBrand() {
  return (
    <div className="flex flex-col items-center gap-3 text-center">
      <BrandIcon className="size-14 rounded-2xl" />
      <div className="flex flex-col gap-1">
        <h1 className="font-heading text-2xl font-semibold">{SHARED_COPY.businessName}</h1>
        <p className="text-sm text-muted-foreground">{SHARED_COPY.tagline}</p>
      </div>
    </div>
  )
}

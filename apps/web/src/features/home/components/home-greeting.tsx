import { ShoppingCart01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { Link } from "@tanstack/react-router"
import { buttonVariants } from "@workspace/ui/components/button"
import { cn } from "@workspace/ui/lib/utils"
import { formatFullDate, ROUTES } from "@/features/shared"
import { HOME_COPY } from "../constants/copy"

interface HomeGreetingProps {
  ownerName: string
  now: number
}

// "Nueva venta" is the one solid magenta action on Inicio.
export function HomeGreeting({ ownerName, now }: HomeGreetingProps) {
  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
      <div className="flex flex-col gap-1">
        <p className="text-sm text-muted-foreground">{formatFullDate(now)}</p>
        <h1 className="font-heading text-2xl font-semibold">{HOME_COPY.greeting(ownerName)}</h1>
      </div>
      <Link to={ROUTES.sell} className={cn(buttonVariants(), "min-h-14 min-w-56 px-6 text-base")}>
        <HugeiconsIcon icon={ShoppingCart01Icon} strokeWidth={2} data-icon="inline-start" />
        {HOME_COPY.newSale}
      </Link>
    </div>
  )
}

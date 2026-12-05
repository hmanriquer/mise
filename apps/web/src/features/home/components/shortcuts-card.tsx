import { ArrowRight01Icon, ChartHistogramIcon, Wallet01Icon } from "@hugeicons/core-free-icons"
import type { IconSvgElement } from "@hugeicons/react"
import { HugeiconsIcon } from "@hugeicons/react"
import { Link } from "@tanstack/react-router"
import { buttonVariants } from "@workspace/ui/components/button"
import { Card, CardContent, CardHeader, CardTitle } from "@workspace/ui/components/card"
import { cn } from "@workspace/ui/lib/utils"
import { ROUTES } from "@/features/shared"
import { HOME_COPY } from "../constants/copy"

const SHORTCUTS = [
  { to: ROUTES.dashboard, label: HOME_COPY.shortcuts.dashboard, icon: ChartHistogramIcon },
  { to: ROUTES.expenses, label: HOME_COPY.shortcuts.expense, icon: Wallet01Icon },
] as const

function Shortcut({ to, label, icon }: { to: string; label: string; icon: IconSvgElement }) {
  return (
    <Link
      to={to}
      className={cn(buttonVariants({ variant: "outline" }), "min-h-11 justify-between")}
    >
      <span className="flex items-center gap-2">
        <HugeiconsIcon icon={icon} strokeWidth={2} data-icon="inline-start" />
        {label}
      </span>
      <HugeiconsIcon icon={ArrowRight01Icon} strokeWidth={2} data-icon="inline-end" />
    </Link>
  )
}

export function ShortcutsCard() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{HOME_COPY.shortcuts.title}</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-2">
        {SHORTCUTS.map((shortcut) => (
          <Shortcut key={shortcut.to} {...shortcut} />
        ))}
      </CardContent>
    </Card>
  )
}

import { Card } from "@workspace/ui/components/card"
import type { ReactNode } from "react"
import { SELL_COPY } from "../../constants/copy"

export function CartPanelRoot({ children }: { children: ReactNode }) {
  return (
    <Card
      role="region"
      aria-label={SELL_COPY.cart.title}
      className="flex min-h-96 w-full shrink-0 flex-col lg:min-h-0 lg:w-96"
    >
      {children}
    </Card>
  )
}

import { CardDescription, CardHeader, CardTitle } from "@workspace/ui/components/card"
import { SELL_COPY } from "../../constants/copy"

interface CartPanelHeaderProps {
  channelLabel: string
  itemCount: number
}

export function CartPanelHeader({ channelLabel, itemCount }: CartPanelHeaderProps) {
  return (
    <CardHeader>
      <CardTitle>
        <h2>{SELL_COPY.cart.title}</h2>
      </CardTitle>
      <CardDescription>{SELL_COPY.cart.summary(channelLabel, itemCount)}</CardDescription>
    </CardHeader>
  )
}

import { formatMxn } from "@workspace/contracts"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card"
import { EXPENSES_COPY } from "../constants/copy"

const COPY = EXPENSES_COPY.supplies

// "Insumos por consumir (estimado)", as the API computes it; a dash until it loads.
export function SuppliesBalanceCard({ balanceCents }: { balanceCents: number | undefined }) {
  return (
    <Card size="sm">
      <CardHeader>
        <CardTitle>{COPY.title}</CardTitle>
        <CardDescription>{COPY.body}</CardDescription>
      </CardHeader>
      <CardContent>
        <p className="font-heading text-3xl tabular-nums">
          {balanceCents === undefined ? COPY.unavailable : formatMxn(balanceCents)}
        </p>
      </CardContent>
    </Card>
  )
}

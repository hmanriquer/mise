import { formatMxn } from "@workspace/contracts"
import { Badge } from "@workspace/ui/components/badge"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemTitle,
} from "@workspace/ui/components/item"
import { formatClockTime } from "@/features/shared"
import { HOME_COPY } from "../constants/copy"
import { describeTicket } from "../helpers/describe-home-status"
import type { RecentTicket } from "../types/today"

const NO_TICKETS = 0

function TicketItem({ ticket }: { ticket: RecentTicket }) {
  return (
    <Item size="sm" className="min-h-11" role="listitem">
      <ItemContent>
        <ItemTitle>
          <span className="tabular-nums">{ticket.folio}</span>
          {ticket.queued ? <Badge variant="outline">{HOME_COPY.tickets.queued}</Badge> : null}
        </ItemTitle>
        <ItemDescription>{describeTicket(ticket)}</ItemDescription>
      </ItemContent>
      <ItemActions className="flex flex-col items-end gap-0.5">
        <span className="font-medium tabular-nums">{formatMxn(ticket.totalCents)}</span>
        <span className="text-xs text-muted-foreground tabular-nums">
          {formatClockTime(ticket.soldAt)}
        </span>
      </ItemActions>
    </Item>
  )
}

export function LatestTicketsCard({ tickets }: { tickets: RecentTicket[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{HOME_COPY.tickets.title}</CardTitle>
        <CardDescription>{HOME_COPY.tickets.description}</CardDescription>
      </CardHeader>
      <CardContent>
        {tickets.length === NO_TICKETS ? (
          <p className="text-sm text-muted-foreground">{HOME_COPY.tickets.empty}</p>
        ) : (
          <ItemGroup aria-label={HOME_COPY.tickets.title}>
            {tickets.map((ticket) => (
              <TicketItem key={ticket.id} ticket={ticket} />
            ))}
          </ItemGroup>
        )}
      </CardContent>
    </Card>
  )
}

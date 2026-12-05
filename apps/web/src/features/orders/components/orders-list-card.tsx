import { Invoice01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { Card, CardContent } from "@workspace/ui/components/card"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@workspace/ui/components/empty"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { ORDERS_COPY } from "../constants/copy"
import type { OrderRow } from "../types/orders-view"
import { OrderTable } from "./order-table"

const SKELETON_ROWS = ["first", "second", "third", "fourth", "fifth"] as const

interface OrdersListCardProps {
  loading: boolean
  rows: OrderRow[]
  selectedId?: string
  onOpen: (orderId: string) => void
}

function OrdersEmpty() {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <HugeiconsIcon icon={Invoice01Icon} strokeWidth={2} />
        </EmptyMedia>
        <EmptyTitle>{ORDERS_COPY.empty.title}</EmptyTitle>
        <EmptyDescription>{ORDERS_COPY.empty.description}</EmptyDescription>
      </EmptyHeader>
    </Empty>
  )
}

function OrdersSkeleton() {
  return (
    <div className="flex flex-col gap-3 py-2">
      {SKELETON_ROWS.map((key) => (
        <Skeleton key={key} className="h-12 w-full" />
      ))}
    </div>
  )
}

function OrdersListContent({ loading, rows, selectedId, onOpen }: OrdersListCardProps) {
  if (loading) {
    return <OrdersSkeleton />
  }
  if (rows.length === 0) {
    return <OrdersEmpty />
  }
  return <OrderTable rows={rows} selectedId={selectedId} onOpen={onOpen} />
}

export function OrdersListCard(props: OrdersListCardProps) {
  return (
    <Card size="sm">
      <CardContent>
        <OrdersListContent {...props} />
      </CardContent>
    </Card>
  )
}

import { HugeiconsIcon } from "@hugeicons/react"
import {
  Alert02Icon,
  Cancel01Icon,
  ChefHatIcon,
  PrinterIcon,
} from "@hugeicons/core-free-icons"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { CHANNEL_LABEL, ORDERS_COPY, PAYMENT_LABEL } from "@/copy/orders"
import type { OrderDetail } from "@/lib/data-v2"
import { money } from "@/lib/format"
import { cn } from "@/lib/utils"
import { DESTRUCTIVE_OUTLINE } from "@/components/v2/destructive"

const COPY = ORDERS_COPY.detail

function Row({
  label,
  value,
  strong = false,
}: {
  label: string
  value: string
  strong?: boolean
}) {
  return (
    <div className="flex items-center justify-between gap-3 text-sm">
      <span className="text-muted-foreground" data-contrast="detail-label">
        {label}
      </span>
      <span
        className={cn(
          "tabular-nums",
          strong && "font-heading text-xl font-semibold"
        )}
      >
        {value}
      </span>
    </div>
  )
}

export function OrderDetailSheet({ order }: { order: OrderDetail | null }) {
  if (!order) return <Sheet open={false} />
  const voided = order.voided
  const drift = order.lines.find((line) => line.catalogUnit !== undefined)

  return (
    <Sheet open>
      <SheetContent
        className="w-full data-[side=right]:sm:max-w-md"
        initialFocus={false}
      >
        <SheetHeader className="gap-2 pr-14">
          <SheetTitle className="font-heading text-xl">
            {COPY.title(order.folio)}
          </SheetTitle>
          <SheetDescription>
            {COPY.meta(order.dateLabel, order.time, order.device)}
          </SheetDescription>
          <div className="flex flex-wrap gap-1.5">
            <Badge
              variant={order.channel === "didi_food" ? "secondary" : "outline"}
            >
              {CHANNEL_LABEL[order.channel]}
            </Badge>
            <Badge variant="outline">{PAYMENT_LABEL[order.payment]}</Badge>
            {voided ? (
              <Badge variant="outline" className={DESTRUCTIVE_OUTLINE}>
                {ORDERS_COPY.status.voided}
              </Badge>
            ) : null}
          </div>
        </SheetHeader>

        <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-6">
          {voided ? (
            <Alert variant="destructive">
              <HugeiconsIcon icon={Cancel01Icon} strokeWidth={2} />
              <AlertTitle>{COPY.voidedTitle(voided.time)}</AlertTitle>
              <AlertDescription>
                <p>{COPY.voidedBody}</p>
                <p>
                  <span className="font-medium">{COPY.voidReason}:</span>{" "}
                  {voided.reason}
                </p>
              </AlertDescription>
            </Alert>
          ) : null}
          {order.priceDrift && drift?.catalogUnit ? (
            <Alert>
              <HugeiconsIcon icon={Alert02Icon} strokeWidth={2} />
              <AlertTitle>{COPY.priceDriftTitle}</AlertTitle>
              <AlertDescription>
                {COPY.priceDriftBody(
                  money.format(drift.unit),
                  money.format(drift.catalogUnit)
                )}
              </AlertDescription>
            </Alert>
          ) : null}

          <section className="flex flex-col gap-3">
            <h3 className="font-heading text-sm font-medium">{COPY.lines}</h3>
            {order.lines.map((line) => (
              <div
                key={line.product + line.variant}
                className="flex items-start justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium">
                    {line.qty} × {line.product}
                  </p>
                  {line.variant ? (
                    <p
                      className="text-xs text-muted-foreground"
                      data-contrast="detail-variant"
                    >
                      {line.variant}
                    </p>
                  ) : null}
                  <p className="text-xs text-muted-foreground tabular-nums">
                    {line.qty} × {money.format(line.unit)}
                  </p>
                </div>
                <span
                  className={cn(
                    "text-sm tabular-nums",
                    voided && "text-muted-foreground line-through"
                  )}
                >
                  {money.format(line.qty * line.unit)}
                </span>
              </div>
            ))}
            <Separator />
            <div className={cn(voided && "text-muted-foreground line-through")}>
              <Row
                label={COPY.total}
                value={money.format(order.total)}
                strong
              />
            </div>
            {order.received !== undefined ? (
              <Row label={COPY.received} value={money.format(order.received)} />
            ) : null}
            {order.change !== undefined ? (
              <Row label={COPY.change} value={money.format(order.change)} />
            ) : null}
            <Row
              label={COPY.estimatedCost}
              value={
                order.estimatedCost === null
                  ? COPY.costUnknown
                  : money.format(order.estimatedCost)
              }
            />
          </section>

          {order.customer || order.note ? (
            <section className="flex flex-col gap-2 rounded-2xl bg-muted px-4 py-3">
              {order.customer ? (
                <Row label={COPY.customer} value={order.customer} />
              ) : null}
              {order.note ? <Row label={COPY.note} value={order.note} /> : null}
            </section>
          ) : null}
        </div>

        {voided ? (
          <SheetFooter>
            <Button variant="outline" className="min-h-11">
              {COPY.close}
            </Button>
          </SheetFooter>
        ) : (
          <SheetFooter className="border-t">
            <div className="grid grid-cols-2 gap-2">
              <Button variant="outline" className="min-h-11">
                <HugeiconsIcon
                  icon={PrinterIcon}
                  strokeWidth={2}
                  data-icon="inline-start"
                />
                {COPY.reprintTicket}
              </Button>
              <Button variant="outline" className="min-h-11">
                <HugeiconsIcon
                  icon={ChefHatIcon}
                  strokeWidth={2}
                  data-icon="inline-start"
                />
                {COPY.reprintKitchen}
              </Button>
            </div>
            <Button
              variant="outline"
              className={`min-h-11 ${DESTRUCTIVE_OUTLINE}`}
            >
              {COPY.void}
            </Button>
          </SheetFooter>
        )}
      </SheetContent>
    </Sheet>
  )
}

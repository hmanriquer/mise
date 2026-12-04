import { Calculator01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { type CostSuggestionProgress, formatMxn } from "@workspace/contracts"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@workspace/ui/components/empty"
import { Progress, ProgressLabel, ProgressValue } from "@workspace/ui/components/progress"
import { CATALOG_ADMIN_COPY } from "../../constants/copy"
import { describeMissingSample } from "../../helpers/cost-suggestion-text"

const COPY = CATALOG_ADMIN_COPY.suggest
const PERCENT = 100

function percentOf(value: number, total: number): number {
  return Math.min((value / total) * PERCENT, PERCENT)
}

// Below the minimum sample: how far the business is from a first suggestion.
export function InsufficientSample({ progress }: { progress: CostSuggestionProgress }) {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <HugeiconsIcon icon={Calculator01Icon} strokeWidth={2} />
        </EmptyMedia>
        <EmptyTitle>{COPY.insufficientTitle}</EmptyTitle>
        <EmptyDescription>
          {COPY.insufficientBody(progress.requiredOrders, progress.requiredDays)}{" "}
          {describeMissingSample(progress)}
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent className="w-full max-w-sm gap-4">
        <Progress
          value={percentOf(progress.orderCount, progress.requiredOrders)}
          className="w-full"
        >
          <ProgressLabel>{COPY.ordersProgress}</ProgressLabel>
          <ProgressValue>
            {() => COPY.progressValue(progress.orderCount, progress.requiredOrders)}
          </ProgressValue>
        </Progress>
        <Progress value={percentOf(progress.salesDays, progress.requiredDays)} className="w-full">
          <ProgressLabel>{COPY.daysProgress}</ProgressLabel>
          <ProgressValue>
            {() => COPY.progressValue(progress.salesDays, progress.requiredDays)}
          </ProgressValue>
        </Progress>
        <p className="text-muted-foreground text-xs">
          {COPY.suppliesSoFar(formatMxn(progress.supplySpendCents))}
        </p>
      </EmptyContent>
    </Empty>
  )
}

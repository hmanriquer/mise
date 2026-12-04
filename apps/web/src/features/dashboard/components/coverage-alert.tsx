import { Alert02Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { type CostCoverage, formatMxn } from "@workspace/contracts"
import { Alert, AlertDescription, AlertTitle } from "@workspace/ui/components/alert"
import { useId } from "react"
import { DASHBOARD_COPY } from "../constants/copy"
import { formatSharePercent } from "../helpers/format-figures"
import { CatalogLink } from "./catalog-link"

interface CoverageAlertProps {
  coverage: CostCoverage
  salesCents: number
}

// Shown while some sales of the period have no known cost, so the margin covers only part.
export function CoverageAlert({ coverage, salesCents }: CoverageAlertProps) {
  const copy = DASHBOARD_COPY.coverage
  const titleId = useId()
  return (
    <Alert aria-labelledby={titleId}>
      <HugeiconsIcon icon={Alert02Icon} strokeWidth={2} />
      <AlertTitle id={titleId}>{copy.title(formatSharePercent(coverage.coveredPct))}</AlertTitle>
      <AlertDescription>
        <p>
          {copy.description(
            formatMxn(coverage.coveredSalesCents),
            formatMxn(salesCents),
            coverage.variantsWithoutCost.length,
          )}{" "}
          <CatalogLink>{copy.action}</CatalogLink>
          {copy.actionSuffix}
        </p>
      </AlertDescription>
    </Alert>
  )
}

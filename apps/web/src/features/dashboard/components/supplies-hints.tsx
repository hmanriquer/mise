import { Alert02Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import type { CostCoverage } from "@workspace/contracts"
import { Alert, AlertDescription, AlertTitle } from "@workspace/ui/components/alert"
import { DASHBOARD_COPY } from "../constants/copy"
import { formatSharePercent } from "../helpers/format-figures"
import { CatalogLink } from "./catalog-link"

const copy = DASHBOARD_COPY.supplies
const SENTENCE_END = "."

interface SuppliesHintsProps {
  suppliesBalanceCents: number
  coverage: CostCoverage
}

// A negative balance means sales consumed more than was bought: costs are likely too low.
// Variants without cost make the balance look bigger than it is.
export function SuppliesHints({ suppliesBalanceCents, coverage }: SuppliesHintsProps) {
  const missingCosts = coverage.variantsWithoutCost.length
  return (
    <>
      {suppliesBalanceCents < 0 ? (
        <Alert>
          <HugeiconsIcon icon={Alert02Icon} strokeWidth={2} />
          <AlertTitle>{copy.negativeTitle}</AlertTitle>
          <AlertDescription>
            <p>
              {copy.negativeDescription} <CatalogLink>{copy.catalogLink}</CatalogLink>
              {SENTENCE_END}
            </p>
          </AlertDescription>
        </Alert>
      ) : null}
      {missingCosts > 0 ? (
        <Alert>
          <HugeiconsIcon icon={Alert02Icon} strokeWidth={2} />
          <AlertDescription>
            <p>
              {copy.coverageHint(formatSharePercent(coverage.coveredPct), missingCosts)}{" "}
              <CatalogLink>{copy.catalogLink}</CatalogLink>
            </p>
          </AlertDescription>
        </Alert>
      ) : null}
    </>
  )
}

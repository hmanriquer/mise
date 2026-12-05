import { ArrowLeft01Icon, ArrowRight01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { Button } from "@workspace/ui/components/button"
import { DASHBOARD_COPY } from "../constants/copy"

interface PeriodStepperProps {
  canGoForward: boolean
  onPrevious: () => void
  onNext: () => void
}

export function PeriodStepper({ canGoForward, onPrevious, onNext }: PeriodStepperProps) {
  return (
    <>
      <Button variant="outline" size="icon" className="min-h-11 min-w-11" onClick={onPrevious}>
        <HugeiconsIcon icon={ArrowLeft01Icon} strokeWidth={2} />
        <span className="sr-only">{DASHBOARD_COPY.period.previous}</span>
      </Button>
      <Button
        variant="outline"
        size="icon"
        className="min-h-11 min-w-11"
        disabled={!canGoForward}
        onClick={onNext}
      >
        <HugeiconsIcon icon={ArrowRight01Icon} strokeWidth={2} />
        <span className="sr-only">{DASHBOARD_COPY.period.next}</span>
      </Button>
    </>
  )
}

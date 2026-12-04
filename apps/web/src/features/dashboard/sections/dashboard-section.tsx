import { toBusinessDate } from "@workspace/contracts"
import type { ReactNode } from "react"
import { SYNC_PHASE, useClock, useSyncStatus } from "@/features/shared"
import { DashboardHeader } from "../components/dashboard-header"
import { DashboardSkeleton } from "../components/dashboard-skeleton"
import { JumpToDatePopover } from "../components/jump-to-date-popover"
import { OfflineDataAlert } from "../components/offline-data-alert"
import { PeriodStepper } from "../components/period-stepper"
import { PeriodToggle } from "../components/period-toggle"
import { SummaryUnavailableAlert } from "../components/summary-unavailable-alert"
import { formatPeriodLabel, formatSavedAt } from "../helpers/format-period-label"
import {
  canGoForward,
  hasUpcomingDays,
  resolvePeriodView,
  searchForDate,
  searchForNext,
  searchForPeriod,
  searchForPrevious,
} from "../helpers/period-navigation"
import { SUMMARY_VIEW, toSummaryView } from "../helpers/summary-view"
import { useReportSummary } from "../queries/report-summary-query"
import type { DashboardPeriod } from "../types/dashboard-period"
import type { DashboardSearch } from "../types/dashboard-search"
import { DashboardSummary } from "./dashboard-summary"

interface DashboardSectionProps {
  search: DashboardSearch
  onSearchChange: (search: DashboardSearch) => void
  // The "Exportar CSV" menu for the period on screen (#20), composed by the route.
  exportMenu?: (period: DashboardPeriod) => ReactNode
}

// The period lives in the URL (`?period=&date=`), so any view of the tablero can be bookmarked.
export function DashboardSection({ search, onSearchChange, exportMenu }: DashboardSectionProps) {
  const today = toBusinessDate(useClock().now())
  const view = resolvePeriodView(search, today)
  const { state, refetch } = useReportSummary(view.period, view.range)
  const deviceOffline = useSyncStatus().phase === SYNC_PHASE.offline
  const summaryView = toSummaryView(state, deviceOffline)
  const periodLabel = formatPeriodLabel(view.period, view.range, today)

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-3 p-4">
      <DashboardHeader
        periodLabel={periodLabel}
        controls={
          <>
            <PeriodToggle
              period={view.period}
              onPeriodChange={(period) => onSearchChange(searchForPeriod(view, period))}
            />
            <PeriodStepper
              canGoForward={canGoForward(view, today)}
              onPrevious={() => onSearchChange(searchForPrevious(view, today))}
              onNext={() => onSearchChange(searchForNext(view, today))}
            />
            <JumpToDatePopover
              selected={view.anchor}
              today={today}
              onDatePick={(date) => onSearchChange(searchForDate(view, date))}
            />
            {exportMenu?.({ range: view.range, label: periodLabel })}
          </>
        }
      />
      {summaryView.kind === SUMMARY_VIEW.loading ? <DashboardSkeleton /> : null}
      {summaryView.kind === SUMMARY_VIEW.unavailable ? (
        <SummaryUnavailableAlert offline={summaryView.offline} onRetry={() => refetch()} />
      ) : null}
      {summaryView.kind === SUMMARY_VIEW.ready ? (
        <>
          {summaryView.savedAt === null ? null : (
            <OfflineDataAlert savedAt={formatSavedAt(summaryView.savedAt, today)} />
          )}
          <DashboardSummary
            summary={summaryView.summary}
            hasUpcomingDays={hasUpcomingDays(view, today)}
          />
        </>
      ) : null}
    </div>
  )
}

import { PlusSignIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { type Expense, FIRST_PAGE, toBusinessDate } from "@workspace/contracts"
import { Button } from "@workspace/ui/components/button"
import { type ReactNode, useState } from "react"
import {
  canGoForward,
  type DashboardPeriod,
  formatPeriodLabel,
  PeriodStepper,
  PeriodToggle,
  resolvePeriodView,
  searchForNext,
  searchForPeriod,
  searchForPrevious,
} from "@/features/dashboard"
import { SYNC_PHASE, useClock, useSyncStatus } from "@/features/shared"
import { ExpensesOfflineAlert } from "../components/expense-list-alerts"
import { ExpensesHeader } from "../components/expenses-header"
import { EXPENSES_COPY } from "../constants/copy"
import { CLOSED_EDITOR, startCreating, startEditing } from "../helpers/expense-editor-transitions"
import { toExpenseListQuery } from "../queries/expense-queries"
import type { ExpenseEditor } from "../types/expense-editor"
import type { ExpensesSearch } from "../types/expenses-search"
import { ExpenseDeleteSection } from "./expense-delete-section"
import { ExpenseEditorSection } from "./expense-editor-section"
import { ExpenseListSection } from "./expense-list-section"
import { ExpenseTotalsSection } from "./expense-totals-section"

interface ExpensesSectionProps {
  search: ExpensesSearch
  onSearchChange: (search: ExpensesSearch) => void
  // The "Exportar CSV" menu (#20) goes here, next to the period controls, as in the mock.
  exportMenu?: (period: DashboardPeriod) => ReactNode
}

// The period, filter and page live in the URL; the overlays are local state over the list.
export function ExpensesSection({ search, onSearchChange, exportMenu }: ExpensesSectionProps) {
  const today = toBusinessDate(useClock().now())
  const view = resolvePeriodView(search, today)
  const query = toExpenseListQuery(view, search.category, search.page ?? FIRST_PAGE)
  const periodLabel = formatPeriodLabel(view.period, view.range, today)
  const offline = useSyncStatus().phase === SYNC_PHASE.offline
  const [editor, setEditor] = useState<ExpenseEditor>(CLOSED_EDITOR)
  const [deleteTarget, setDeleteTarget] = useState<Expense | null>(null)
  // A new period starts on its first page with the same filter.
  const goToPeriod = (next: ExpensesSearch) =>
    onSearchChange({ ...next, category: search.category })

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 p-6">
      <ExpensesHeader
        periodLabel={periodLabel}
        controls={
          <>
            <PeriodToggle
              period={view.period}
              onPeriodChange={(period) => goToPeriod(searchForPeriod(view, period))}
            />
            <PeriodStepper
              canGoForward={canGoForward(view, today)}
              onPrevious={() => goToPeriod(searchForPrevious(view, today))}
              onNext={() => goToPeriod(searchForNext(view, today))}
            />
            {exportMenu?.({ range: view.range, label: periodLabel })}
            <Button className="min-h-11" onClick={() => setEditor(startCreating())}>
              <HugeiconsIcon icon={PlusSignIcon} strokeWidth={2} data-icon="inline-start" />
              {EXPENSES_COPY.register}
            </Button>
          </>
        }
      />
      {offline ? <ExpensesOfflineAlert /> : null}
      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <ExpenseListSection
          period={view.period}
          query={query}
          offline={offline}
          onCategoryChange={(category) => onSearchChange({ ...search, category, page: undefined })}
          onPageChange={(page) => onSearchChange({ ...search, page })}
          onEdit={(expense) => setEditor(startEditing(expense))}
          onDelete={setDeleteTarget}
        />
        <ExpenseTotalsSection view={view} query={query} />
      </div>
      <ExpenseEditorSection
        editor={editor}
        today={today}
        onEditorChange={setEditor}
        onDeleteRequest={setDeleteTarget}
      />
      <ExpenseDeleteSection
        target={deleteTarget}
        onDone={() => setDeleteTarget(null)}
        onEditorChange={setEditor}
      />
    </div>
  )
}

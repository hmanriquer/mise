import {
  EXPENSE_CATEGORY,
  type Expense,
  type ExpenseCategory,
  type ExpenseListQuery,
  type ReportPeriod,
} from "@workspace/contracts"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { EXPENSE_CATEGORY_LABELS } from "@/features/dashboard"
import { ExpenseCategorySelect, type SelectOption } from "../components/expense-category-select"
import { ExpenseListErrorAlert } from "../components/expense-list-alerts"
import { ExpensePager } from "../components/expense-pager"
import { ExpenseTable } from "../components/expense-table"
import { EXPENSES_COPY } from "../constants/copy"
import { ALL_CATEGORIES } from "../constants/expense-settings"
import { useExpenseList } from "../queries/expense-queries"

const COPY = EXPENSES_COPY.table
type CategoryFilter = ExpenseCategory | typeof ALL_CATEGORIES

const FILTER_OPTIONS: readonly SelectOption<CategoryFilter>[] = [
  { value: ALL_CATEGORIES, label: EXPENSES_COPY.categoryFilter },
  ...Object.values(EXPENSE_CATEGORY).map((value) => ({
    value,
    label: EXPENSE_CATEGORY_LABELS[value],
  })),
]

interface ExpenseListSectionProps {
  period: ReportPeriod
  query: ExpenseListQuery
  offline: boolean
  onCategoryChange: (category: ExpenseCategory | undefined) => void
  onPageChange: (page: number) => void
  onEdit: (expense: Expense) => void
  onDelete: (expense: Expense) => void
}

export function ExpenseListSection({
  period,
  query,
  offline,
  onCategoryChange,
  onPageChange,
  ...rowActions
}: ExpenseListSectionProps) {
  const list = useExpenseList(query)

  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <CardTitle>{COPY.title[period]}</CardTitle>
          <CardDescription>{COPY.description}</CardDescription>
        </div>
        <ExpenseCategorySelect<CategoryFilter>
          label={COPY.category}
          value={query.category ?? ALL_CATEGORIES}
          options={FILTER_OPTIONS}
          onValueChange={(value) => onCategoryChange(value === ALL_CATEGORIES ? undefined : value)}
        />
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {list.data === undefined && list.isError && !offline ? (
          <ExpenseListErrorAlert onRetry={() => void list.refetch()} />
        ) : null}
        {list.data === undefined && list.isPending && !offline ? (
          <Skeleton className="h-48" aria-label={COPY.loading} />
        ) : null}
        {list.data?.items.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">{COPY.empty}</p>
        ) : null}
        {list.data !== undefined && list.data.items.length > 0 ? (
          <ExpenseTable expenses={list.data.items} actionsDisabled={offline} {...rowActions} />
        ) : null}
        {list.data === undefined ? null : (
          <ExpensePager pageInfo={list.data} onPageChange={onPageChange} />
        )}
      </CardContent>
    </Card>
  )
}

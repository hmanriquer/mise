import { ArrowLeft01Icon, ArrowRight01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { FIRST_PAGE, type PageInfo } from "@workspace/contracts"
import { Button } from "@workspace/ui/components/button"
import { Pagination, PaginationContent, PaginationItem } from "@workspace/ui/components/pagination"
import { EXPENSES_COPY } from "../constants/copy"

const COPY = EXPENSES_COPY.pages

interface ExpensePagerProps {
  pageInfo: Pick<PageInfo, "page" | "totalPages">
  onPageChange: (page: number) => void
}

// Only when the period has more than one page of expenses.
export function ExpensePager({ pageInfo: { page, totalPages }, onPageChange }: ExpensePagerProps) {
  if (totalPages <= FIRST_PAGE) {
    return null
  }
  return (
    <Pagination aria-label={COPY.label}>
      <PaginationContent className="gap-2">
        <PaginationItem>
          <Button
            variant="outline"
            className="min-h-11"
            disabled={page <= FIRST_PAGE}
            onClick={() => onPageChange(page - 1)}
          >
            <HugeiconsIcon icon={ArrowLeft01Icon} strokeWidth={2} data-icon="inline-start" />
            {COPY.previous}
          </Button>
        </PaginationItem>
        <PaginationItem className="px-2 text-sm text-muted-foreground tabular-nums">
          {COPY.current(page, totalPages)}
        </PaginationItem>
        <PaginationItem>
          <Button
            variant="outline"
            className="min-h-11"
            disabled={page >= totalPages}
            onClick={() => onPageChange(page + 1)}
          >
            {COPY.next}
            <HugeiconsIcon icon={ArrowRight01Icon} strokeWidth={2} data-icon="inline-end" />
          </Button>
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  )
}

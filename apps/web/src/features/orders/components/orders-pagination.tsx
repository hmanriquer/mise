import { ArrowLeft01Icon, ArrowRight01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { FIRST_PAGE } from "@workspace/contracts"
import { Button } from "@workspace/ui/components/button"
import { Pagination, PaginationContent, PaginationItem } from "@workspace/ui/components/pagination"
import { ORDERS_COPY } from "../constants/copy"

const COPY = ORDERS_COPY.pagination

interface OrdersPaginationProps {
  page: number
  totalPages: number
  onPageChange: (page: number) => void
}

// Shown only when the day has more than one page (ORDERS_PAGE_SIZE orders).
export function OrdersPagination({ page, totalPages, onPageChange }: OrdersPaginationProps) {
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
        <PaginationItem className="text-muted-foreground px-2 text-sm tabular-nums">
          {COPY.page(page, totalPages)}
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

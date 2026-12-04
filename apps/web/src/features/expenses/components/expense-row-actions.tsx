import { MoreHorizontalIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { Button } from "@workspace/ui/components/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@workspace/ui/components/dropdown-menu"
import { EXPENSES_COPY } from "../constants/copy"

const COPY = EXPENSES_COPY.table

interface ExpenseRowActionsProps {
  description: string
  // Editing and deleting need the server; offline the menu stays closed.
  disabled: boolean
  onEdit: () => void
  onDelete: () => void
}

export function ExpenseRowActions({
  description,
  disabled,
  onEdit,
  onDelete,
}: ExpenseRowActionsProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        disabled={disabled}
        render={<Button variant="ghost" size="icon" className="min-h-11 min-w-11" />}
      >
        <HugeiconsIcon icon={MoreHorizontalIcon} strokeWidth={2} />
        <span className="sr-only">{COPY.rowActions(description)}</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem className="min-h-11" onClick={onEdit}>
          {COPY.edit}
        </DropdownMenuItem>
        <DropdownMenuItem className="min-h-11" variant="destructive" onClick={onDelete}>
          {COPY.delete}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

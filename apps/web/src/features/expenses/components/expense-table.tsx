import { countsAsSupplies, type Expense, formatMxn } from "@workspace/contracts"
import { Badge } from "@workspace/ui/components/badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@workspace/ui/components/table"
import { EXPENSE_CATEGORY_LABELS, formatDayTick } from "@/features/dashboard"
import { EXPENSES_COPY } from "../constants/copy"
import { ExpenseRowActions } from "./expense-row-actions"

const COPY = EXPENSES_COPY.table

interface ExpenseTableProps {
  expenses: readonly Expense[]
  actionsDisabled: boolean
  onEdit: (expense: Expense) => void
  onDelete: (expense: Expense) => void
}

// Newest spend first, as the API sends it.
export function ExpenseTable({ expenses, actionsDisabled, onEdit, onDelete }: ExpenseTableProps) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>{COPY.date}</TableHead>
          <TableHead>{COPY.category}</TableHead>
          <TableHead>{COPY.descriptionColumn}</TableHead>
          <TableHead className="text-right">{COPY.amount}</TableHead>
          <TableHead className="w-12">
            <span className="sr-only">{COPY.actions}</span>
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {expenses.map((expense) => (
          <TableRow key={expense.id} className="h-12">
            <TableCell className="tabular-nums">{formatDayTick(expense.businessDate)}</TableCell>
            <TableCell>
              {/* Insumos and Empaques count as supplies, so they stand apart. */}
              <Badge variant={countsAsSupplies(expense.category) ? "secondary" : "outline"}>
                {EXPENSE_CATEGORY_LABELS[expense.category]}
              </Badge>
            </TableCell>
            <TableCell className="max-w-72">
              <p className="truncate">{expense.description}</p>
              <p className="truncate text-xs text-muted-foreground">
                {expense.supplier ?? COPY.noSupplier}
              </p>
            </TableCell>
            <TableCell className="text-right font-medium tabular-nums">
              {formatMxn(expense.amountCents)}
            </TableCell>
            <TableCell className="text-right">
              <ExpenseRowActions
                description={expense.description}
                disabled={actionsDisabled}
                onEdit={() => onEdit(expense)}
                onDelete={() => onDelete(expense)}
              />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}

import type { Expense } from "@workspace/contracts"
import { DeleteExpenseDialog } from "../components/delete-expense-dialog"
import { useExpenseOutcomes } from "../queries/use-expense-outcomes"
import { useExpenseWrites } from "../queries/use-expense-writes"
import type { ExpenseEditor } from "../types/expense-editor"

interface ExpenseDeleteSectionProps {
  // The expense waiting for confirmation; null keeps the dialog closed.
  target: Expense | null
  onDone: () => void
  // A 409 opens the editor on the reloaded expense, so the owner sees what changed.
  onEditorChange: (editor: ExpenseEditor) => void
}

export function ExpenseDeleteSection({
  target,
  onDone,
  onEditorChange,
}: ExpenseDeleteSectionProps) {
  const { remove } = useExpenseWrites()
  const outcomes = useExpenseOutcomes(onEditorChange)

  const confirm = async (expense: Expense) => {
    const result = await remove.mutateAsync(expense)
    onDone()
    await outcomes.afterDelete(expense, result)
  }

  return (
    <DeleteExpenseDialog
      open={target !== null}
      deleting={remove.isPending}
      onConfirm={() => (target === null ? undefined : void confirm(target))}
      onCancel={onDone}
    />
  )
}

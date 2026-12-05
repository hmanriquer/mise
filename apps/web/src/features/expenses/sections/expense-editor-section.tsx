import type { BusinessDate, Expense } from "@workspace/contracts"
import { useState } from "react"
import { ExpenseConflictNotice, ExpenseForm } from "../components/expense-form"
import { ExpenseOverlay } from "../components/expense-overlay"
import { EXPENSES_COPY } from "../constants/copy"
import { CLOSED_EDITOR } from "../helpers/expense-editor-transitions"
import { expenseFormValuesOf, newExpenseValues } from "../helpers/expense-form-values"
import { EXPENSE_TOASTS } from "../helpers/expense-toasts"
import { toRecordFailure } from "../helpers/to-record-failure"
import { useExpenseOutcomes } from "../queries/use-expense-outcomes"
import { useExpenseWrites } from "../queries/use-expense-writes"
import { EXPENSE_EDITOR, type ExpenseEditor } from "../types/expense-editor"
import type { ExpenseFormValues } from "../types/expense-form"

const COPY = EXPENSES_COPY.form

interface ExpenseEditorSectionProps {
  editor: ExpenseEditor
  today: BusinessDate
  onEditorChange: (editor: ExpenseEditor) => void
  onDeleteRequest: (expense: Expense) => void
}

type OpenEditor = Exclude<ExpenseEditor, { kind: typeof EXPENSE_EDITOR.closed }>

// The overlay keeps showing what it had while it animates closed.
function useShownEditor(editor: ExpenseEditor): OpenEditor | null {
  const [shown, setShown] = useState<OpenEditor | null>(null)
  if (editor.kind !== EXPENSE_EDITOR.closed && editor !== shown) {
    setShown(editor)
  }
  return shown
}

// "Registrar gasto" (outbox, works offline) and "Editar gasto" (online, at its version).
export function ExpenseEditorSection({
  editor,
  today,
  onEditorChange,
  onDeleteRequest,
}: ExpenseEditorSectionProps) {
  const shown = useShownEditor(editor)
  const [failure, setFailure] = useState<string | null>(null)
  const writes = useExpenseWrites()
  const outcomes = useExpenseOutcomes((next) => {
    setFailure(null)
    onEditorChange(next)
  })
  if (shown === null) {
    return null
  }

  const close = () => {
    setFailure(null)
    onEditorChange(CLOSED_EDITOR)
  }

  const record = (values: ExpenseFormValues) =>
    writes.record.mutate(values, {
      onSuccess: () => {
        EXPENSE_TOASTS.recorded()
        close()
      },
      onError: (error) => setFailure(toRecordFailure(error)),
    })

  if (shown.kind === EXPENSE_EDITOR.creating) {
    return (
      <ExpenseOverlay
        open={editor.kind !== EXPENSE_EDITOR.closed}
        title={COPY.newTitle}
        description={COPY.newDescription}
        onClose={close}
      >
        <ExpenseForm
          key={shown.kind}
          defaultValues={newExpenseValues(today)}
          today={today}
          failure={failure}
          submitLabel={COPY.save}
          submitting={writes.record.isPending}
          onCancel={close}
          onSubmit={record}
        />
      </ExpenseOverlay>
    )
  }

  const { expense } = shown
  const save = async (values: ExpenseFormValues) => {
    const result = await writes.save.mutateAsync({ expense, values })
    setFailure(await outcomes.afterSave(expense, result))
  }

  return (
    <ExpenseOverlay
      open={editor.kind !== EXPENSE_EDITOR.closed}
      title={COPY.editTitle}
      description={COPY.editDescription}
      onClose={close}
    >
      <ExpenseForm
        key={`${shown.kind}-${expense.id}-${expense.version}`}
        defaultValues={expenseFormValuesOf(expense)}
        today={today}
        notice={shown.kind === EXPENSE_EDITOR.conflict ? <ExpenseConflictNotice /> : null}
        failure={failure}
        submitLabel={COPY.saveChanges}
        submitting={writes.save.isPending}
        onCancel={close}
        onDelete={() => onDeleteRequest(expense)}
        onSubmit={(values) => void save(values)}
      />
    </ExpenseOverlay>
  )
}

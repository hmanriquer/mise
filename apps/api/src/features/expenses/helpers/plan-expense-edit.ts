import {
  EXPENSE_EDITABLE_FIELDS,
  type Expense,
  type ExpenseEditableField,
  toBusinessDate,
  type UpdateExpenseRequest,
} from "@workspace/contracts"
import type { AuditDetails } from "../../shared"
import type { EditableExpense, ExpenseEditChanges } from "../types/expense-rows"

const VERSION_STEP = 1
const BEFORE_SUFFIX = "Before"
const AFTER_SUFFIX = "After"

function editedFields(current: Expense, request: UpdateExpenseRequest): EditableExpense {
  return {
    category: request.category ?? current.category,
    amountCents: request.amountCents ?? current.amountCents,
    description: request.description ?? current.description,
    // null is a value here: it clears the supplier.
    supplier: request.supplier === undefined ? current.supplier : request.supplier,
    spentAt: request.spentAt ?? current.spentAt,
  }
}

function changedFields(before: EditableExpense, after: EditableExpense): ExpenseEditableField[] {
  return EXPENSE_EDITABLE_FIELDS.filter((field) => before[field] !== after[field])
}

// Old and new value of each changed field, e.g. amountCentsBefore / amountCentsAfter.
function auditDetailsFor(
  before: EditableExpense,
  after: EditableExpense,
  version: number,
): AuditDetails {
  const details: AuditDetails = { version }
  for (const field of changedFields(before, after)) {
    details[`${field}${BEFORE_SUFFIX}`] = before[field]
    details[`${field}${AFTER_SUFFIX}`] = after[field]
  }
  return details
}

// What an edit writes and what its audit entry records. The business date always follows
// spentAt; the payload hash is never touched.
export function planExpenseEdit(
  current: Expense,
  request: UpdateExpenseRequest,
  now: number,
): { changes: ExpenseEditChanges; details: AuditDetails } {
  const fields = editedFields(current, request)
  const version = nextVersion(current)
  return {
    changes: {
      ...fields,
      businessDate: toBusinessDate(fields.spentAt),
      version,
      updatedAt: now,
    },
    details: auditDetailsFor(current, fields, version),
  }
}

export function nextVersion(current: Pick<Expense, "version">): number {
  return current.version + VERSION_STEP
}

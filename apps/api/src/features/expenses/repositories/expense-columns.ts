import { expense } from "@workspace/db"

// What the API returns: every column but the payload hash and the soft-delete stamp.
export const EXPENSE_COLUMNS = {
  id: expense.id,
  deviceId: expense.deviceId,
  category: expense.category,
  amountCents: expense.amountCents,
  description: expense.description,
  supplier: expense.supplier,
  spentAt: expense.spentAt,
  businessDate: expense.businessDate,
  version: expense.version,
  createdAt: expense.createdAt,
  updatedAt: expense.updatedAt,
}

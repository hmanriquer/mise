import { toast } from "sonner"
import { EXPENSES_COPY } from "../constants/copy"

const COPY = EXPENSES_COPY.toasts

export const EXPENSE_TOASTS = {
  recorded: () => toast.success(COPY.recorded, { description: COPY.recordedDescription }),
  saved: () => toast.success(COPY.saved),
  deleted: () => toast.success(COPY.deleted),
  deleteFailed: () => toast.error(COPY.deleteFailed),
  missing: () => toast.error(COPY.missing),
  notSaved: () => toast.error(EXPENSES_COPY.form.failures.notSaved),
} as const

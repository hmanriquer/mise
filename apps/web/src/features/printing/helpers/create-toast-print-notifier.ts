import { toast } from "sonner"
import { PRINTING_COPY } from "../constants/copy"
import type { PrintNotifier } from "../types/print-notifier"

const COPY = PRINTING_COPY.toast
// The printer may take a while to come back; the retry stays until it is used or dismissed.
const UNTIL_RETRIED_DURATION_MS = Number.POSITIVE_INFINITY
const PRINT_FAILURE_TOAST_PREFIX = "print-failure-"
const PRINT_DIALOG_TOAST_ID = "print-dialog-shown"

export function createToastPrintNotifier(): PrintNotifier {
  return {
    printFailed(folio, retry) {
      toast.error(COPY.printFailed, {
        // A second failure of the same order replaces its toast instead of stacking.
        id: `${PRINT_FAILURE_TOAST_PREFIX}${folio}`,
        description: COPY.printFailedDetail,
        duration: UNTIL_RETRIED_DURATION_MS,
        action: { label: COPY.retry, onClick: retry },
      })
    },
    printDialogShown() {
      toast.info(COPY.dialogShown, {
        id: PRINT_DIALOG_TOAST_ID,
        description: COPY.dialogShownDetail,
      })
    },
  }
}

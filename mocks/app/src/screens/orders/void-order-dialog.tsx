import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { Textarea } from "@/components/ui/textarea"
import { ORDERS_COPY } from "@/copy/orders"
import { DESTRUCTIVE_OUTLINE } from "@/components/v2/destructive"

const COPY = ORDERS_COPY.void
/** Production: VOID_REASON_MIN_LENGTH in contracts (the event only caps it at 280 today). */
const VOID_REASON_MIN_LENGTH = 10

export function VoidOrderDialog({
  folio,
  open,
}: {
  folio: string
  open: boolean
}) {
  return (
    <AlertDialog open={open}>
      <AlertDialogContent
        className="data-[size=default]:sm:max-w-lg"
        initialFocus={false}
      >
        <AlertDialogHeader>
          <AlertDialogTitle>{COPY.title(folio)}</AlertDialogTitle>
          <AlertDialogDescription>{COPY.body}</AlertDialogDescription>
        </AlertDialogHeader>
        <Field>
          <FieldLabel htmlFor="void-reason">{COPY.reason}</FieldLabel>
          <div className="flex flex-wrap gap-2">
            {COPY.quickReasons.map((reason, index) => (
              <Button
                key={reason}
                type="button"
                variant={index === 1 ? "secondary" : "outline"}
                className="min-h-11"
              >
                {reason}
              </Button>
            ))}
          </div>
          <Textarea
            id="void-reason"
            required
            defaultValue="El cliente canceló antes de que se preparara."
            className="min-h-20"
          />
          <FieldDescription>
            {COPY.reasonHint(VOID_REASON_MIN_LENGTH)}
          </FieldDescription>
        </Field>
        <AlertDialogFooter>
          <AlertDialogCancel className="min-h-11">
            {COPY.cancel}
          </AlertDialogCancel>
          <AlertDialogAction
            variant="outline"
            className={`min-h-11 ${DESTRUCTIVE_OUTLINE}`}
          >
            {COPY.confirm}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

import { type AcceptCostSuggestionsRequest, COST_SUGGESTION_STATUS } from "@workspace/contracts"
import { Button } from "@workspace/ui/components/button"
import {
  Sheet,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@workspace/ui/components/sheet"
import { Spinner } from "@workspace/ui/components/spinner"
import { toast } from "sonner"
import { InsufficientSample } from "../components/cost-suggestions/insufficient-sample"
import { ReadySuggestions } from "../components/cost-suggestions/ready-suggestions"
import { CATALOG_ADMIN_COPY } from "../constants/copy"
import { useAcceptCostSuggestions, useCostSuggestions } from "../queries/cost-suggestion-queries"
import { EDIT_OUTCOME } from "../types/edit-result"

const COPY = CATALOG_ADMIN_COPY.suggest

interface CostSuggestionsSectionProps {
  open: boolean
  onClose: () => void
}

function SuggestionsPending({ failed, onClose }: { failed: boolean; onClose: () => void }) {
  return (
    <>
      <SheetHeader className="pr-14">
        <SheetTitle className="font-heading text-xl">{COPY.title}</SheetTitle>
      </SheetHeader>
      <div className="text-muted-foreground flex flex-1 items-center justify-center gap-2 px-6 text-sm">
        {failed ? null : <Spinner aria-hidden />}
        {failed ? COPY.loadFailed : COPY.loading}
      </div>
      <SheetFooter className="flex-row justify-end border-t">
        <Button variant="outline" className="min-h-11" onClick={onClose}>
          {COPY.close}
        </Button>
      </SheetFooter>
    </>
  )
}

// "Sugerir costos" (#18): the same sheet on PC and tablet.
export function CostSuggestionsSection({ open, onClose }: CostSuggestionsSectionProps) {
  const suggestions = useCostSuggestions(open)
  const accept = useAcceptCostSuggestions()
  const response = suggestions.isFetching ? undefined : suggestions.data

  function handleAccept(items: AcceptCostSuggestionsRequest["items"]) {
    accept.mutate(items, {
      onSuccess: (outcome) => {
        if (outcome === EDIT_OUTCOME.conflict) {
          toast.error(CATALOG_ADMIN_COPY.conflictToast)
          return
        }
        toast.success(COPY.accepted(items.length))
        onClose()
      },
      onError: () => toast.error(CATALOG_ADMIN_COPY.saveFailed),
    })
  }

  return (
    <Sheet open={open} onOpenChange={(next) => (next ? undefined : onClose())}>
      <SheetContent className="w-full data-[side=right]:sm:max-w-2xl">
        {response === undefined ? (
          <SuggestionsPending failed={suggestions.isError} onClose={onClose} />
        ) : null}
        {response?.status === COST_SUGGESTION_STATUS.ready ? (
          <ReadySuggestions
            key={suggestions.dataUpdatedAt}
            response={response}
            accepting={accept.isPending}
            onAccept={handleAccept}
            onCancel={onClose}
          />
        ) : null}
        {response?.status === COST_SUGGESTION_STATUS.insufficientData ? (
          <>
            <SheetHeader className="pr-14">
              <SheetTitle className="font-heading text-xl">{COPY.title}</SheetTitle>
            </SheetHeader>
            <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-6">
              <InsufficientSample progress={response.progress} />
            </div>
            <SheetFooter className="flex-row justify-end border-t">
              <Button variant="outline" className="min-h-11" onClick={onClose}>
                {COPY.close}
              </Button>
            </SheetFooter>
          </>
        ) : null}
      </SheetContent>
    </Sheet>
  )
}

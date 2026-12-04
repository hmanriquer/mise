import {
  type AcceptCostSuggestionsRequest,
  type COST_SUGGESTION_STATUS,
  type CostSuggestionsResponse,
  formatMxn,
} from "@workspace/contracts"
import { Button } from "@workspace/ui/components/button"
import {
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@workspace/ui/components/sheet"
import { Spinner } from "@workspace/ui/components/spinner"
import { useState } from "react"
import { CATALOG_ADMIN_COPY } from "../../constants/copy"
import { describeRatio, formatSuggestionRange } from "../../helpers/cost-suggestion-text"
import {
  defaultSelection,
  toAcceptItems,
  toggleAll,
  toggleSelection,
} from "../../helpers/suggestion-selection"
import { SuggestionTable } from "./suggestion-table"

const COPY = CATALOG_ADMIN_COPY.suggest
const NONE = 0

type ReadyResponse = Extract<
  CostSuggestionsResponse,
  { status: typeof COST_SUGGESTION_STATUS.ready }
>

interface ReadySuggestionsProps {
  response: ReadyResponse
  accepting: boolean
  onAccept: (items: AcceptCostSuggestionsRequest["items"]) => void
  onCancel: () => void
}

// The explanation, the table and "Aceptar seleccionados (N)". Manual costs start unticked.
export function ReadySuggestions({
  response,
  accepting,
  onAccept,
  onCancel,
}: ReadySuggestionsProps) {
  const { suggestions } = response
  const [selection, setSelection] = useState(() => defaultSelection(suggestions))
  const items = toAcceptItems(suggestions, selection)

  return (
    <>
      <SheetHeader className="pr-14">
        <SheetTitle className="font-heading text-xl">{COPY.title}</SheetTitle>
        <SheetDescription>
          {COPY.explanation(
            formatMxn(response.supplySpendCents),
            formatMxn(response.revenueCents),
            formatSuggestionRange(response.range),
          )}{" "}
          {describeRatio(response.ratio)}
        </SheetDescription>
      </SheetHeader>
      <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-6">
        {suggestions.length === NONE ? (
          <p className="text-muted-foreground text-sm">{COPY.nothingToSuggest}</p>
        ) : (
          <>
            <p className="bg-muted rounded-2xl px-4 py-3 text-sm">{COPY.manualHint}</p>
            <SuggestionTable
              suggestions={suggestions}
              selection={selection}
              onToggle={(variantId) => setSelection(toggleSelection(selection, variantId))}
              onToggleAll={() => setSelection(toggleAll(selection, suggestions))}
            />
          </>
        )}
      </div>
      <SheetFooter className="flex-row justify-end border-t">
        <Button variant="outline" className="min-h-11" onClick={onCancel}>
          {COPY.cancel}
        </Button>
        <Button
          className="min-h-11"
          disabled={accepting || items.length === NONE}
          onClick={() => onAccept(items)}
        >
          {accepting ? <Spinner aria-hidden data-icon="inline-start" /> : null}
          {COPY.accept(items.length)}
        </Button>
      </SheetFooter>
    </>
  )
}

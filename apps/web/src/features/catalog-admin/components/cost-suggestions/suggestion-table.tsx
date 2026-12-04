import type { CostSuggestion } from "@workspace/contracts"
import { Checkbox } from "@workspace/ui/components/checkbox"
import { Table, TableBody, TableHead, TableHeader, TableRow } from "@workspace/ui/components/table"
import { CATALOG_ADMIN_COPY } from "../../constants/copy"
import { SELECT_ALL_STATE, selectAllState } from "../../helpers/suggestion-selection"
import { SuggestionRow } from "./suggestion-row"

const COPY = CATALOG_ADMIN_COPY.suggest

interface SuggestionTableProps {
  suggestions: readonly CostSuggestion[]
  selection: ReadonlySet<string>
  onToggle: (variantId: string) => void
  onToggleAll: () => void
}

// Current vs suggested cost per variant, in catalog order, with a checkbox per row.
export function SuggestionTable({
  suggestions,
  selection,
  onToggle,
  onToggleAll,
}: SuggestionTableProps) {
  const allState = selectAllState(selection, suggestions)
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="w-12">
            <div className="flex min-h-11 items-center">
              <Checkbox
                checked={allState === SELECT_ALL_STATE.all}
                indeterminate={allState === SELECT_ALL_STATE.some}
                onCheckedChange={onToggleAll}
                aria-label={COPY.selectAll}
              />
            </div>
          </TableHead>
          <TableHead>{COPY.variant}</TableHead>
          <TableHead className="text-right">{COPY.current}</TableHead>
          <TableHead className="text-right">{COPY.suggested}</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {suggestions.map((suggestion) => (
          <SuggestionRow
            key={suggestion.variantId}
            suggestion={suggestion}
            selected={selection.has(suggestion.variantId)}
            onToggle={() => onToggle(suggestion.variantId)}
          />
        ))}
      </TableBody>
    </Table>
  )
}

import { COST_SOURCE, type CostSuggestion, formatMxn } from "@workspace/contracts"
import { Badge } from "@workspace/ui/components/badge"
import { Checkbox } from "@workspace/ui/components/checkbox"
import { TableCell, TableRow } from "@workspace/ui/components/table"
import { CATALOG_ADMIN_COPY } from "../../constants/copy"
import { suggestionLabel } from "../../helpers/cost-suggestion-text"

const COPY = CATALOG_ADMIN_COPY
function CostSourceBadge({ source }: { source: CostSuggestion["costSource"] }) {
  if (source === COST_SOURCE.manual) {
    return <Badge variant="outline">{COPY.badges.manual}</Badge>
  }
  if (source === COST_SOURCE.suggested) {
    return <Badge variant="secondary">{COPY.badges.suggested}</Badge>
  }
  return null
}

interface SuggestionRowProps {
  suggestion: CostSuggestion
  selected: boolean
  onToggle: () => void
}

export function SuggestionRow({ suggestion, selected, onToggle }: SuggestionRowProps) {
  const label = suggestionLabel(suggestion)
  return (
    <TableRow>
      <TableCell className="py-0">
        <div className="flex min-h-11 items-center">
          <Checkbox checked={selected} onCheckedChange={onToggle} aria-label={label} />
        </div>
      </TableCell>
      <TableCell className="whitespace-normal">{label}</TableCell>
      <TableCell className="text-right">
        <div className="flex items-center justify-end gap-2">
          <CostSourceBadge source={suggestion.costSource} />
          <span className="tabular-nums">
            {suggestion.currentCostCents === null
              ? COPY.suggest.none
              : formatMxn(suggestion.currentCostCents)}
          </span>
        </div>
      </TableCell>
      <TableCell className="text-right font-medium tabular-nums">
        {formatMxn(suggestion.suggestedCostCents)}
      </TableCell>
    </TableRow>
  )
}

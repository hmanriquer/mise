import { enumValues } from "@workspace/contracts"
import { Field, FieldLabel } from "@workspace/ui/components/field"
import { ToggleGroup, ToggleGroupItem } from "@workspace/ui/components/toggle-group"
import { EXPORTS_COPY } from "../constants/copy"
import { EXPORT_KIND, type ExportKind } from "../types/csv-export"

const KIND_LABELS: Record<ExportKind, string> = {
  [EXPORT_KIND.orders]: EXPORTS_COPY.orders,
  [EXPORT_KIND.expenses]: EXPORTS_COPY.expenses,
}
const KINDS = enumValues(EXPORT_KIND)
const ROW_SPACING = 2

interface ExportKindFieldProps {
  kind: ExportKind
  onKindChange: (kind: ExportKind) => void
}

function isExportKind(value: unknown): value is ExportKind {
  return KINDS.some((kind) => kind === value)
}

export function ExportKindField({ kind, onKindChange }: ExportKindFieldProps) {
  return (
    <Field>
      <FieldLabel>{EXPORTS_COPY.dialog.what}</FieldLabel>
      <ToggleGroup
        aria-label={EXPORTS_COPY.dialog.what}
        variant="outline"
        spacing={ROW_SPACING}
        orientation="vertical"
        value={[kind]}
        onValueChange={(values) => {
          // Pressing the chosen kind again empties the group; the choice stays as it was.
          const [picked] = values
          if (isExportKind(picked)) {
            onKindChange(picked)
          }
        }}
        className="w-full flex-col"
      >
        {KINDS.map((value) => (
          <ToggleGroupItem key={value} value={value} className="min-h-11 w-full justify-start px-4">
            {KIND_LABELS[value]}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </Field>
  )
}

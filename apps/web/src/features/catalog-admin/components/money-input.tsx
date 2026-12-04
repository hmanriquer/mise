import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from "@workspace/ui/components/input-group"
import { CATALOG_ADMIN_COPY } from "../constants/copy"

const DECIMAL_KEYBOARD = "decimal"

interface MoneyInputProps {
  value: string
  invalid: boolean
  onChange: (value: string) => void
  onBlur?: () => void
  // Either a visible label's `htmlFor` target or, in a matrix cell, its own accessible name.
  id?: string
  label?: string
}

// "$ 45.00": pesos as typed, parsed to centavos only when saving.
export function MoneyInput({ value, invalid, onChange, onBlur, id, label }: MoneyInputProps) {
  return (
    <InputGroup className="min-h-11" data-invalid={invalid}>
      <InputGroupAddon>
        <InputGroupText>{CATALOG_ADMIN_COPY.editor.currency}</InputGroupText>
      </InputGroupAddon>
      <InputGroupInput
        id={id}
        inputMode={DECIMAL_KEYBOARD}
        aria-label={label}
        aria-invalid={invalid}
        className="min-h-11 tabular-nums"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onBlur={onBlur}
      />
    </InputGroup>
  )
}

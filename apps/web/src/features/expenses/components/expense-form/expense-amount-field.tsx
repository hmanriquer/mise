import { Field, FieldDescription, FieldError, FieldLabel } from "@workspace/ui/components/field"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from "@workspace/ui/components/input-group"
import { useId } from "react"
import { EXPENSES_COPY } from "../../constants/copy"
import type { ExpenseFieldControl } from "./types"

const COPY = EXPENSES_COPY.form

export function ExpenseAmountField({
  value,
  onChange,
  onBlur,
  errors,
}: ExpenseFieldControl<string>) {
  const id = useId()
  const invalid = errors.length > 0
  return (
    <Field data-invalid={invalid}>
      <FieldLabel htmlFor={id}>{COPY.amount}</FieldLabel>
      <InputGroup className="min-h-11">
        <InputGroupAddon>
          <InputGroupText>{COPY.currencySymbol}</InputGroupText>
        </InputGroupAddon>
        <InputGroupInput
          id={id}
          inputMode="decimal"
          autoComplete="off"
          placeholder={COPY.amountPlaceholder}
          className="min-h-11 tabular-nums"
          value={value}
          aria-invalid={invalid}
          onChange={(event) => onChange(event.target.value)}
          onBlur={onBlur}
        />
      </InputGroup>
      {invalid ? (
        <FieldError errors={errors} />
      ) : (
        <FieldDescription>{COPY.amountHint}</FieldDescription>
      )}
    </Field>
  )
}

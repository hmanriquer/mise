import { formatCentsAsDecimal, toCents } from "@workspace/contracts"
import { Button } from "@workspace/ui/components/button"
import { Field, FieldError, FieldLabel } from "@workspace/ui/components/field"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from "@workspace/ui/components/input-group"
import { useId } from "react"
import { CASH_QUICK_AMOUNTS_PESOS } from "../../constants/checkout-settings"
import { CHECKOUT_COPY } from "../../constants/copy"
import { parseReceivedCents } from "../../helpers/cash-change"

interface CashReceivedFieldProps {
  value: string
  totalCents: number
  onChange: (received: string) => void
}

const COPY = CHECKOUT_COPY.cash
const INVALID_RECEIVED_ERRORS = [{ message: COPY.invalidReceived }]

interface QuickAmount {
  label: string
  cents: number
}

function quickAmounts(totalCents: number): QuickAmount[] {
  return [
    { label: COPY.exact, cents: totalCents },
    ...CASH_QUICK_AMOUNTS_PESOS.map((pesos) => ({
      label: COPY.quickAmount(pesos),
      cents: toCents(pesos),
    })),
  ]
}

export function CashReceivedField({ value, totalCents, onChange }: CashReceivedFieldProps) {
  const inputId = useId()
  const receivedCents = parseReceivedCents(value)
  const invalid = value.trim() !== "" && receivedCents === null

  return (
    <Field data-invalid={invalid}>
      <FieldLabel htmlFor={inputId}>{COPY.received}</FieldLabel>
      <InputGroup className="min-h-11">
        <InputGroupAddon>
          <InputGroupText>{COPY.currencySymbol}</InputGroupText>
        </InputGroupAddon>
        <InputGroupInput
          id={inputId}
          inputMode="decimal"
          autoComplete="off"
          placeholder={COPY.receivedPlaceholder}
          className="min-h-11 tabular-nums"
          value={value}
          aria-invalid={invalid}
          onChange={(event) => onChange(event.target.value)}
        />
      </InputGroup>
      <FieldError errors={invalid ? INVALID_RECEIVED_ERRORS : []} />
      <fieldset aria-label={COPY.quickAmounts} className="flex min-w-0 flex-wrap gap-2">
        {quickAmounts(totalCents).map(({ label, cents }) => (
          <Button
            key={label}
            type="button"
            variant={cents === receivedCents ? "secondary" : "outline"}
            className="min-h-11"
            onClick={() => onChange(formatCentsAsDecimal(cents))}
          >
            {label}
          </Button>
        ))}
      </fieldset>
    </Field>
  )
}

import type { PaymentMethod } from "@workspace/contracts"
import { Field, FieldLabel } from "@workspace/ui/components/field"
import { ToggleGroup, ToggleGroupItem } from "@workspace/ui/components/toggle-group"
import { useId } from "react"
import { PAYMENT_METHOD_LABELS } from "@/features/shared"
import { CHECKOUT_COPY } from "../../constants/copy"

interface PaymentMethodFieldProps {
  options: readonly PaymentMethod[]
  value: PaymentMethod
  onChange: (method: PaymentMethod) => void
}

// A single option (DiDi Food) stays pressed: tapping it again cannot clear the method.
export function PaymentMethodField({ options, value, onChange }: PaymentMethodFieldProps) {
  const labelId = useId()

  return (
    <Field>
      <FieldLabel id={labelId}>{CHECKOUT_COPY.payment.label}</FieldLabel>
      <ToggleGroup
        aria-labelledby={labelId}
        variant="outline"
        spacing={0}
        className="w-full"
        value={[value]}
        onValueChange={(next) => {
          const chosen = options.find((option) => option === next[0])
          if (chosen !== undefined) {
            onChange(chosen)
          }
        }}
      >
        {options.map((option) => (
          <ToggleGroupItem key={option} value={option} className="min-h-11 flex-1">
            {PAYMENT_METHOD_LABELS[option]}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </Field>
  )
}

import { useStore } from "@tanstack/react-form"
import {
  CHANNEL,
  type Channel,
  LONG_TEXT_MAX_LENGTH,
  PAYMENT_METHOD,
  SHORT_TEXT_MAX_LENGTH,
} from "@workspace/contracts"
import { FieldGroup } from "@workspace/ui/components/field"
import { CHECKOUT_COPY } from "../../constants/copy"
import { cashChange, parseReceivedCents } from "../../helpers/cash-change"
import { paymentOptionsFor } from "../../helpers/checkout-payment"
import { CashReceivedField } from "./cash-received-field"
import { ChangeSummary } from "./change-summary"
import { CheckoutInputField, CheckoutTextareaField } from "./checkout-text-field"
import { PaymentMethodField } from "./payment-method-field"
import type { CheckoutFormApi } from "./use-checkout-form"

interface CheckoutPaymentColumnProps {
  form: CheckoutFormApi
  channel: Channel
  totalCents: number
}

const COPY = CHECKOUT_COPY.details

// Mostrador: how it was paid and, for cash, the change. DiDi Food: the method is fixed, there is
// no cash, and the optional Folio DiDi takes its place.
export function CheckoutPaymentColumn({ form, channel, totalCents }: CheckoutPaymentColumnProps) {
  const isCash = useStore(form.store, (state) => state.values.paymentMethod === PAYMENT_METHOD.cash)

  return (
    <FieldGroup>
      <form.Field name="paymentMethod">
        {(field) => (
          <PaymentMethodField
            options={paymentOptionsFor(channel)}
            value={field.state.value}
            onChange={field.handleChange}
          />
        )}
      </form.Field>
      {isCash ? (
        <form.Field name="received">
          {(field) => (
            <>
              <CashReceivedField
                value={field.state.value}
                totalCents={totalCents}
                onChange={field.handleChange}
              />
              <ChangeSummary
                change={cashChange(parseReceivedCents(field.state.value), totalCents)}
              />
            </>
          )}
        </form.Field>
      ) : null}
      {channel === CHANNEL.didiFood ? (
        <form.Field name="externalRef">
          {(field) => (
            <CheckoutInputField
              label={COPY.externalRef}
              placeholder={COPY.externalRefPlaceholder}
              maxLength={SHORT_TEXT_MAX_LENGTH}
              value={field.state.value}
              onChange={field.handleChange}
            />
          )}
        </form.Field>
      ) : null}
      <form.Field name="customerName">
        {(field) => (
          <CheckoutInputField
            label={COPY.customerName}
            placeholder={COPY.customerNamePlaceholder}
            maxLength={SHORT_TEXT_MAX_LENGTH}
            value={field.state.value}
            onChange={field.handleChange}
          />
        )}
      </form.Field>
      <form.Field name="note">
        {(field) => (
          <CheckoutTextareaField
            label={COPY.note}
            placeholder={COPY.notePlaceholder}
            maxLength={LONG_TEXT_MAX_LENGTH}
            value={field.state.value}
            onChange={field.handleChange}
          />
        )}
      </form.Field>
    </FieldGroup>
  )
}

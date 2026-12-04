import { LONG_TEXT_MAX_LENGTH, SHORT_TEXT_MAX_LENGTH } from "@workspace/contracts"
import { Button } from "@workspace/ui/components/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card"
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@workspace/ui/components/field"
import { Switch } from "@workspace/ui/components/switch"
import { SETTINGS_COPY } from "../../constants/copy"
import { ProfileInputField, ProfileTextareaField } from "./profile-text-field"
import type { BusinessProfileFormApi } from "./use-business-profile-form"

const COPY = SETTINGS_COPY.business
const PRINT_CUSTOMER_FIELD_ID = "print-customer-ticket"

interface BusinessProfileCardProps {
  form: BusinessProfileFormApi
  saving: boolean
}

// One card, one PUT: the business's texts and whether counter orders print a customer ticket.
export function BusinessProfileCard({ form, saving }: BusinessProfileCardProps) {
  return (
    <Card>
      <form
        className="flex flex-col gap-6"
        noValidate
        onSubmit={(event) => {
          event.preventDefault()
          form.handleSubmit()
        }}
      >
        <CardHeader>
          <CardTitle>{COPY.title}</CardTitle>
          <CardDescription>{COPY.description}</CardDescription>
        </CardHeader>
        <CardContent>
          <FieldGroup className="gap-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <form.Field name="name">
                {(field) => (
                  <ProfileInputField
                    label={COPY.name}
                    maxLength={SHORT_TEXT_MAX_LENGTH}
                    value={field.state.value}
                    errors={field.state.meta.errors}
                    onChange={field.handleChange}
                    onBlur={field.handleBlur}
                  />
                )}
              </form.Field>
              <form.Field name="tagline">
                {(field) => (
                  <ProfileInputField
                    label={COPY.tagline}
                    maxLength={SHORT_TEXT_MAX_LENGTH}
                    value={field.state.value}
                    errors={field.state.meta.errors}
                    onChange={field.handleChange}
                    onBlur={field.handleBlur}
                  />
                )}
              </form.Field>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <form.Field name="ticketHeader">
                {(field) => (
                  <ProfileTextareaField
                    label={COPY.header}
                    hint={COPY.headerHint}
                    maxLength={LONG_TEXT_MAX_LENGTH}
                    value={field.state.value}
                    errors={field.state.meta.errors}
                    onChange={field.handleChange}
                    onBlur={field.handleBlur}
                  />
                )}
              </form.Field>
              <form.Field name="ticketFooter">
                {(field) => (
                  <ProfileTextareaField
                    label={COPY.footer}
                    hint={COPY.footerHint}
                    maxLength={LONG_TEXT_MAX_LENGTH}
                    value={field.state.value}
                    errors={field.state.meta.errors}
                    onChange={field.handleChange}
                    onBlur={field.handleBlur}
                  />
                )}
              </form.Field>
            </div>
            <form.Field name="printCustomerTicket">
              {(field) => (
                <Field orientation="horizontal" className="min-h-11 rounded-2xl bg-muted px-4 py-3">
                  <FieldContent>
                    <FieldLabel htmlFor={PRINT_CUSTOMER_FIELD_ID}>{COPY.printCustomer}</FieldLabel>
                    <FieldDescription>{COPY.printCustomerHint}</FieldDescription>
                  </FieldContent>
                  <Switch
                    id={PRINT_CUSTOMER_FIELD_ID}
                    checked={field.state.value}
                    onCheckedChange={field.handleChange}
                  />
                </Field>
              )}
            </form.Field>
          </FieldGroup>
        </CardContent>
        <CardFooter className="justify-end border-t">
          <Button type="submit" className="min-h-11" disabled={saving}>
            {COPY.save}
          </Button>
        </CardFooter>
      </form>
    </Card>
  )
}

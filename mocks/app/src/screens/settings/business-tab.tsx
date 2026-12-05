import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { TicketPreview } from "@/components/v2/ticket-preview"
import { SETTINGS_COPY } from "@/copy/settings"
import { BUSINESS_PROFILE } from "@/lib/data-v2"

const COPY = SETTINGS_COPY

/** Shared by the Negocio y tickets and Impresora tabs. */
export function PreviewCard({ kind }: { kind: "customer" | "kitchen" }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{COPY.preview.title}</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <ToggleGroup
          variant="outline"
          spacing={0}
          value={[kind]}
          className="w-full"
        >
          <ToggleGroupItem value="customer" className="min-h-11 flex-1">
            {COPY.preview.customer}
          </ToggleGroupItem>
          <ToggleGroupItem value="kitchen" className="min-h-11 flex-1">
            {COPY.preview.kitchen}
          </ToggleGroupItem>
        </ToggleGroup>
        <div className="flex justify-center rounded-2xl bg-muted py-3">
          <TicketPreview kind={kind} />
        </div>
      </CardContent>
    </Card>
  )
}

export function BusinessTab() {
  return (
    <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_22rem]">
      <Card>
        <CardHeader>
          <CardTitle>{COPY.business.title}</CardTitle>
          <CardDescription>{COPY.business.description}</CardDescription>
        </CardHeader>
        <CardContent>
          <FieldGroup className="gap-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="business-name">
                  {COPY.business.name}
                </FieldLabel>
                <Input
                  id="business-name"
                  className="min-h-11"
                  defaultValue={BUSINESS_PROFILE.name}
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="business-tagline">
                  {COPY.business.tagline}
                </FieldLabel>
                <Input
                  id="business-tagline"
                  className="min-h-11"
                  defaultValue={BUSINESS_PROFILE.tagline}
                />
              </Field>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="ticket-header">
                  {COPY.tickets.header}
                </FieldLabel>
                <Textarea
                  id="ticket-header"
                  className="min-h-16"
                  defaultValue={BUSINESS_PROFILE.header}
                />
                <FieldDescription>{COPY.tickets.headerHint}</FieldDescription>
              </Field>
              <Field>
                <FieldLabel htmlFor="ticket-footer">
                  {COPY.tickets.footer}
                </FieldLabel>
                <Textarea
                  id="ticket-footer"
                  className="min-h-16"
                  defaultValue={BUSINESS_PROFILE.footer}
                />
                <FieldDescription>{COPY.tickets.footerHint}</FieldDescription>
              </Field>
            </div>
            <Field
              orientation="horizontal"
              className="min-h-11 rounded-2xl bg-muted px-4 py-3"
            >
              <FieldContent>
                <FieldLabel htmlFor="print-customer">
                  {COPY.tickets.printCustomer}
                </FieldLabel>
                <FieldDescription>
                  {COPY.tickets.printCustomerHint}
                </FieldDescription>
              </FieldContent>
              <Switch id="print-customer" defaultChecked />
            </Field>
          </FieldGroup>
        </CardContent>
        <CardFooter className="justify-end border-t">
          <Button className="min-h-11">{COPY.tickets.save}</Button>
        </CardFooter>
      </Card>
      <PreviewCard kind="customer" />
    </div>
  )
}

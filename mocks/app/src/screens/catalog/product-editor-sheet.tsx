import { HugeiconsIcon } from "@hugeicons/react"
import {
  Alert02Icon,
  Archive02Icon,
  InformationCircleIcon,
  PlusSignIcon,
} from "@hugeicons/core-free-icons"

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from "@/components/ui/input-group"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { SimpleSelect } from "@/components/v2/simple-select"
import { CATALOG_COPY } from "@/copy/catalog"
import { BANDERILLA_PRICES, RELLENOS, SABORES } from "@/lib/data"
import { BANDERILLA_COSTS, BANDERILLA_DIDI_DRAFT } from "@/lib/data-v2"

const COPY = CATALOG_COPY.editor
const CATEGORIES = [
  { value: "banderillas", label: "Banderillas" },
  { value: "papas", label: "Papas" },
  { value: "bebidas", label: "Bebidas" },
]

function Matrix({
  values,
  label,
}: {
  values: Record<string, number[]>
  label: string
}) {
  return (
    <div className="grid grid-cols-[7.5rem_repeat(5,minmax(0,1fr))] items-center gap-2 text-sm">
      <span className="text-xs text-muted-foreground">{COPY.matrixCorner}</span>
      {RELLENOS.map((relleno) => (
        <span
          key={relleno.id}
          className="truncate text-xs font-medium text-muted-foreground"
        >
          {relleno.label}
        </span>
      ))}
      {SABORES.map((sabor) => (
        <div key={sabor.id} className="contents">
          <span className="font-medium">{sabor.label}</span>
          {RELLENOS.map((relleno, index) => (
            <InputGroup key={relleno.id} className="min-h-11">
              <InputGroupAddon>
                <InputGroupText>$</InputGroupText>
              </InputGroupAddon>
              <InputGroupInput
                inputMode="decimal"
                aria-label={`${label} ${sabor.label} · ${relleno.label}`}
                defaultValue={(values[sabor.id]?.[index] ?? 0).toFixed(2)}
                className="min-h-11 tabular-nums"
              />
            </InputGroup>
          ))}
        </div>
      ))}
    </div>
  )
}

function OptionGroup({
  value,
  name,
  values,
}: {
  value: string
  name: string
  values: readonly { id: string; label: string }[]
}) {
  return (
    <AccordionItem value={value}>
      <AccordionTrigger className="min-h-11 items-center">
        <span className="flex min-w-0 flex-col gap-0.5">
          <span>
            {name} · {values.length}
          </span>
          <span className="truncate text-xs font-normal text-muted-foreground">
            {values.map((item) => item.label).join(", ")}
          </span>
        </span>
      </AccordionTrigger>
      <AccordionContent>
        <div className="flex flex-wrap gap-2">
          {values.map((item) => (
            <Badge key={item.id} variant="outline" className="h-8 px-3">
              {item.label}
            </Badge>
          ))}
          <Button variant="ghost" className="min-h-11">
            <HugeiconsIcon
              icon={PlusSignIcon}
              strokeWidth={2}
              data-icon="inline-start"
            />
            {COPY.addValue}
          </Button>
        </div>
      </AccordionContent>
    </AccordionItem>
  )
}

/** Product editor for a matrix product (Banderilla, 4 × 5 = 20 variants). Same sheet on PC and tablet. */
export function ProductEditorSheet({
  open,
  conflict,
}: {
  open: boolean
  conflict: boolean
  tablet: boolean
}) {
  return (
    <Sheet open={open}>
      <SheetContent
        className="w-full data-[side=right]:sm:max-w-3xl"
        initialFocus={false}
      >
        <SheetHeader className="pr-14">
          <SheetTitle className="font-heading text-xl">Banderilla</SheetTitle>
          <SheetDescription>
            {COPY.meta("Banderillas", 20, conflict ? 8 : 7)}
          </SheetDescription>
        </SheetHeader>

        <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-6 pb-2">
          {conflict ? (
            <Alert variant="destructive">
              <HugeiconsIcon icon={Alert02Icon} strokeWidth={2} />
              <AlertTitle>{COPY.conflictTitle}</AlertTitle>
              <AlertDescription>{COPY.conflictBody}</AlertDescription>
            </Alert>
          ) : null}

          <div className="grid items-end gap-4 sm:grid-cols-[minmax(0,1fr)_11rem_auto]">
            <Field>
              <FieldLabel htmlFor="product-name">{COPY.name}</FieldLabel>
              <Input
                id="product-name"
                className="min-h-11"
                defaultValue="Banderilla"
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="product-category">
                {COPY.category}
              </FieldLabel>
              <SimpleSelect
                id="product-category"
                value="banderillas"
                options={CATEGORIES}
                className="w-full"
              />
            </Field>
            <Field orientation="horizontal" className="min-h-11 w-auto">
              <Switch id="product-active" defaultChecked />
              <FieldLabel
                htmlFor="product-active"
                className="whitespace-nowrap"
              >
                {COPY.active}
              </FieldLabel>
            </Field>
          </div>

          <section className="flex flex-col gap-3">
            <h3 className="font-heading text-sm font-medium">{COPY.prices}</h3>
            <Tabs
              defaultValue={conflict ? "counter" : "didi"}
              className="gap-3"
            >
              <TabsList className="h-auto min-h-11 w-full">
                <TabsTrigger value="counter" className="min-h-11 flex-1">
                  {COPY.priceTabs.counter}
                </TabsTrigger>
                <TabsTrigger value="didi" className="min-h-11 flex-1">
                  {COPY.priceTabs.didi}
                </TabsTrigger>
                <TabsTrigger value="cost" className="min-h-11 flex-1">
                  {COPY.priceTabs.cost}
                </TabsTrigger>
              </TabsList>
              <TabsContent value="counter">
                <Matrix
                  values={BANDERILLA_PRICES}
                  label={COPY.priceTabs.counter}
                />
              </TabsContent>
              <TabsContent value="didi" className="flex flex-col gap-3">
                <Alert>
                  <HugeiconsIcon icon={InformationCircleIcon} strokeWidth={2} />
                  <AlertTitle>{COPY.didiPlaceholderTitle}</AlertTitle>
                  <AlertDescription>
                    {COPY.didiPlaceholderBody}
                  </AlertDescription>
                </Alert>
                <Matrix
                  values={BANDERILLA_DIDI_DRAFT}
                  label={COPY.priceTabs.didi}
                />
              </TabsContent>
              <TabsContent value="cost">
                <Matrix values={BANDERILLA_COSTS} label={COPY.priceTabs.cost} />
              </TabsContent>
            </Tabs>
          </section>

          <section className="flex flex-col gap-2">
            <h3 className="font-heading text-sm font-medium">{COPY.options}</h3>
            <Accordion className="rounded-2xl border">
              <OptionGroup value="sabor" name="Sabor" values={SABORES} />
              <OptionGroup value="relleno" name="Relleno" values={RELLENOS} />
            </Accordion>
            <p className="text-xs text-muted-foreground">{COPY.optionHint}</p>
          </section>
        </div>

        <SheetFooter className="flex-row items-center border-t">
          <Button variant="ghost" className="mr-auto min-h-11 text-destructive">
            <HugeiconsIcon
              icon={Archive02Icon}
              strokeWidth={2}
              data-icon="inline-start"
            />
            {COPY.archive}
          </Button>
          <Button variant="outline" className="min-h-11">
            {COPY.cancel}
          </Button>
          <Button className="min-h-11">{COPY.save}</Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}

import { HugeiconsIcon } from "@hugeicons/react"
import { Alert02Icon, Calendar03Icon } from "@hugeicons/core-free-icons"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer"
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from "@/components/ui/input-group"
import { SimpleSelect } from "@/components/v2/simple-select"
import { EXPENSE_CATEGORY_LABEL, EXPENSES_COPY } from "@/copy/expenses"
import { DESTRUCTIVE_OUTLINE } from "@/components/v2/destructive"

const COPY = EXPENSES_COPY.form

type Mode = "new" | "conflict"

const VALUES = {
  new: {
    amount: "350.00",
    category: "supplies",
    description: "Aceite y harina",
    supplier: "",
    date: COPY.today,
  },
  conflict: {
    amount: "670.00",
    category: "supplies",
    description: "Harina, aceite y Flamin' Hot",
    supplier: "Abarrotes Doña Lupe",
    date: "Miércoles 18 de noviembre",
  },
} as const

function Fields({ mode }: { mode: Mode }) {
  const values = VALUES[mode]
  return (
    <FieldGroup className="gap-4">
      {mode === "conflict" ? (
        <Alert variant="destructive">
          <HugeiconsIcon icon={Alert02Icon} strokeWidth={2} />
          <AlertTitle>{COPY.conflictTitle}</AlertTitle>
          <AlertDescription>{COPY.conflictBody}</AlertDescription>
        </Alert>
      ) : null}
      <div className="grid gap-4 sm:grid-cols-2">
        <Field>
          <FieldLabel htmlFor="expense-amount">{COPY.amount}</FieldLabel>
          <InputGroup className="min-h-11">
            <InputGroupAddon>
              <InputGroupText>$</InputGroupText>
            </InputGroupAddon>
            <InputGroupInput
              id="expense-amount"
              inputMode="decimal"
              defaultValue={values.amount}
              className="min-h-11 tabular-nums"
            />
          </InputGroup>
          <FieldDescription>{COPY.amountHint}</FieldDescription>
        </Field>
        <Field>
          <FieldLabel htmlFor="expense-date">{COPY.date}</FieldLabel>
          <Button
            id="expense-date"
            variant="outline"
            className="min-h-11 justify-start"
          >
            <HugeiconsIcon
              icon={Calendar03Icon}
              strokeWidth={2}
              data-icon="inline-start"
            />
            {values.date}
          </Button>
        </Field>
      </div>
      <Field>
        <FieldLabel htmlFor="expense-category">{COPY.category}</FieldLabel>
        <SimpleSelect
          id="expense-category"
          value={values.category}
          className="w-full"
          options={Object.entries(EXPENSE_CATEGORY_LABEL).map(
            ([value, label]) => ({ value, label })
          )}
        />
        <FieldDescription>{COPY.categoryHint}</FieldDescription>
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field>
          <FieldLabel htmlFor="expense-description">
            {COPY.description}
          </FieldLabel>
          <Input
            id="expense-description"
            className="min-h-11"
            placeholder={COPY.descriptionPlaceholder}
            defaultValue={values.description}
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="expense-supplier">{COPY.supplier}</FieldLabel>
          <Input
            id="expense-supplier"
            className="min-h-11"
            placeholder={COPY.supplierPlaceholder}
            defaultValue={values.supplier}
          />
        </Field>
      </div>
    </FieldGroup>
  )
}

function Actions({ mode }: { mode: Mode }) {
  return (
    <>
      {mode === "conflict" ? (
        <Button
          variant="outline"
          className={`min-h-11 sm:mr-auto ${DESTRUCTIVE_OUTLINE}`}
        >
          {COPY.delete}
        </Button>
      ) : null}
      <Button variant="outline" className="min-h-11">
        {COPY.cancel}
      </Button>
      <Button className="min-h-11">
        {mode === "new" ? COPY.save : COPY.saveChanges}
      </Button>
    </>
  )
}

/** "Registrar gasto" / "Editar gasto": dialog on PC, drawer on tablet (same rule as the variant picker). */
export function ExpenseForm({
  mode,
  open,
  tablet,
}: {
  mode: Mode
  open: boolean
  tablet: boolean
}) {
  const title = mode === "new" ? COPY.newTitle : COPY.editTitle
  const description =
    mode === "new" ? COPY.newDescription : COPY.editDescription

  if (tablet) {
    return (
      <Drawer open={open} showSwipeHandle>
        <DrawerContent initialFocus={false}>
          <div className="mx-auto w-full max-w-2xl">
            <DrawerHeader>
              <DrawerTitle>{title}</DrawerTitle>
              <DrawerDescription>{description}</DrawerDescription>
            </DrawerHeader>
            <div className="px-4">
              <Fields mode={mode} />
            </div>
            <DrawerFooter className="mt-2 flex-row justify-end">
              <Actions mode={mode} />
            </DrawerFooter>
          </div>
        </DrawerContent>
      </Drawer>
    )
  }

  return (
    <Dialog open={open}>
      <DialogContent className="sm:max-w-xl" initialFocus={false}>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <Fields mode={mode} />
        <DialogFooter>
          <Actions mode={mode} />
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

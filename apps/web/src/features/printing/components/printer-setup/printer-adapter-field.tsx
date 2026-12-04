import { Field, FieldDescription, FieldLabel } from "@workspace/ui/components/field"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select"
import { useId } from "react"
import { z } from "zod"
import { PRINTER_SETUP_COPY } from "../../constants/setup-copy"
import { PRINTER_ADAPTER, type PrinterAdapter } from "../../types/printer-config"

const COPY = PRINTER_SETUP_COPY
const adapterSchema = z.enum(PRINTER_ADAPTER)
const ADAPTER_ITEMS = Object.values(PRINTER_ADAPTER).map((value) => ({
  value,
  label: COPY.adapters[value],
}))

interface PrinterAdapterFieldProps {
  adapter: PrinterAdapter
  detectedAdapter: PrinterAdapter
  onAdapterChange: (adapter: PrinterAdapter) => void
}

// «Cómo imprime»: the platform default, overridable per device (stored in Dexie).
export function PrinterAdapterField({
  adapter,
  detectedAdapter,
  onAdapterChange,
}: PrinterAdapterFieldProps) {
  const id = useId()
  return (
    <Field>
      <FieldLabel htmlFor={id}>{COPY.adapter}</FieldLabel>
      <Select
        items={ADAPTER_ITEMS}
        value={adapter}
        onValueChange={(value) => {
          const picked = adapterSchema.safeParse(value)
          if (picked.success) {
            onAdapterChange(picked.data)
          }
        }}
      >
        <SelectTrigger id={id} className="min-h-11 w-full sm:max-w-md">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            {ADAPTER_ITEMS.map((item) => (
              <SelectItem key={item.value} value={item.value} className="min-h-11">
                {item.label}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
      <FieldDescription>{COPY.detected[detectedAdapter]}</FieldDescription>
    </Field>
  )
}

import type { CatalogEditorCategory } from "@workspace/contracts"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select"

interface CategorySelectProps {
  id: string
  categories: readonly Pick<CatalogEditorCategory, "id" | "name">[]
  value: string
  onValueChange: (categoryId: string) => void
}

export function CategorySelect({ id, categories, value, onValueChange }: CategorySelectProps) {
  const items = categories.map((category) => ({ value: category.id, label: category.name }))
  return (
    <Select
      items={items}
      value={value}
      onValueChange={(next) => {
        if (typeof next === "string") {
          onValueChange(next)
        }
      }}
    >
      <SelectTrigger id={id} className="min-h-11 w-full">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          {items.map((item) => (
            <SelectItem key={item.value} value={item.value}>
              {item.label}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  )
}

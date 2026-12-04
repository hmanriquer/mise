import { Kbd } from "@workspace/ui/components/kbd"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@workspace/ui/components/tabs"
import type { ReactNode } from "react"
import { SELL_COPY } from "../constants/copy"
import type { CategoryTab } from "../types/category-tab"

interface CategoryTabsProps {
  tabs: readonly CategoryTab[]
  value: string
  onValueChange: (value: string) => void
  // The number hint on each tab, shown on PC only.
  renderShortcut?: (key: string) => ReactNode
  renderPanel: (tab: CategoryTab) => ReactNode
}

// Visual hint only: the tab keeps its plain name for screen readers.
export function ShortcutKbd({ shortcutKey }: { shortcutKey: string }) {
  return <Kbd aria-hidden="true">{shortcutKey}</Kbd>
}

export function CategoryTabs({
  tabs,
  value,
  onValueChange,
  renderShortcut,
  renderPanel,
}: CategoryTabsProps) {
  return (
    <Tabs
      value={value}
      onValueChange={(next) => onValueChange(String(next))}
      className="flex min-h-0 flex-1 flex-col gap-4"
    >
      <TabsList aria-label={SELL_COPY.categories.label} className="min-h-11 w-full">
        {tabs.map((tab) => (
          <TabsTrigger key={tab.value} value={tab.value} className="min-h-10">
            {tab.label}
            {renderShortcut?.(tab.shortcutKey)}
          </TabsTrigger>
        ))}
      </TabsList>
      {tabs.map((tab) => (
        <TabsContent key={tab.value} value={tab.value} className="min-h-0 overflow-auto">
          {renderPanel(tab)}
        </TabsContent>
      ))}
    </Tabs>
  )
}

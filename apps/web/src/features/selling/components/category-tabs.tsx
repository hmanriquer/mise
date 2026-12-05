import { Tabs, TabsContent, TabsList, TabsTrigger } from "@workspace/ui/components/tabs"
import type { ReactNode } from "react"
import { SELL_COPY } from "../constants/copy"
import type { CategoryTab } from "../types/category-tab"

interface CategoryTabsProps {
  tabs: readonly CategoryTab[]
  value: string
  onValueChange: (value: string) => void
  // On PC each tab's number key picks it; no badge shows it, only aria-keyshortcuts.
  announceShortcuts: boolean
  renderPanel: (tab: CategoryTab) => ReactNode
}

export function CategoryTabs({
  tabs,
  value,
  onValueChange,
  announceShortcuts,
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
          <TabsTrigger
            key={tab.value}
            value={tab.value}
            className="min-h-10"
            aria-keyshortcuts={announceShortcuts ? tab.shortcutKey : undefined}
          >
            {tab.label}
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

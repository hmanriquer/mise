import { type ComponentType, createContext, lazy, useContext } from "react"
import type { SalesChartProps } from "../types/sales-chart"

// Recharts is heavy: it loads only when the chart first renders, and tests inject a fake, so
// nothing else that imports this feature pulls it in.
const RechartsSalesChart = lazy(async () => {
  const module = await import("../components/sales-expenses-chart")
  return { default: module.SalesExpensesChart }
})

const SalesChartContext = createContext<ComponentType<SalesChartProps>>(RechartsSalesChart)

export const SalesChartProvider = SalesChartContext

export function useSalesChart(): ComponentType<SalesChartProps> {
  return useContext(SalesChartContext)
}

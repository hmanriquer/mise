import { formatMxn } from "@workspace/contracts"
import {
  type ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from "@workspace/ui/components/chart"
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts"
import { DASHBOARD_COPY } from "../constants/copy"
import { formatWholeMxn } from "../helpers/format-figures"
import { formatDayTick } from "../helpers/format-period-label"
import type { SalesChartProps } from "../types/sales-chart"

const CHART_CONFIG = {
  salesCents: { label: DASHBOARD_COPY.chart.sales, color: "var(--chart-2)" },
  expensesCents: { label: DASHBOARD_COPY.chart.expenses, color: "var(--chart-4)" },
} satisfies ChartConfig

const BAR_RADIUS = 6
const Y_AXIS_WIDTH = 64
const TICK_MARGIN = 8

type ChartSeriesKey = keyof typeof CHART_CONFIG

function MoneyTooltipRow({ value, name }: { value: unknown; name: unknown }) {
  const label = CHART_CONFIG[name as ChartSeriesKey]?.label ?? String(name)
  return (
    <div className="flex w-full items-center justify-between gap-3">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium tabular-nums">{formatMxn(Number(value))}</span>
    </div>
  )
}

// The only Recharts import in the app; see SalesChartProvider.
export function SalesExpensesChart({ series }: SalesChartProps) {
  return (
    <ChartContainer config={CHART_CONFIG} className="aspect-auto h-44 w-full">
      <BarChart data={series} accessibilityLayer>
        <CartesianGrid vertical={false} />
        <XAxis
          dataKey="date"
          tickFormatter={formatDayTick}
          tickLine={false}
          axisLine={false}
          tickMargin={TICK_MARGIN}
        />
        <YAxis
          tickLine={false}
          axisLine={false}
          width={Y_AXIS_WIDTH}
          tickFormatter={formatWholeMxn}
        />
        <ChartTooltip
          content={
            <ChartTooltipContent
              labelFormatter={(_label, payload) => formatDayTick(payload[0]?.payload.date)}
              formatter={(value, name) => <MoneyTooltipRow value={value} name={name} />}
            />
          }
        />
        <ChartLegend content={<ChartLegendContent />} />
        <Bar dataKey="salesCents" fill="var(--color-salesCents)" radius={BAR_RADIUS} />
        <Bar dataKey="expensesCents" fill="var(--color-expensesCents)" radius={BAR_RADIUS} />
      </BarChart>
    </ChartContainer>
  )
}

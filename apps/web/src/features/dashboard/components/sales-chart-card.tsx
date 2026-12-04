import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { Suspense } from "react"
import { DASHBOARD_COPY } from "../constants/copy"
import { useSalesChart } from "../providers/sales-chart-provider"
import type { DailySeries } from "../types/sales-chart"

interface SalesChartCardProps {
  series: DailySeries
  description: string
}

export function SalesChartCard({ series, description }: SalesChartCardProps) {
  const SalesChart = useSalesChart()
  return (
    <Card>
      <CardHeader>
        <CardTitle>{DASHBOARD_COPY.chart.title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <Suspense fallback={<Skeleton className="h-44 w-full" />}>
          <SalesChart series={series} />
        </Suspense>
      </CardContent>
    </Card>
  )
}

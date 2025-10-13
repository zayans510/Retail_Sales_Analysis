"use client"

import useSWR from "swr"
import { KPICard } from "./kpi-card"
import { TimeSeriesChart, type SeriesPoint } from "./time-series-chart"
import { TopProductsTable, type TopProduct } from "./top-products-table"
import { Skeleton } from "@/components/ui/skeleton"

const fetcher = (url: string) => fetch(url).then((r) => r.json())

function formatCurrency(n: number) {
  return new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" }).format(n)
}

export default function Dashboard() {
  const { data: summary, isLoading: summaryLoading } = useSWR<{
    totalSales: number
    orders: number
    avgOrderValue: number
  }>("/api/sales/summary", fetcher)

  const { data: series, isLoading: seriesLoading } = useSWR<SeriesPoint[]>(
    "/api/sales/timeseries?granularity=month",
    fetcher,
  )

  const { data: topProducts, isLoading: topLoading } = useSWR<TopProduct[]>("/api/sales/top-products?limit=10", fetcher)

  return (
    <main className="mx-auto max-w-6xl p-6">
      <header className="mb-6">
        <h1 className="text-2xl font-semibold text-balance">Retail Sales Insights</h1>
        <p className="text-sm text-muted-foreground mt-1 text-pretty">
          Live analytics loaded directly from your CSV via secure server routes.
        </p>
      </header>

      <section aria-label="Key performance indicators" className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        {summaryLoading ? (
          <>
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-24 w-full" />
          </>
        ) : (
          <>
            <KPICard title="Total Sales" value={formatCurrency(summary?.totalSales ?? 0)} />
            <KPICard title="Orders" value={String(summary?.orders ?? 0)} />
            <KPICard title="Avg Order Value" value={formatCurrency(summary?.avgOrderValue ?? 0)} />
          </>
        )}
      </section>

      <section aria-label="Sales over time" className="mb-6">
        {seriesLoading ? (
          <Skeleton className="h-[320px] w-full" />
        ) : (
          <TimeSeriesChart data={series ?? []} title="Sales by Month" />
        )}
      </section>

      <section aria-label="Top products">
        {topLoading ? <Skeleton className="h-[320px] w-full" /> : <TopProductsTable items={topProducts ?? []} />}
      </section>
    </main>
  )
}

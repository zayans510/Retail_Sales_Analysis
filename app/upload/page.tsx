"use client"

import { useCallback, useMemo, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { KPICard } from "@/components/kpi-card"
import { TimeSeriesChart } from "@/components/time-series-chart"
import { TopProductsTable } from "@/components/top-products-table"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  aggregateSummary,
  aggregateTimeSeries,
  aggregateTopProducts,
  parseSalesCsv,
  type SalesRow,
} from "@/lib/sales-data"

export default function UploadPage() {
  const [rows, setRows] = useState<SalesRow[] | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [err, setErr] = useState<string | null>(null)
  const [csvUrl, setCsvUrl] = useState("")

  const onFile = useCallback(async (file: File) => {
    setIsLoading(true)
    setErr(null)
    try {
      const text = await file.text()
      const parsed = parseSalesCsv(text)
      setRows(parsed)
    } catch (e: any) {
      setErr(e?.message || "Failed to parse CSV")
    } finally {
      setIsLoading(false)
    }
  }, [])

  const onFetchUrl = useCallback(async () => {
    if (!csvUrl) return
    setIsLoading(true)
    setErr(null)
    try {
      const res = await fetch(csvUrl, { cache: "no-store" })
      if (!res.ok) throw new Error(`Failed to fetch CSV: ${res.status}`)
      const text = await res.text()
      const parsed = parseSalesCsv(text)
      setRows(parsed)
    } catch (e: any) {
      setErr(e?.message || "Failed to fetch/parse CSV")
    } finally {
      setIsLoading(false)
    }
  }, [csvUrl])

  const summary = useMemo(() => (rows ? aggregateSummary(rows) : null), [rows])
  const series = useMemo(() => (rows ? aggregateTimeSeries(rows, "month") : []), [rows])
  const top = useMemo(() => (rows ? aggregateTopProducts(rows, 10) : []), [rows])

  return (
    <main className="mx-auto max-w-6xl p-6">
      <header className="mb-6">
        <h1 className="text-2xl font-semibold text-balance">Upload your CSV</h1>
        <p className="text-sm text-muted-foreground mt-1 text-pretty">
          Parse your sales data CSV locally in the browser and explore insights instantly. No upload to a server
          required.
        </p>
      </header>

      <section className="grid grid-cols-1 gap-4 md:grid-cols-2 mb-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm text-muted-foreground">Upload a file</CardTitle>
          </CardHeader>
          <CardContent className="flex items-center gap-3">
            <Input
              type="file"
              accept=".csv,text/csv"
              onChange={(e) => {
                const file = e.target.files?.[0]
                if (file) onFile(file)
              }}
            />
            {isLoading ? <span className="text-sm text-muted-foreground">Parsing…</span> : null}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm text-muted-foreground">Or load from URL</CardTitle>
          </CardHeader>
          <CardContent className="flex items-center gap-3">
            <Input
              placeholder="https://example.com/data.csv"
              value={csvUrl}
              onChange={(e) => setCsvUrl(e.target.value)}
            />
            <Button onClick={onFetchUrl} disabled={!csvUrl || isLoading}>
              Load
            </Button>
          </CardContent>
        </Card>
      </section>

      {err ? <div className="text-sm text-destructive mb-4">{err}</div> : null}

      {!rows ? (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            Select a CSV file or enter a URL to get started.
          </CardContent>
        </Card>
      ) : (
        <>
          <section aria-label="Key performance indicators" className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <KPICard
              title="Total Sales"
              value={new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" }).format(
                summary?.totalSales ?? 0,
              )}
            />
            <KPICard title="Orders" value={String(summary?.orders ?? 0)} />
            <KPICard
              title="Avg Order Value"
              value={new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" }).format(
                summary?.avgOrderValue ?? 0,
              )}
            />
          </section>

          <section aria-label="Sales over time" className="mb-6">
            <TimeSeriesChart data={series} title="Sales by Month" />
          </section>

          <section aria-label="Top products" className="mb-6">
            <TopProductsTable items={top} />
          </section>

          <section aria-label="Preview table">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm text-muted-foreground">Data preview (first 25 rows)</CardTitle>
              </CardHeader>
              <CardContent className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-xs">ORDERNUMBER</TableHead>
                      <TableHead className="text-xs">ORDERDATE</TableHead>
                      <TableHead className="text-xs">CUSTOMERNAME</TableHead>
                      <TableHead className="text-xs">PRODUCTCODE</TableHead>
                      <TableHead className="text-xs text-right">QUANTITY</TableHead>
                      <TableHead className="text-xs text-right">PRICEEACH</TableHead>
                      <TableHead className="text-xs text-right">SALES</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {(rows ?? []).slice(0, 25).map((r) => (
                      <TableRow key={`${r.ORDERNUMBER}-${r.ORDERLINENUMBER}`}>
                        <TableCell className="whitespace-nowrap">{r.ORDERNUMBER}</TableCell>
                        <TableCell className="whitespace-nowrap">
                          {r.ORDERDATE ? r.ORDERDATE.toISOString().slice(0, 10) : ""}
                        </TableCell>
                        <TableCell className="whitespace-nowrap">{r.CUSTOMERNAME}</TableCell>
                        <TableCell className="whitespace-nowrap">{r.PRODUCTCODE}</TableCell>
                        <TableCell className="text-right">{r.QUANTITYORDERED}</TableCell>
                        <TableCell className="text-right">
                          {new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" }).format(r.PRICEEACH)}
                        </TableCell>
                        <TableCell className="text-right">
                          {new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" }).format(r.SALES)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </section>
        </>
      )}
    </main>
  )
}

import { aggregateTimeSeries, getCleanedSales, parseDateFromParam } from "@/lib/sales-data"

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const start = parseDateFromParam(searchParams.get("start"))
  const end = parseDateFromParam(searchParams.get("end"))
  const gran = (searchParams.get("granularity") as "day" | "month" | "quarter" | "year") || "month"
  const rows = await getCleanedSales()
  const series = aggregateTimeSeries(rows, gran, { start, end })
  return Response.json(series)
}

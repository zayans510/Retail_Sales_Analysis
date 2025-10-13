import { aggregateSummary, getCleanedSales, parseDateFromParam } from "@/lib/sales-data"

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const start = parseDateFromParam(searchParams.get("start"))
  const end = parseDateFromParam(searchParams.get("end"))
  const rows = await getCleanedSales()
  const data = aggregateSummary(rows, { start, end })
  return Response.json(data)
}

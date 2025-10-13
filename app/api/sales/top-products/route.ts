import { aggregateTopProducts, getCleanedSales, parseDateFromParam } from "@/lib/sales-data"

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const start = parseDateFromParam(searchParams.get("start"))
  const end = parseDateFromParam(searchParams.get("end"))
  const limit = Number(searchParams.get("limit") ?? 10)
  const rows = await getCleanedSales()
  const items = aggregateTopProducts(rows, Number.isFinite(limit) ? limit : 10, { start, end })
  return Response.json(items)
}

import { csvParse } from "d3-dsv"

export type SalesRow = {
  ORDERNUMBER: number
  QUANTITYORDERED: number
  PRICEEACH: number
  ORDERLINENUMBER: number
  SALES: number
  ORDERDATE: Date | null
  STATUS: string
  QTR_ID: number
  MONTH_ID: number
  YEAR_ID: number
  PRODUCTLINE: string
  MSRP: number
  PRODUCTCODE: string
  CUSTOMERNAME: string
  PHONE: string
  ADDRESSLINE1: string
  ADDRESSLINE2?: string | null
  CITY: string
  STATE?: string | null
  POSTALCODE?: string | null
  COUNTRY: string
  TERRITORY?: string | null
  CONTACTLASTNAME: string
  CONTACTFIRSTNAME: string
  DEALSIZE: string
}

const CSV_URL =
  "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/sales_data_sample-pIf7VhJsTzhjM0gTi3K9CwOErtfh69.csv"

type Cache = {
  rows: SalesRow[]
  fetchedAt: number
}
let cache: Cache | null = null
const TTL_MS = 10 * 60 * 1000 // 10 minutes

function parseOrderDate(raw: string | undefined | null): Date | null {
  if (!raw) return null
  // Expected examples: "5/6/2005 0:00" or "05/06/2005"
  const main = String(raw).trim()
  const [datePart] = main.split(" ")
  const spl = datePart.split(/[/-]/)
  if (spl.length < 3) return null
  const m = Number(spl[0])
  const d = Number(spl[1])
  const y = Number(spl[2])
  if (!m || !d || !y) return null
  const dt = new Date(y, m - 1, d)
  return isNaN(dt.getTime()) ? null : dt
}

function toNumber(v: any): number {
  if (v === null || v === undefined || v === "") return Number.NaN
  const n = Number(String(v).replace(/,/g, "").trim())
  return Number.isFinite(n) ? n : Number.NaN
}

function cleanString(v: any): string {
  return String(v ?? "").trim()
}

export async function getCleanedSales(): Promise<SalesRow[]> {
  const now = Date.now()
  if (cache && now - cache.fetchedAt < TTL_MS) {
    return cache.rows
  }

  const res = await fetch(CSV_URL, { cache: "no-store" })
  if (!res.ok) {
    throw new Error(`Failed to fetch CSV: ${res.status} ${res.statusText}`)
  }
  const text = await res.text()
  const rows = parseSalesCsv(text)
  cache = { rows, fetchedAt: now }
  return rows
}

export function parseSalesCsv(text: string): SalesRow[] {
  const parsed = csvParse(text)
  const rows: SalesRow[] = []
  for (const r of parsed) {
    const ORDERNUMBER = toNumber(r["ORDERNUMBER"])
    const QUANTITYORDERED = toNumber(r["QUANTITYORDERED"])
    const PRICEEACH = toNumber(r["PRICEEACH"])
    const ORDERLINENUMBER = toNumber(r["ORDERLINENUMBER"])
    let SALES = toNumber(r["SALES"])
    if (!Number.isFinite(SALES)) {
      SALES = (Number.isFinite(QUANTITYORDERED) ? QUANTITYORDERED : 0) * (Number.isFinite(PRICEEACH) ? PRICEEACH : 0)
    }
    const ORDERDATE = parseOrderDate(r["ORDERDATE"])
    const STATUS = cleanString(r["STATUS"])
    const QTR_ID = toNumber(r["QTR_ID"])
    const MONTH_ID = toNumber(r["MONTH_ID"])
    const YEAR_ID = toNumber(r["YEAR_ID"])
    const PRODUCTLINE = cleanString(r["PRODUCTLINE"])
    const MSRP = toNumber(r["MSRP"])
    const PRODUCTCODE = cleanString(r["PRODUCTCODE"]).toUpperCase()
    const CUSTOMERNAME = cleanString(r["CUSTOMERNAME"])
    const PHONE = cleanString(r["PHONE"])
    const ADDRESSLINE1 = cleanString(r["ADDRESSLINE1"])
    const ADDRESSLINE2 = r["ADDRESSLINE2"] ? cleanString(r["ADDRESSLINE2"]) : null
    const CITY = cleanString(r["CITY"])
    const STATE = r["STATE"] ? cleanString(r["STATE"]) : null
    const POSTALCODE = r["POSTALCODE"] ? cleanString(r["POSTALCODE"]) : null
    const COUNTRY = cleanString(r["COUNTRY"])
    const TERRITORY = r["TERRITORY"] ? cleanString(r["TERRITORY"]) : null
    const CONTACTLASTNAME = cleanString(r["CONTACTLASTNAME"])
    const CONTACTFIRSTNAME = cleanString(r["CONTACTFIRSTNAME"])
    const DEALSIZE = cleanString(r["DEALSIZE"])

    if (!Number.isFinite(ORDERNUMBER) || !Number.isFinite(ORDERLINENUMBER)) continue

    rows.push({
      ORDERNUMBER,
      QUANTITYORDERED: Number.isFinite(QUANTITYORDERED) ? QUANTITYORDERED : 0,
      PRICEEACH: Number.isFinite(PRICEEACH) ? PRICEEACH : 0,
      ORDERLINENUMBER,
      SALES: Number.isFinite(SALES) ? SALES : 0,
      ORDERDATE,
      STATUS,
      QTR_ID: Number.isFinite(QTR_ID) ? QTR_ID : ORDERDATE ? Math.floor(ORDERDATE.getMonth() / 3) + 1 : Number.NaN,
      MONTH_ID: Number.isFinite(MONTH_ID) ? MONTH_ID : ORDERDATE ? ORDERDATE.getMonth() + 1 : Number.NaN,
      YEAR_ID: Number.isFinite(YEAR_ID) ? YEAR_ID : ORDERDATE ? ORDERDATE.getFullYear() : Number.NaN,
      PRODUCTLINE,
      MSRP: Number.isFinite(MSRP) ? MSRP : 0,
      PRODUCTCODE,
      CUSTOMERNAME,
      PHONE,
      ADDRESSLINE1,
      ADDRESSLINE2,
      CITY,
      STATE,
      POSTALCODE,
      COUNTRY,
      TERRITORY,
      CONTACTLASTNAME,
      CONTACTFIRSTNAME,
      DEALSIZE,
    })
  }
  return rows
}

export type DateRange = { start?: Date | null; end?: Date | null }

function inRange(dt: Date | null, range?: DateRange): boolean {
  if (!range) return true
  if (!dt) return false
  const { start, end } = range
  if (start && dt < start) return false
  if (end && dt > end) return false
  return true
}

export function aggregateSummary(rows: SalesRow[], range?: DateRange) {
  let totalSales = 0
  const orders = new Set<number>()
  for (const r of rows) {
    if (!inRange(r.ORDERDATE, range)) continue
    totalSales += r.SALES || 0
    orders.add(r.ORDERNUMBER)
  }
  const orderCount = orders.size
  const avgOrderValue = orderCount > 0 ? totalSales / orderCount : 0
  return {
    totalSales,
    orders: orderCount,
    avgOrderValue,
  }
}

export function aggregateTimeSeries(
  rows: SalesRow[],
  granularity: "day" | "month" | "quarter" | "year" = "month",
  range?: DateRange,
) {
  const map = new Map<string, number>()
  for (const r of rows) {
    if (!r.ORDERDATE) continue
    if (!inRange(r.ORDERDATE, range)) continue
    const d = r.ORDERDATE
    let key: string
    if (granularity === "day") {
      key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`
    } else if (granularity === "quarter") {
      const q = Math.floor(d.getMonth() / 3) + 1
      key = `${d.getFullYear()}-Q${q}`
    } else if (granularity === "year") {
      key = `${d.getFullYear()}`
    } else {
      key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`
    }
    map.set(key, (map.get(key) ?? 0) + (r.SALES || 0))
  }
  // Sort keys chronologically
  const sorted = Array.from(map.entries()).sort((a, b) => {
    // handle Q formats by normalizing
    const [ka, kb] = [a[0], b[0]]
    if (ka.includes("Q") || kb.includes("Q")) return ka.localeCompare(kb)
    return ka.localeCompare(kb)
  })
  return sorted.map(([period, sales]) => ({ period, sales }))
}

export function aggregateTopProducts(rows: SalesRow[], limit = 10, range?: DateRange) {
  const map = new Map<string, { productCode: string; productLine: string; revenue: number; quantity: number }>()
  for (const r of rows) {
    if (!inRange(r.ORDERDATE, range)) continue
    const key = r.PRODUCTCODE
    const prev = map.get(key) ?? { productCode: r.PRODUCTCODE, productLine: r.PRODUCTLINE, revenue: 0, quantity: 0 }
    prev.revenue += r.SALES || 0
    prev.quantity += r.QUANTITYORDERED || 0
    map.set(key, prev)
  }
  return Array.from(map.values())
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, limit)
}

export function parseDateFromParam(value?: string | null): Date | null {
  if (!value) return null
  const d = new Date(value)
  return isNaN(d.getTime()) ? null : d
}

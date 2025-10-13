"use client"

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

export type TopProduct = {
  productCode: string
  productLine: string
  revenue: number
  quantity: number
}

function formatCurrency(n: number) {
  return new Intl.NumberFormat(undefined, { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n)
}

export function TopProductsTable({ items }: { items: TopProduct[] }) {
  return (
    <div className="bg-card text-card-foreground rounded-lg p-4 border border-border">
      <h2 className="text-sm font-medium text-muted-foreground mb-3 text-pretty">Top Products by Revenue</h2>
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="text-xs">Code</TableHead>
              <TableHead className="text-xs">Line</TableHead>
              <TableHead className="text-xs text-right">Revenue</TableHead>
              <TableHead className="text-xs text-right">Qty</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((p) => (
              <TableRow key={p.productCode}>
                <TableCell className="whitespace-nowrap">{p.productCode}</TableCell>
                <TableCell className="whitespace-nowrap">{p.productLine}</TableCell>
                <TableCell className="text-right">{formatCurrency(p.revenue)}</TableCell>
                <TableCell className="text-right">{p.quantity}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}

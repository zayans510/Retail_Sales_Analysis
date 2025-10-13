"use client"

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"

export type SeriesPoint = { period: string; sales: number }

export function TimeSeriesChart({ data, title }: { data: SeriesPoint[]; title?: string }) {
  return (
    <div className="bg-card text-card-foreground rounded-lg p-4 border border-border">
      {title ? <h2 className="text-sm font-medium text-muted-foreground mb-3 text-pretty">{title}</h2> : null}
      <div style={{ width: "100%", height: 300 }}>
        <ResponsiveContainer>
          <LineChart data={data}>
            <CartesianGrid stroke="var(--color-border)" strokeDasharray="4 4" />
            <XAxis
              dataKey="period"
              tick={{ fontSize: 12, fill: "var(--color-muted-foreground)" }}
              axisLine={{ stroke: "var(--color-border)" }}
              tickLine={{ stroke: "var(--color-border)" }}
            />
            <YAxis
              tick={{ fontSize: 12, fill: "var(--color-muted-foreground)" }}
              axisLine={{ stroke: "var(--color-border)" }}
              tickLine={{ stroke: "var(--color-border)" }}
              domain={["auto", "auto"]}
            />
            <Tooltip
              contentStyle={{
                background: "var(--color-popover)",
                color: "var(--color-popover-foreground)",
                border: "1px solid var(--color-border)",
                borderRadius: "var(--radius, 0.5rem)",
              }}
            />
            <Line
              type="monotone"
              dataKey="sales"
              stroke="var(--color-primary)"
              strokeWidth={3} // thicker line for visibility
              dot={{ r: 2, stroke: "var(--color-primary)", fill: "var(--color-primary)" }} // visible dots
              activeDot={{ r: 4, stroke: "var(--color-primary)", strokeWidth: 2 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}

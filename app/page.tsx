import Link from "next/link"
import { Button } from "@/components/ui/button"
import Image from "next/image"

export default function HomePage() {
  return (
    <main className="mx-auto max-w-6xl p-6">
      <header className="flex flex-col items-start gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-balance text-3xl md:text-4xl font-semibold">Sales Analytics Studio</h1>
          <p className="text-pretty text-sm text-muted-foreground mt-2 max-w-2xl">
            Upload your CSV and get instant insights. Built with Next.js App Router, typed CSV parsing, and interactive
            Recharts visualizations. Our pipeline cleans dates, normalizes numbers, aggregates KPIs, and renders
            responsive charts.
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <Button asChild>
              <Link href="/upload">Upload CSV</Link>
            </Button>
            <Button variant="secondary" asChild>
              <Link href="/dashboard">View Demo Dashboard</Link>
            </Button>
          </div>
        </div>
        <div className="w-full md:w-64">
          <Image
            src="/analytics-preview-chart.jpg"
            alt="Analytics preview"
            className="rounded-lg border border-border"
            width={256}
            height={160}
            priority
          />
        </div>
      </header>

      <section className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-4">
        <FeatureCard
          title="Clean ETL"
          desc="Robust CSV parsing with typed validation, date normalization, and numeric sanitization."
        />
        <FeatureCard
          title="Fast Aggregations"
          desc="Compute KPIs, monthly series, and top products instantly in-browser or via API routes."
        />
        <FeatureCard
          title="Responsive Charts"
          desc="Accessible, token-themed Recharts with high-contrast colors for light and dark modes."
        />
      </section>

      <section className="mt-10">
        <h2 className="text-lg font-medium text-pretty">Algorithms & Techniques</h2>
        <ul className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-3 text-sm text-muted-foreground">
          <li className="bg-card text-card-foreground rounded-md p-3 border border-border">
            Time-bucket aggregation (day, month, quarter, year) with stable sorting.
          </li>
          <li className="bg-card text-card-foreground rounded-md p-3 border border-border">
            Order-level KPI computation (AOV, totals) with range filtering.
          </li>
          <li className="bg-card text-card-foreground rounded-md p-3 border border-border">
            Top-N product ranking by revenue with quantity rollups.
          </li>
          <li className="bg-card text-card-foreground rounded-md p-3 border border-border">
            Tokenized theme ensuring contrast in all modes and devices.
          </li>
        </ul>
      </section>
    </main>
  )
}

function FeatureCard({ title, desc }: { title: string; desc: string }) {
  return (
    <div className="bg-card text-card-foreground rounded-lg p-4 border border-border">
      <h3 className="font-medium">{title}</h3>
      <p className="text-sm text-muted-foreground mt-1 text-pretty">{desc}</p>
    </div>
  )
}

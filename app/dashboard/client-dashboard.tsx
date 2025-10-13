"use client"

import dynamic from "next/dynamic"

// Load the Dashboard component on the client only (e.g., for Recharts usage)
const Dashboard = dynamic(() => import("../../components/dashboard"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[240px] md:h-[360px] flex items-center justify-center text-(--muted-foreground)">
      Loading dashboard…
    </div>
  ),
})

export default function ClientDashboard() {
  return <Dashboard />
}

import type { Metadata } from "next"
import { DashboardHome } from "@/components/dashboard/home"

export const metadata: Metadata = {
  title: "Tổng quan · Teaching Assistant",
}

export default function DashboardPage() {
  return <DashboardHome />
}

import type { Metadata } from "next"
import { Notifications } from "@/components/dashboard/notifications"

export const metadata: Metadata = {
  title: "Thông báo · Teaching Assistant",
}

export default function NotificationsPage() {
  return <Notifications />
}

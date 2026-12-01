import type { Metadata } from "next"
import { ClassList } from "@/components/dashboard/class-list"

export const metadata: Metadata = {
  title: "Lớp học · Teaching Assistant",
}

export default function ClassesPage() {
  return <ClassList />
}

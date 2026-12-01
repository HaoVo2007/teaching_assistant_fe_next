import type { Metadata } from "next"
import { ClassDetail } from "@/components/dashboard/class-detail"

export const metadata: Metadata = {
  title: "Lớp học · Teaching Assistant",
}

export default async function ClassPage({
  params,
}: {
  params: Promise<{ classId: string }>
}) {
  const { classId } = await params
  return <ClassDetail classId={classId} />
}

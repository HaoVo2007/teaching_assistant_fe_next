import type { Metadata } from "next"
import { HomeworkDetail } from "@/components/dashboard/homework-detail"

export const metadata: Metadata = {
  title: "Chi tiết bài tập · Teaching Assistant",
}

export default async function HomeworkPage({
  params,
}: {
  params: Promise<{ homeworkId: string }>
}) {
  const { homeworkId } = await params
  return <HomeworkDetail homeworkId={homeworkId} />
}

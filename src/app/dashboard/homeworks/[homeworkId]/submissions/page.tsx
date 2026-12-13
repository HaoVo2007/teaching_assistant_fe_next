import type { Metadata } from "next"
import { HomeworkSubmissions } from "@/components/dashboard/homework-submissions"

export const metadata: Metadata = {
  title: "Bài nộp · Teaching Assistant",
}

export default async function HomeworkSubmissionsPage({
  params,
}: {
  params: Promise<{ homeworkId: string }>
}) {
  const { homeworkId } = await params
  return <HomeworkSubmissions homeworkId={homeworkId} />
}

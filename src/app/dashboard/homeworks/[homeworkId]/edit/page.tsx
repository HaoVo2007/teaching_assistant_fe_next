import type { Metadata } from "next"
import { HomeworkEditor } from "@/components/dashboard/homework-editor"

export const metadata: Metadata = {
  title: "Sửa bài tập · Teaching Assistant",
}

export default async function EditHomeworkPage({
  params,
}: {
  params: Promise<{ homeworkId: string }>
}) {
  const { homeworkId } = await params
  return <HomeworkEditor homeworkId={homeworkId} />
}

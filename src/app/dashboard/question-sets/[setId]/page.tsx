import type { Metadata } from "next"
import { QuestionSetEditor } from "@/components/dashboard/question-set-editor"

export const metadata: Metadata = {
  title: "Chi tiết bộ câu hỏi · Teaching Assistant",
}

export default async function QuestionSetPage({
  params,
}: {
  params: Promise<{ setId: string }>
}) {
  const { setId } = await params
  return <QuestionSetEditor setId={setId} />
}

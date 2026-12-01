import type { Metadata } from "next"
import { QuestionDetailView } from "@/components/dashboard/question-detail"

export const metadata: Metadata = {
  title: "Chi tiết câu hỏi · Teaching Assistant",
}

export default async function QuestionDetailPage({
  params,
}: {
  params: Promise<{ questionId: string }>
}) {
  const { questionId } = await params
  return <QuestionDetailView questionId={questionId}/>
}

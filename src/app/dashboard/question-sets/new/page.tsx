import type { Metadata } from "next"
import { QuestionSetEditor } from "@/components/dashboard/question-set-editor"

export const metadata: Metadata = {
  title: "Tạo bộ câu hỏi · Teaching Assistant",
}

export default function NewQuestionSetPage() {
  return <QuestionSetEditor setId={null} />
}

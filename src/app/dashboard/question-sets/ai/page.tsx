import type { Metadata } from "next"
import { QuestionSetAi } from "@/components/dashboard/question-set-ai"

export const metadata: Metadata = {
  title: "Tạo bộ câu hỏi bằng AI · Teaching Assistant",
}

export default function NewQuestionSetAiPage() {
  return <QuestionSetAi />
}

import type { Metadata } from "next"
import { QuestionBank } from "@/components/dashboard/question-bank"

export const metadata: Metadata = {
  title: "Kho câu hỏi · Teaching Assistant",
}

export default function QuestionsPage() {
  return <QuestionBank />
}

import type { Metadata } from "next"
import { QuestionSetList } from "@/components/dashboard/question-set-list"

export const metadata: Metadata = {
  title: "Bộ câu hỏi · Teaching Assistant",
}

export default function QuestionSetsPage() {
  return <QuestionSetList />
}

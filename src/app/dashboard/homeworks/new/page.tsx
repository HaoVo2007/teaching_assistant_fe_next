import type { Metadata } from "next"
import { HomeworkEditor } from "@/components/dashboard/homework-editor"

export const metadata: Metadata = {
  title: "Tạo bài tập · Teaching Assistant",
}

export default function NewHomeworkPage() {
  return <HomeworkEditor />
}

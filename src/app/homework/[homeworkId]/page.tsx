import type { Metadata } from "next"
import { TakeHomework } from "@/components/homework/take"

export const metadata: Metadata = {
  title: "Làm bài · Teaching Assistant",
}

export default async function PublicHomeworkPage({
  params,
}: {
  params: Promise<{ homeworkId: string }>
}) {
  const { homeworkId } = await params
  return <TakeHomework homeworkId={homeworkId} />
}

import type { Metadata } from "next"
import { HomeworkList } from "@/components/dashboard/homework-list"

export const metadata: Metadata = {
  title: "Bài tập · Teaching Assistant",
}

export default async function HomeworksPage({
  searchParams,
}: {
  searchParams: Promise<{ scope?: string }>
}) {
  const params = await searchParams
  return <HomeworkList initialScope={params.scope === "public" ? "public" : "class"} />
}

import type { Metadata } from "next"
import HeadMotionQuiz from "@/components/games/head-motion/game"

export const metadata: Metadata = { title: "Đố vui chuyển động đầu · Teaching Assistant" }

export default function HeadMotionQuizPage() {
  return <HeadMotionQuiz />
}

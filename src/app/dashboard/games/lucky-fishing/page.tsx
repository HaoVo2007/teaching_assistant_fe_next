import type { Metadata } from "next"
import { LuckyFishing } from "@/components/games/lucky-fishing/lucky-fishing"

export const metadata: Metadata = { title: "Câu cá may mắn · Teaching Assistant" }

export default function LuckyFishingPage() {
  return <LuckyFishing />
}

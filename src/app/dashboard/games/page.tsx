import type { Metadata } from "next"
import { GamesCatalog } from "@/components/games/catalog"

export const metadata: Metadata = { title: "Trò chơi · Teaching Assistant" }

export default async function GamesPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const { tab } = await searchParams
  return <GamesCatalog initialTab={tab === "focus" ? "focus" : tab === "knowledge" ? "knowledge" : "random"} />
}

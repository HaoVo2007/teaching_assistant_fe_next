import type { Metadata } from "next"
import { GamesCatalog } from "@/components/games/catalog"

export const metadata: Metadata = { title: "Trò chơi · Teaching Assistant" }

export default function GamesPage() {
  return <GamesCatalog />
}

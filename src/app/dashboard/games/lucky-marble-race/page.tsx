import type { Metadata } from "next"
import RaceGame from "@/components/games/race-game"

export const metadata: Metadata = { title: "Đường đua bi may mắn · Teaching Assistant" }

export default function MarbleRacePage() {
  return <RaceGame />
}

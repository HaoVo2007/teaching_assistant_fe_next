import type { Metadata } from "next"
import RaceGame from "@/components/games/race-game"

export const metadata: Metadata = { title: "Đua bi mê cung · Teaching Assistant" }

export default function MarbleRacePage() {
  return <RaceGame />
}

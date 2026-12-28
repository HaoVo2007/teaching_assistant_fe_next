import type { Metadata } from "next"
import RaceGame from "@/components/games/race-game"

export const metadata: Metadata = { title: "Đua vịt vượt ghềnh · Teaching Assistant" }

export default function DuckRacePage() {
  return <RaceGame kind="duck" />
}

import type { Metadata } from "next"
import TerritoryWar from "@/components/games/territory-war/game"

export const metadata: Metadata = { title: "Chiếm lãnh thổ · Teaching Assistant" }

export default function TerritoryWarPage() {
  return <TerritoryWar />
}

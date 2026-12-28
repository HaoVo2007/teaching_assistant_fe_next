import type { Metadata } from "next"
import FocusIslandGame from "@/components/games/focus-island/game"
export const metadata: Metadata={title: "Hòn đảo xanh · Teaching Assistant"}
export default function FocusIslandPage(){return <FocusIslandGame/>}

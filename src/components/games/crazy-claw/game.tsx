"use client"

import { Gift } from "lucide-react"
import { CanvasSelectionGame, type SelectionGame } from "../canvas-selection-game"
import { nameLines } from "../student-tags"
import { drawMachine } from "./art"
import { attempt, revealAt, type Attempt } from "./round"

const claw: SelectionGame<Attempt> = {
  game: "claw",
  icon: Gift,
  title: "claw",
  start: "clawStart",
  next: "clawNext",
  attempt,
  timeline: () => ({
    revealAt,
    cues: [[4.8, "click"], [5.4, "bounce"], [9.15, "click"], [9.65, "lift"], [12.95, "bounce"]],
  }),
  painter(context, roster, names) {
    const tags = names.map(nameLines)
    return (plan, time) => drawMachine(context, roster, names, plan, time, tags)
  },
}

export default function CrazyClaw() {
  return <CanvasSelectionGame game={claw}/>
}

import { useGameAudio } from "../use-game-audio"
import { useEffect, useRef, useState } from "react"
import { planAttempt, randomIndex } from "../round-plan"
import { struggleSeconds, liftSeconds } from "./fishing-motion"
import { useReducedMotion } from "motion/react"
import type { ClassStudent } from "@/lib/api/class"

export type FishingStudent = Pick<ClassStudent, "id" | "name" | "code">
export type FishingPhase = "ready" | "casting" | "waiting" | "approach" | "escaped" | "bite" | "struggle" | "reeling" | "caught" | "finished"


export function eligibleStudents(students: ClassStudent[]) {
  const byId = new Map<string, FishingStudent>()
  for (const { id, name, code, status } of students) {
    if (status === "active" && name.trim()) byId.set(id, { id, name, code })
  }
  return [...byId.values()]
}

export function useFishingRound(students: FishingStudent[], target: number, fishCount: number) {
  const [phase, setPhase] = useState<FishingPhase>("ready")
  const [remaining, setRemaining] = useState(students)
  const [picked, setPicked] = useState<FishingStudent[]>([])
  const [fish, setFish] = useState(0)
  const timers = useRef<number[]>([])
  const busy = useRef(false)
  const reduceMotion = useReducedMotion()
  const sound = useGameAudio("fishing")
  const complete = picked.length >= target || remaining.length === 0

  useEffect(() => () => timers.current.forEach((timer) => window.clearTimeout(timer)), [])

  const [targetId, setTargetId] = useState<string | null>(null)
  const escapes = useRef(0)
  const pending = useRef<ReturnType<typeof planAttempt<FishingStudent>> | null>(null)

  function cancelTimers() {
    timers.current.forEach(window.clearTimeout)
    timers.current = []
  }

  function settle() {
    const plan = pending.current
    if (!plan) return
    cancelTimers()
    pending.current = null
    busy.current = false
    sound.stop()
    if (plan.outcome === "RETRY") {
      escapes.current++
      setPhase("escaped")
      sound.play("splash")
      return
    }
    escapes.current = 0
    setPicked(previous => [...previous, plan.student])
    setRemaining(previous => previous.filter(s => s.id !== plan.student.id))
    setPhase("caught")
    sound.play("catch")
  }

  function cast() {
    if (busy.current || complete || phase === "finished") return
    const plan = planAttempt(remaining, escapes.current)
    busy.current = true
    pending.current = plan
    const { student } = plan
    setTargetId(student.id)
    setFish(students.findIndex(s => s.id === student.id) % fishCount)
    setPhase("casting")
    sound.unlock()
    sound.play("cast")
    let elapsed = 0
    function after(ms: number, action: () => void) {
      elapsed += ms
      timers.current.push(window.setTimeout(action, elapsed))
    }
    after(850, () => { setPhase("waiting"); sound.play("lake") })
    after(3000 + randomIndex(3001), () => {setPhase("approach");sound.play("approach")})
    after(reduceMotion ? 250 : 1550, () => { setPhase("bite"); sound.play("bite") })
    after(950, () => { setPhase("struggle"); sound.play("splash") })
    after(550, () => sound.play("reel"))
    after(420, () => sound.play("splash"))
    after(struggleSeconds * 1000 - 970, () => {
      if (plan.outcome === "RETRY") settle()
      else { setPhase("reeling"); sound.play("reel") }
    })
    if (plan.outcome === "SUCCESS") after(liftSeconds * 1000 + 720, settle)
  }

  function finish() {
    sound.stop()
    cancelTimers()
    pending.current = null
    busy.current = false
    setPhase("finished")
  }

  function replay() {
    finish()
    escapes.current = 0
    setTargetId(null)
    setPicked([])
    setRemaining(students)
    setPhase("ready")
  }

  return { phase, remaining, picked, fish, complete, cast, replay, targetId, skip: settle, finish,
    muted: !sound.enabled, toggleSound: sound.toggle }
}

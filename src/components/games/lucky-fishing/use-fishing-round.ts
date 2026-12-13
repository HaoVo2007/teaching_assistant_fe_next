import { useEffect, useRef, useState } from "react"
import { struggleSeconds, liftSeconds } from "./fishing-motion"
import { useReducedMotion } from "motion/react"
import type { ClassStudent } from "@/lib/api/class"

export type FishingStudent = Pick<ClassStudent, "id" | "name" | "code">
export type FishingPhase = "ready" | "casting" | "escaped" | "bite" | "struggle" | "reeling" | "caught" | "finished"
type Cue = "cast" | "bite" | "splash" | "catch"

export function eligibleStudents(students: ClassStudent[]) {
  const byId = new Map<string, FishingStudent>()
  for (const { id, name, code, status } of students) {
    if (status === "active" && name.trim()) byId.set(id, { id, name, code })
  }
  return [...byId.values()]
}

export function randomIndex(length: number) {
  const range = 2 ** 32
  const limit = range - (range % length)
  const sample = new Uint32Array(1)
  do {
    crypto.getRandomValues(sample)
  } while (sample[0] >= limit)
  return sample[0] % length
}

const tones: Record<Cue, { notes: number[]; duration: number; wave: OscillatorType }> = {
  cast: { notes: [570, 420], duration: 0.12, wave: "sine" },
  bite: { notes: [380, 670], duration: 0.11, wave: "triangle" },
  splash: { notes: [660, 440, 290], duration: 0.11, wave: "triangle" },
  catch: { notes: [523, 659, 784, 1047], duration: 0.21, wave: "sine" },
}

function useFishingSound() {
  const [enabled, setEnabled] = useState(false)
  const audio = useRef<AudioContext | null>(null)
  const on = useRef(false)

  useEffect(() => () => {
    if (audio.current) void audio.current.close().catch(() => undefined)
    audio.current = null
  }, [])

  function play(cue: Cue) {
    const context = audio.current
    if (!on.current || !context || context.state !== "running") return
    const { notes, duration, wave } = tones[cue]
    for (const [index, note] of notes.entries()) {
      const start = context.currentTime + index * duration * 0.58
      const oscillator = context.createOscillator()
      const gain = context.createGain()
      oscillator.type = wave
      oscillator.frequency.setValueAtTime(note, start)
      if (cue === "splash") oscillator.frequency.exponentialRampToValueAtTime(note * 0.58, start + duration)
      gain.gain.setValueAtTime(0.001, start)
      gain.gain.exponentialRampToValueAtTime(0.12, start + 0.018)
      gain.gain.exponentialRampToValueAtTime(0.001, start + duration)
      oscillator.connect(gain).connect(context.destination)
      oscillator.start(start)
      oscillator.stop(start + duration)
    }
  }

  function toggle() {
    if (!window.AudioContext) return
    on.current = !on.current
    setEnabled(on.current)
    if (on.current) {
      audio.current ??= new AudioContext()
      void audio.current.resume().catch(() => undefined)
    } else if (audio.current) {
      void audio.current.suspend().catch(() => undefined)
    }
  }

  return { enabled, toggle, play }
}

export function useFishingRound(students: FishingStudent[], target: number, fishCount: number) {
  const [phase, setPhase] = useState<FishingPhase>("ready")
  const [remaining, setRemaining] = useState(students)
  const [picked, setPicked] = useState<FishingStudent[]>([])
  const [fish, setFish] = useState(0)
  const timers = useRef<number[]>([])
  const busy = useRef(false)
  const reduceMotion = useReducedMotion()
  const sound = useFishingSound()
  const complete = picked.length >= target || remaining.length === 0

  useEffect(() => () => timers.current.forEach((timer) => window.clearTimeout(timer)), [])

  const [targetId, setTargetId] = useState<string | null>(null)
  const escapes = useRef(0)
  const awaitingContact = useRef<string | null>(null)

  function seek(previousId?: string) {
    const pool = remaining.length > 1 ? remaining.filter((student) => student.id !== previousId) : remaining
    const student = pool[randomIndex(pool.length)]
    setTargetId(student.id)
    setFish(students.findIndex((item) => item.id === student.id) % fishCount)
    awaitingContact.current = student.id
    setPhase("casting")
  }

  function cast() {
    if (busy.current || complete || phase === "finished") return
    busy.current = true
    escapes.current = 0
    sound.play("cast")
    seek()
  }

  function contact(id: string) {
    if (awaitingContact.current !== id) return
    awaitingContact.current = null
    const student = remaining.find((item) => item.id === id)
    if (!student) return
    setPhase("bite")
    sound.play("bite")
    const after = (ms: number, action: () => void) => window.setTimeout(action, reduceMotion ? ms / 5 : ms)
    timers.current = [after(480, () => setPhase("struggle")), after(480 + struggleSeconds * 1000, () => {
      if (escapes.current < 2 && randomIndex(4) === 0) {
        escapes.current++
        setPhase("escaped")
        timers.current = [after(900, () => seek(id))]
        return
      }
      setPhase("reeling")
      sound.play("splash")
      timers.current = [after(liftSeconds * 1000 + 120, () => {
        setPicked((previous) => [...previous, student])
        setRemaining((previous) => previous.filter((item) => item.id !== id))
        setTargetId(null)
        setPhase("caught")
        sound.play("catch")
        busy.current = false
        timers.current = []
      })]
    })]
  }

  function replay() {
    setPicked([])
    setRemaining(students)
    setPhase("ready")
  }

  return {
    phase, remaining, picked, fish, complete, cast, replay, targetId, contact,
    finish: () => setPhase("finished"),
    muted: !sound.enabled, toggleSound: sound.toggle,
  }
}

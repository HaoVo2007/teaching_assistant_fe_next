"use client"

import { useEffect, useEffectEvent, useRef } from "react"
import type { FishingStudent } from "../lucky-fishing/use-fishing-round"
import { marbleColor } from "../marble-race/draw"
import { drawTags, placeTag, tagFont, type NameTag } from "../marble-race/name-labels"
import track from "../marble-race/race.module.css"
import { duckArt, lilyPads, riverArt, spray } from "./art"
import { dt, finish, flock, swim, swirlDuration } from "./river"

export function DuckPreview() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const p = ref.current?.getContext("2d")
    if (!p) return
    p.save()
    p.translate(-250, 0)
    riverArt(p, 250, 1, 1, "")
    for (const [i, x, y, size] of [[0, 605, 225, 3.7], [1, 480, 345, 2.8], [2, 830, 344, 2.9]]) {
      duckArt(p, x, y, 1, i, marbleColor(i), size)
    }
    p.restore()
  }, [])
  return <canvas ref={ref} width={840} height={580} className="block h-full w-full object-cover" aria-hidden="true" />
}

export function DuckBoard({ students, running, target, plan, skipped, cue, onArrival, finish: finishText, label }: {
  plan: ReturnType<typeof import("../round-plan").planRace>; skipped: boolean; cue: (sound: import("../use-game-audio").Cue) => void
  students: FishingStudent[]; running: boolean; target: number
  onArrival: (indexes: number[]) => void; finish: string; label: string
}) {
  const ref = useRef<HTMLCanvasElement>(null)
  const skip = useEffectEvent(() => skipped)
  const play = useEffectEvent(cue)
  const swimmers = useRef<ReturnType<typeof flock> | null>(null)
  const localizedFinish = useEffectEvent(() => finishText)
  useEffect(() => {
    const canvas = ref.current
    const p = canvas?.getContext("2d")
    if (!canvas || !p) return
    swimmers.current ??= flock(students.length)
    const ducks = swimmers.current
    let clock = 0, last = 0, carry = 0, selected = 0, frame = 0, left = 0, scale = 1
    let celebration = 0
    let width = 840
    const finished: {id: number; time: number}[] = []
    const paint = () => {
      p.setTransform(scale, 0, 0, scale, 0, 0)
      p.save()
      p.translate(-left, clock > 10 && clock < 13 ? Math.sin(clock * 18) * 1.5 : 0)
      riverArt(p, left, clock, Math.min(1, Math.max(0, (clock - 3) / .35)), localizedFinish(), width)
      const visible = ducks.filter(d => !d.done && d.x >= left - 15 && d.x <= left + width + 15)
      const visualClock = clock + celebration
      for (const d of visible) {
        const age = visualClock - d.impactAt
        const recoil = Math.max(0, 1 - age / .48)
        const rotation = d.swirl
          ? (1 - d.swirl / swirlDuration) * Math.PI * 4
          : Math.sin(age * 17) * recoil * .65 + Math.atan2(d.vy, 145) * .35
        const struggle = d.swirl ? Math.sin(visualClock * 32) * 4 : recoil * 9
        const hop = Math.sin(Math.PI * Math.max(0, Math.min(1, (clock - 3) / .6))) * 21 + Math.max(0, 1 - (visualClock - d.releaseAt) / .32) * 12
        const waveHeight = (d.x > 1520 && d.x < 2360) ? 6 + 5*Math.sin(visualClock*6+d.phase) : 0
        duckArt(p, d.x, d.y-waveHeight, visualClock, d.phase, marbleColor(d.id), 1, rotation, struggle + hop, d.stroke + (d.swirl ? visualClock * 21 : 0))
        spray(p, d.x, d.y, age)
        spray(p, d.x, d.y, visualClock - d.releaseAt)
      }
      lilyPads(p,left,left+width,true)
      for (const result of finished) {
        const d = ducks[result.id]
        const age = visualClock - result.time
        if (age >= 1.55) continue
        const x = finish + 30 + age * 24
        duckArt(p, x, d.y, visualClock, d.phase, marbleColor(d.id), 1.3, Math.sin(age * 13) * .22, Math.abs(Math.sin(age * 8)) * 19)
        spray(p, x, d.y - 10, age, true)
      }
      p.restore()
      const tags: NameTag[] = []
      for (const d of visible) {
        const text = students[d.id].name
        p.font = tagFont
        const anchorX = d.x - left, anchorY = d.y
        const rect = placeTag(anchorX, anchorY, 20, p.measureText(text).width, tags, { width, height: 580 })
        if (rect) tags.push({ ...rect, text, color: marbleColor(d.id) })
      }
      drawTags(p, tags)
      if (running && clock < 3) {
        p.beginPath(); p.arc(width / 2, 280, 49, 0, Math.PI * 2)
        p.fillStyle = "#18495deb"; p.fill()
        p.font = "900 64px system-ui"; p.textAlign = "center"; p.textBaseline = "middle"
        p.fillStyle = "#ffed99"; p.fillText(String(3 - Math.floor(clock)), width / 2, 283)
      }
    }
    const resize = () => {
      if (!canvas.clientWidth || !canvas.clientHeight) return
      width = canvas.clientWidth * 580 / canvas.clientHeight
      scale = Math.max(1, Math.min(3, canvas.clientHeight * (window.devicePixelRatio || 1) / 580))
      canvas.width = Math.round(width * scale)
      canvas.height = Math.round(580 * scale)
      paint()
    }
    let lastImpactSound = -1
    let beat = -1
    const tick = (now: number) => {
      if (skip()) return
      const currentBeat = Math.floor(clock)
      if (currentBeat !== beat) {
        beat = currentBeat
        if (beat < 4 || beat >= 14) play(beat === 3 ? "catch" : "bite")
        else play(beat % 3 ? "lake" : "quack")
      }
      const delta = last ? Math.min(.08, (now - last) / 1000) : 0
      last = now
      carry += delta
      const arrived: number[] = []
      if (selected === target) celebration += delta
      while (carry >= dt && selected < target) {
        carry -= dt
        clock += dt
        if (clock < 3.35) continue
        const next = swim(ducks, clock, plan.arrivals).slice(0, target - selected)
        if (clock-lastImpactSound > .5 && ducks.some(d=>d.impactAt===clock && d.x>=left && d.x<=left+width)) {
          lastImpactSound=clock
          play("splash")
        }
        for (const id of next) finished.push({ id, time: clock })
        selected += next.length
        arrived.push(...next)
      }
      const front = selected === target ? finish : ducks.reduce((x, d) => d.done ? x : Math.max(x, d.x), 0)
      left += (Math.max(0, Math.min(finish + 210 - width, front - width * .64)) - left) * (1 - Math.exp(-delta * 5))
      while (finished.length && clock + celebration - finished[0].time >= 1.55) finished.shift()
      paint()
      if (arrived.length) { play("catch"); onArrival(arrived) }
      if (selected < target || celebration < 1.6) frame = requestAnimationFrame(tick)
    }
    const observer = new ResizeObserver(resize)
    observer.observe(canvas)
    resize()
    if (running) frame = requestAnimationFrame(tick)
    return () => { cancelAnimationFrame(frame); observer.disconnect() }
  }, [students, running, target, plan, onArrival])
  return <div className={track.viewport}><canvas ref={ref} width={840} height={580} role="img" aria-label={label} className="block h-auto w-full rounded-xl" /></div>
}

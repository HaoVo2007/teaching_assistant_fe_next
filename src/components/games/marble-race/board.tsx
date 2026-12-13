"use client"

import { useEffect, useEffectEvent, useRef } from "react"
import track from "./race.module.css"
import { drawTags, placeTag, tagFont, type NameTag } from "./name-labels"
import { follow, RaceEffects, viewHeight } from "./spectator"
import { drawBoard, drawMarble, marbleColor } from "./draw"
import { advance, courseHeight, createField, step, springs, width } from "./physics"
import type { FishingStudent } from "../lucky-fishing/use-fishing-round"

export function RacePreview() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const p = ref.current?.getContext("2d")
    if (!p) return
    drawBoard(p, 1.4, springs.map(() => -10), true, "")
    const positions = [[165, 185], [402, 213], [490, 360], [620, 260], [130, 393], [683, 400]]
    createField(positions.length).forEach((b, i) => {
      const [x, y] = positions[i]
      drawMarble(p, { ...b, x, y, radius: 22 })
    })
  }, [])
  return <canvas ref={ref} width={width} height={580} aria-hidden="true" className="block h-full w-full object-cover"/>
}

export function RaceBoard({ students, running, target, onArrival, finish, label }: {
  students: FishingStudent[]; running: boolean; target: number
  onArrival: (indexes: number[]) => void; finish: string; label: string
}) {
  const ref = useRef<HTMLCanvasElement>(null)
  const field = useRef<ReturnType<typeof createField> | null>(null)
  const finishText = useEffectEvent(() => finish)
  useEffect(() => {
    const canvas = ref.current
    const p = canvas?.getContext("2d")
    if (!p || !canvas) return
    field.current ??= createField(students.length)
    const balls = field.current
    const springHits = springs.map(() => -10)
    let cameraY = 0
    const effects = new RaceEffects()
    let time = 0, last = 0, debt = 0, frame = 0, total = 0
    let celebration = 0
    let lastWinner = -1, finishFocusUntil = 0
    let pixelScale = 1
    let height = viewHeight
    const paint = () => {
      p.setTransform(1, 0, 0, 1, 0, 0)
      p.clearRect(0, 0, canvas.width, canvas.height)
      const bottom = cameraY + height
      p.setTransform(pixelScale, 0, 0, pixelScale, 0, 0)
      p.translate(0, -cameraY)
      drawBoard(p, time, springHits, running, finishText(), cameraY, bottom)
      effects.draw(p)
      const visible = balls.filter(b => !b.finished && b.y >= cameraY && b.y <= bottom)
      for (const b of visible) drawMarble(p, b)

      // Place labels inside the visible frame independently of camera position.
      p.save()
      p.setTransform(pixelScale, 0, 0, pixelScale, 0, 0)
      const tags: NameTag[] = []
      const occupied = visible.map(b => ({ x: b.x - b.radius,
        y: b.y - b.radius - cameraY, w: 2 * b.radius, h: 2 * b.radius }))
      for (const b of visible) {
        const anchorX = b.x, anchorY = b.y - cameraY
        const radius = b.radius
        const text = students[b.index].name
        p.font = tagFont
        const rect = placeTag(anchorX, anchorY, radius, p.measureText(text).width, occupied, { width, height })
        if (rect) {
          occupied.push(rect)
          tags.push({ ...rect, text, color: marbleColor(b.index) })
        }
      }
      drawTags(p, tags)
      p.restore()
    }
    const resize = () => {
      if (!canvas.clientWidth || !canvas.clientHeight) return
      height = canvas.clientHeight * width / canvas.clientWidth
      cameraY = Math.min(cameraY, Math.max(0, courseHeight - height))
      const pixels = canvas.clientWidth * (window.devicePixelRatio || 1)
      pixelScale = Math.min(3, Math.max(1, pixels / width))
      canvas.width = Math.round(width * pixelScale)
      canvas.height = Math.round(height * pixelScale)
      paint()
    }
    const tick = (now: number) => {
      const dt = last ? Math.min(.064, (now - last) / 1000) : 0
      debt += dt
      last = now
      const arrived: number[] = []
      while (debt >= step && total < target) {
        debt -= step
        time += step
        if (time < .39) continue
        const next = advance(balls, time, springHits).slice(0, target - total)
        for (const b of balls) if (b.impact) effects.burst(b, time)
        for (const i of next) {
          effects.burst(balls[i], time, true)
          lastWinner = i
          finishFocusUntil = time + .42
        }
        arrived.push(...next)
        total += next.length
      }
      const done = total >= target
      const leader = balls.reduce<(typeof balls)[number] | undefined>((front, ball) => !ball.finished && (!front || ball.y > front.y) ? ball : front, undefined)
      const showFinish = done || time < finishFocusUntil
      const focus = showFinish ? balls[lastWinner] : leader
      if (time >= .39 && focus) cameraY = follow(cameraY, focus, dt, showFinish, height)
      effects.update(dt)
      paint()
      if (arrived.length) onArrival(arrived)
      if (done) celebration += dt
      if (!done || celebration < 1.65) frame = requestAnimationFrame(tick)
    }
    const observer = new ResizeObserver(resize)
    observer.observe(canvas)
    resize()
    if (running) frame = requestAnimationFrame(tick)
    return () => { cancelAnimationFrame(frame); observer.disconnect() }
  }, [students, running, target, onArrival])
  return <div className={`${track.viewport} ${track.marbleViewport}`}><canvas ref={ref} width={width} height={viewHeight} aria-label={label} role="img" className="block h-auto w-full rounded-xl"/></div>
}

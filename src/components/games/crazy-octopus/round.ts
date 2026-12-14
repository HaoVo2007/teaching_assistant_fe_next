import { ease, mix, randomIndex } from "../round-plan"

export type Point = { x: number; y: number }
type Miss = {
  diver: number; arm: number; point: Point; style: "spin" | "kick"
  lunge: number; grip: number; escape: number; leaveAt: number; end: number
}

export const beats = { arrival: 5, scatter: 7, pursuit: 9.45, firstLunge: 10.6 } as const
export const revealPoint = { x: 480, y: 183 }
const finalGripPoint = { x: 672, y: 214 }
const holdoutPositions = [
  { x: 740, y: 319 }, { x: 228, y: 206 }, { x: 688, y: 126 },
  { x: 344, y: 118 }, { x: 556, y: 260 },
]

export function attempt(target: number, count: number) {
  const missCount = count > 1 ? 1 + randomIndex(Math.min(3, count - 1)) : 0
  const holdoutCount = Math.min(5, count)
  const pool = Array.from({ length: count }, (_, index) => index).filter(index => index !== target)
  const holdouts = [target]
  while (holdouts.length < holdoutCount) {
    holdouts.push(pool.splice(randomIndex(pool.length), 1)[0])
  }

  const groupSize = Math.max(1, Math.ceil(pool.length / 5))
  const departures = new Map(pool.map((diver, order) => {
    const group = Math.floor(order / groupSize)
    const start = beats.scatter + .22 + group * .79 + (order % groupSize) * .085
    const end = start + 3.05 + diver % 7 * .19
    return [diver, { start, end }] as const
  }))

  const departuresEnd = Math.max(0, ...Array.from(departures.values(), departure => departure.end))
  let refocus: number = beats.firstLunge
  const misses: Miss[] = holdouts.slice(1, 1 + missCount).map((diver, index) => {
    const lunge = refocus
    const escape = lunge + 1.95
    const leaveAt = Math.max(escape + .65, departuresEnd + .18)
    const end = Math.max(lunge + 3.3, leaveAt + .58)
    refocus = end
    const right = index === 1
    return {
      diver, arm: right ? 7 : 3 - (index === 2 ? 1 : 0),
      point: { x: right ? 691 : 275 + index * 35, y: 219 + index * 19 },
      style: randomIndex(2) === 0 ? "spin" : "kick",
      lunge, grip: lunge + .94, escape, leaveAt, end,
    }
  })
  return {
    target, holdouts, departures, misses,
    final: { refocus, lunge: refocus + 1.3, grip: refocus + 2.2, present: refocus + 4.1, reveal: refocus + 5.1 },
  }
}

export type Attempt = ReturnType<typeof attempt>

export function tween(from: Point, to: Point, progress: number): Point {
  return { x: mix(from.x, to.x, progress), y: mix(from.y, to.y, progress) }
}

export function pulse(time: number, at: number, duration: number) {
  const progress = (time - at) / duration
  return progress < 0 || progress > 1 ? 0 : Math.sin(Math.PI * progress)
}

export function diverHomes(count: number) {
  if (!count) return []
  const columns = Math.min(count, Math.ceil(Math.sqrt(count * 2.2)))
  const rows = Math.ceil(count / columns)
  return Array.from({ length: count }, (_, index) => {
    const row = Math.floor(index / columns)
    const rowSize = Math.min(columns, count - row * columns)
    return {
      x: 480 + (index % columns - (rowSize - 1) / 2) * (782 / columns),
      y: 146 + row * Math.min(94, 298 / rows) + Math.sin(index * 1.8) * 15,
    }
  })
}

function explore(home: Point, index: number, time: number): Point {
  const speed = .89 + index % 7 * .09
  return {
    x: home.x + Math.sin(time * speed + index * 2.07) * (17 + index % 4 * 4),
    y: home.y + Math.sin(time * speed * .83 + index * 1.6) * (12 + index % 3 * 6),
  }
}

function chasePosition(home: Point, index: number, time: number, plan: Attempt | null): Point {
  if (!plan) return explore(home, index, time)
  const departure = plan.departures.get(index)
  const reaction = departure?.start ?? beats.scatter + index % 5 * .13
  if (time <= reaction) return explore(home, index, time)
  const start = explore(home, index, reaction)
  const elapsed = time - reaction

  const lane = plan.holdouts.indexOf(index)
  if (lane >= 0) {
    const position = holdoutPositions[lane]
    const patrol = {
      x: position.x + Math.sin(time * 1.65 + lane * 1.4) * 39,
      y: position.y + Math.cos(time * 1.36 + lane) * 24,
    }
    const moving = tween(start, patrol, elapsed / (beats.firstLunge - reaction))
    const miss = plan.misses.find(item => item.diver === index)
    if (miss && time >= miss.lunge) {
      if (time < miss.grip) return tween(moving, miss.point, (time - miss.lunge) / (miss.grip - miss.lunge))
      const side = miss.point.x < 480 ? -1 : 1
      const pull = tween(miss.point, { x: miss.point.x - side * 43, y: miss.point.y + 51 }, (time - miss.grip) / (miss.escape - miss.grip))
      const struggle = pulse(time, miss.grip, miss.escape - miss.grip)
      if (time < miss.escape) return { x: pull.x + Math.sin(time * 22) * struggle * 5, y: pull.y + Math.cos(time * 16) * struggle * 5 }
      const edge = { x: side < 0 ? 68 : 892, y: 95 + lane * 25 }
      if (time < miss.leaveAt) return tween(pull, edge, (time - miss.escape) / (miss.leaveAt - miss.escape))
      const exit = { x: side < 0 ? -100 : 1060, y: 77 + lane * 26 }
      return tween(edge, exit, (time - miss.leaveAt) / (miss.end - miss.leaveAt))
    }
    const final = plan.final
    if (index === plan.target && time >= final.refocus) {
      if (time < final.grip) {
        const turn = pulse(time, final.refocus, final.grip - final.refocus)
        return tween(patrol, { x: finalGripPoint.x + Math.sin(time * 5) * turn * 43, y: finalGripPoint.y - turn * 22 }, (time - final.refocus) / (final.grip - final.refocus))
      }
      const pull = ease((time - final.grip) / (final.present - final.grip))
      const gripTime = pulse(time, final.grip, 1.6)
      return {
        x: finalGripPoint.x + (revealPoint.x - finalGripPoint.x) * pull + Math.sin(time * 22) * gripTime * 6,
        y: finalGripPoint.y + (revealPoint.y - finalGripPoint.y) * pull - Math.sin(pull * Math.PI) * 25,
      }
    }
    return moving
  }

  const side = index % 4
  const exit = [
    { x: -95, y: 100 + index % 7 * 46 },
    { x: 1055, y: 130 + index % 6 * 45 },
    { x: 120 + index % 8 * 101, y: -88 },
    { x: index % 8 * 95 + 100, y: 625 },
  ][side]
  const duration = departure ? departure.end - departure.start : 3.6
  const progress = Math.min(1, elapsed / duration)
  // Start gently, then keep swimming until fully beyond the edge.
  const travel = progress * progress * (2 - progress)
  const x = start.x + (exit.x - start.x) * travel
  const y = start.y + (exit.y - start.y) * travel
  const swerve = pulse(progress, 0, .72) * Math.cos(index * 1.4 + Math.PI * 2 * progress)
  return { x: x + swerve * 18, y: y + swerve * 15 }
}

export function sampleDiver(home: Point, index: number, time: number, plan: Attempt | null) {
  const point = chasePosition(home, index, time, plan)
  const previous = chasePosition(home, index, Math.max(0, time - .045), plan)
  const next = chasePosition(home, index, time + .045, plan)
  const miss = plan?.misses.find(item => item.diver === index && time >= item.grip && time < item.escape)
  const firstGrip = !!miss
  const finalGrip = !!plan && index === plan.target && time >= plan.final.grip
  const divingFast = !!plan && time >= (plan.departures.get(index)?.start ?? beats.scatter)
  const dx = next.x - previous.x
  const dy = next.y - previous.y
  const facing = miss ? (miss.point.x < 480 ? -1 : 1) : finalGrip ? 1 : dx < 0 ? -1 : 1
  const slope = Math.max(-.65, Math.min(.65, Math.atan2(dy, Math.max(1, Math.abs(dx)))))
  const roll = miss?.style === "spin" ? ease((time - miss.escape + .54) / .54) * Math.PI * 2 : 0
  const escaped = !!plan && (point.x < -52 || point.x > 1012 || point.y < -52 || point.y > 592)
  return {
    ...point, miss,
    facing, escaped, divingFast, firstGrip, finalGrip,
    tilt: firstGrip ? Math.sin(time * 10) * .35 + roll : finalGrip ? Math.sin(time * 8) * .13 : slope,
    kick: Math.sin(time * (firstGrip ? 21 : divingFast ? 13 : 6) + index * 1.45),
  }
}

export type DiverPose = ReturnType<typeof sampleDiver>

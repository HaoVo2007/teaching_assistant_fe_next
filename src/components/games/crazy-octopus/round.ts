import { ease, mix, randomIndex } from "../round-plan"

export type Point = { x: number; y: number }
type Miss = {
  diver: number; arm: number; point: Point; style: "spin" | "kick"
  lunge: number; grip: number; escape: number; end: number
}

export const beats = { arrival: 5, scatter: 7, pursuit: 10.1, split: 12.35 } as const
export const revealPoint = { x: 480, y: 183 }
const finalGripPoint = { x: 672, y: 214 }
const holdoutPositions = [
  { x: 740, y: 319 }, { x: 228, y: 206 }, { x: 688, y: 126 },
  { x: 344, y: 118 }, { x: 556, y: 260 },
]

export function attempt(target: number, count: number) {
  const missCount = count > 1 ? 1 + randomIndex(Math.min(3, count - 1)) : 0
  const maxHoldouts = Math.min(5, count)
  const holdoutCount = missCount + 1 + randomIndex(maxHoldouts - missCount)
  const pool = Array.from({ length: count }, (_, index) => index).filter(index => index !== target)
  const holdouts = [target]
  while (holdouts.length < holdoutCount) {
    holdouts.push(pool.splice(randomIndex(pool.length), 1)[0])
  }

  const misses: Miss[] = holdouts.slice(1, 1 + missCount).map((diver, index) => {
    const lunge = beats.split + index * 3.3
    const right = index === 1
    return {
      diver, arm: right ? 7 : 3 - (index === 2 ? 1 : 0),
      point: { x: right ? 691 : 275 + index * 35, y: 219 + index * 19 },
      style: randomIndex(2) === 0 ? "spin" : "kick",
      lunge, grip: lunge + .94, escape: lunge + 1.95, end: lunge + 3.3,
    }
  })
  const refocus = beats.split + misses.length * 3.3
  return {
    target, holdouts, misses,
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
  const reaction = beats.scatter + index % 5 * .13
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
    const moving = tween(start, patrol, elapsed / (beats.split - reaction))
    const miss = plan.misses.find(item => item.diver === index)
    if (miss && time >= miss.lunge) {
      if (time < miss.grip) return tween(moving, miss.point, (time - miss.lunge) / (miss.grip - miss.lunge))
      const side = miss.point.x < 480 ? -1 : 1
      const pull = tween(miss.point, { x: miss.point.x - side * 43, y: miss.point.y + 51 }, (time - miss.grip) / (miss.escape - miss.grip))
      const struggle = pulse(time, miss.grip, miss.escape - miss.grip)
      if (time < miss.escape) return { x: pull.x + Math.sin(time * 22) * struggle * 5, y: pull.y + Math.cos(time * 16) * struggle * 5 }
      const exit = { x: side < 0 ? -100 : 1060, y: 77 + lane * 26 }
      return tween(pull, exit, (time - miss.escape) / (miss.end - miss.escape))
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
  const duration = 3.1 + index % 9 * .2
  const swerve = pulse(elapsed, .35, 3.3)
  const direction = index % 2 === 0 ? 1 : -1
  const push = pulse(time, 10.65 + index % 3 * .3, 1.22)
  const progress = elapsed / duration
  const point = tween(start, exit, progress)
  // Once a diver is on the final stretch to an edge, they continue out
  // of view without another dodge sending them back onto the stage.
  if (progress >= .68) return point
  const steering = 1 - ease((progress - .4) / .28)
  return {
    x: point.x + direction * (Math.sin(elapsed * 2) * swerve * 36 + push * 35) * steering,
    y: point.y + (Math.cos(elapsed * 2.6 + index) * swerve * 28 - push * 26) * steering,
  }
}

export function sampleDiver(home: Point, index: number, time: number, plan: Attempt | null) {
  const point = chasePosition(home, index, time, plan)
  const previous = chasePosition(home, index, Math.max(0, time - .045), plan)
  const next = chasePosition(home, index, time + .045, plan)
  const miss = plan?.misses.find(item => item.diver === index && time >= item.grip && time < item.escape)
  const firstGrip = !!miss
  const finalGrip = !!plan && index === plan.target && time >= plan.final.grip
  const divingFast = !!plan && time >= beats.scatter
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

import { pacedPosition, type planRace } from "../round-plan"
// Distances are river coordinates. The renderer samples the same moving obstacles as the swimmers.
export const finish = 3360
export const dt = 1 / 60
export const bankTop = 69
export const bankBottom = 510
export const rapids = [[400, 180], [1550, 420], [2860, 210]]
export const lilies = [[590, 335], [655, 278], [690, 370], [1740, 215], [1825, 280], [2920, 390], [530, 190], [645, 145], [740, 403], [822, 320]]
export const pools = [[1050, 376], [2340, 162]]
export const jets = [[1280, 170], [1860, 414], [2720, 310]]
export const wheels = [[830, 225], [2180, 355]]
export const gates = [1460, 2750, 3000]
export const startGate = 195
export const gateMiddle = 290
export const gateHalfGap = (x: number, time: number) => Math.max(0, Math.min(1, (Math.sin(time * 1.8 + x) + .26) * 2.8)) * 250
export const jetOn = (x: number, time: number) => Math.sin(time * 2.4 + x) > -.1
export function logs(time: number) {
  return [740, 1940, 3080].map((x, i) => ({ x, y: 285 + Math.sin(time * .92 + i * 2) * 147 }))
}

export const swirlDuration = 1.4
export type Duck = {
  id: number; x: number; y: number; vx: number; vy: number; phase: number
  logContact: boolean; impactAt: number; releaseAt: number; stroke: number
  pace: number; turnAt: number; pool: number; swirl: number; angle: number; done: boolean
}
export function flock(count: number): Duck[] {
  const order = Array.from({ length: count }, (_, i) => i)
  for (let i = count - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
      ;[order[i], order[j]] = [order[j], order[i]]
  }
  const lanes = Math.min(count, 12)
  return order.map((slot, id) => ({
    id, x: 165 - Math.floor(slot / lanes) * Math.min(38, 130 / Math.ceil(count / lanes)),
    y: bankTop + (slot % lanes + .5) * (bankBottom - bankTop) / lanes,
    vx: 0, vy: 0, phase: Math.random() * Math.PI * 2, pace: 100, turnAt: 0,
    logContact: false, impactAt: -100, releaseAt: -100, stroke: Math.random() * Math.PI * 2,
    pool: -1, swirl: 0, angle: 0, done: false,
  }))
}

function deflect(d: Duck, x: number, y: number, radius: number, push = 70) {
  const dx = d.x - x, dy = d.y - y, gap = Math.hypot(dx, dy)
  if (gap >= radius) return false
  const nx = gap ? dx / gap : -1, ny = gap ? dy / gap : 0
  d.x = x + nx * radius
  d.y = y + ny * radius
  d.vx = Math.min(d.vx, 35) + nx * 15
  d.vy = (ny >= 0 ? 1 : -1) * push
  return true
}

const gateFrontClearance = 30
const gateVerticalClearance = 24

function stopAtGate(duck: Duck, previousX: number, time: number) {
  for (const x of gates) {
    const front = x - gateFrontClearance
    // A duck whose center has passed the gate can clear the far side.
    if (previousX >= x || duck.x < front) continue
    const halfGap = gateHalfGap(x, time)
    if (Math.abs(duck.y - gateMiddle) + gateVerticalClearance <= halfGap) continue
    duck.x = front
    duck.vx = 0
  }
}

export function swim(ducks: Duck[], t: number, plan: ReturnType<typeof planRace>) {
  const wood = logs(t)
  const crossings: number[] = []
  const before = ducks.map(d => d.x)
  for (const d of ducks) {
    if (d.done) continue
    d.stroke += dt * (6 + Math.min(180, Math.hypot(d.vx, d.vy)) * .06)
    if (d.swirl > 0) {
      d.swirl = Math.max(0, d.swirl - dt)
      const [x, y] = pools[d.pool]
      const progress = 1 - d.swirl / swirlDuration
      const angle = d.angle + progress * Math.PI * 3
      const radius = 32 - 17 * Math.sin(progress * Math.PI)
      d.x = x + Math.cos(angle) * radius
      d.y = y + Math.sin(angle) * radius
      if (!d.swirl) {
        d.vx = 130
        d.releaseAt = t
      }
      continue
    }
    if (t >= d.turnAt) {
      d.pace = 146 + Math.random() * 74
      d.turnAt = t + 1 + Math.random() * 1.8
    }
    const current = rapids.some(([x, y]) => ((d.x - x) / 110) ** 2 + ((d.y - y) / 58) ** 2 < 1)
    d.vx += ((d.pace + (current ? 88 : 0)) - d.vx) * dt * 2
    const nearbyGate = gates.find(x => d.x >= x - 115 && d.x < x)
    const steering = nearbyGate === undefined
      ? Math.sin(t * 1.25 + d.phase) * 36 + (current ? -66 : 0)
      : Math.max(-125, Math.min(125, (gateMiddle - d.y) * 3))
    d.vy += (steering - d.vy) * dt * (nearbyGate === undefined ? 1 : 5)
    const step = d.vx * dt
    d.x += step
    // Catch up gradually so we still sample all obstacles on the route.
    const pacedX = pacedPosition(d.x, 130, finish, t, plan.arrivals[d.id])
    d.x += Math.max(-Math.min(70 * dt, Math.max(0, step) * .65), Math.min(145 * dt, pacedX - d.x))
    d.y += d.vy * dt
    const lily = lilies.find(([x, y]) => Math.hypot(d.x - x, d.y - y) < 36)
    if (lily) {
      // A floating leaf slows and steers the duck. Overlapping leaves
      // should not pin it between two solid collision boundaries.
      d.vx = Math.min(d.vx, 88)
      d.vy = d.y < lily[1] ? -78 : 78
    }
    let touching = false
    for (const log of wood) {
      if (deflect(d, log.x, Math.max(log.y - 38, Math.min(log.y + 38, d.y)), 21, 105)) touching = true
    }
    if (touching && !d.logContact && t - d.impactAt > .45) d.impactAt = t
    d.logContact = touching
    for (const [x, y] of wheels) {
      if (Math.abs(d.x - x) > 70) continue
      for (let i = 0; i < 4; i++) {
        const angle = t * 2 + i * Math.PI / 2
        const dx = Math.cos(angle), dy = Math.sin(angle)
        const reach = Math.min(48, Math.max(0, (d.x - x) * dx + (d.y - y) * dy))
        deflect(d, x + dx * reach, y + dy * reach, 18, 130)
      }
    }
    for (const [x, y] of jets) {
      if (jetOn(x, t) && Math.hypot(d.x - x, d.y - y) < 45) {
        d.vy = d.y < y ? -165 : 165
        d.vx = 69
      }
    }
    pools.forEach(([x, y], i) => {
      if (d.pool !== i && Math.hypot(d.x - x, d.y - y) < 35) {
        d.pool = i
        d.swirl = swirlDuration
        d.angle = Math.atan2(d.y - y, d.x - x)
      }
    })
  }
  for (let i = 0; i < ducks.length; i++) {
    const a = ducks[i]
    if (a.done || a.swirl) continue
    for (let j = i + 1; j < ducks.length; j++) {
      const b = ducks[j]
      if (b.done || b.swirl || Math.abs(b.x - a.x) > 23) continue
      const dx = b.x - a.x, dy = b.y - a.y, gap = Math.hypot(dx, dy)
      if (gap >= 23) continue
      const ny = gap ? dy / gap : 1
      // Slide aside in the stream; keep progress through closed gates in the gate solver.
      a.y -= ny * (23 - gap) * .45
      b.y += ny * (23 - gap) * .45
      if (dx >= 0) a.vx *= .97
      else b.vx *= .97
    }
  }
  for (const d of ducks) {
    if (d.done) continue
    d.y = Math.max(bankTop, Math.min(bankBottom, d.y))
    stopAtGate(d, before[d.id], t)
  }

  // Register a racer only when it reaches the line. A blocked racer may
  // arrive later than scheduled, so hold the following racers at the line.
  for (const id of plan.order) {
    const duck = ducks[id]
    if (duck.done) continue
    if (duck.x < finish || t < plan.arrivals[id]) break
    duck.done = true
    crossings.push(id)
  }
  for (const d of ducks) {
    if (!d.done && d.x >= finish) d.x = finish - .5
  }
  return crossings
}

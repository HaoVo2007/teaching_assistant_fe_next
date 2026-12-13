import { pacedPosition } from "../round-plan"
// Board coordinates are shared by the renderer and the fixed-step simulation.
export const width = 840
export const finishY = 3280
export const courseHeight = finishY + 80
export const step = 1 / 120
export const bumpers = [
  [95, 147, 18], [267, 136, 22], [420, 158, 17], [573, 136, 22], [745, 147, 18],
  // Slalom, pin field, then the staggered gates on the home stretch.
  [160, 645, 27], [430, 665, 32], [690, 655, 27], [295, 778, 23], [557, 778, 23],
  [92, 1100, 24], [315, 1180, 29], [548, 1118, 27], [730, 1205, 29],
  [125, 1480, 24], [310, 1480, 24], [500, 1480, 24], [696, 1480, 24],
  [220, 1570, 28], [411, 1570, 28], [606, 1570, 28],
  [125, 1840, 28], [400, 1900, 32], [715, 1840, 28],
  [315, 2165, 20], [550, 2165, 20], [100, 2240, 21], [730, 2240, 21],
  ...Array.from({length: 21}, (_, i) => [84 + i % 7 * 108 + (Math.floor(i / 7) % 2) * 48, 2300 + Math.floor(i / 7) * 86, 15]),
  [217, 326, 14], [623, 326, 14], [342, 477, 13], [498, 477, 13],
]
export const tunnelCenter = (y: number) => 420 + 160 * Math.sin((y-2580) * Math.PI / 224)
export const rails = [
  [12, 561, 225, 623], [828, 561, 615, 623], [355, 605, 420, 566], [420, 566, 485, 605],
  [10, 825, 235, 923], [830, 825, 605, 923], [340, 995, 175, 1065], [500, 995, 665, 1065],
  [15, 1275, 235, 1368], [825, 1275, 605, 1368], [310, 1360, 420, 1305], [420, 1305, 530, 1360],
  [15, 1625, 248, 1710], [825, 1625, 592, 1710], [340, 1805, 498, 1745],
  [20, 2000, 218, 2075], [820, 2000, 622, 2075], [340, 2050, 420, 2012], [420, 2012, 500, 2050],
  ...[-1, 1].flatMap(side => Array.from({length: 16}, (_, i) => {
    const y = 2580 + i * 28
    return [tunnelCenter(y) + side * 108, y, tunnelCenter(y+28) + side * 108, y+28]
  })),
  [15, 200, 135, 242], [220, 246, 114, 290], [14, 298, 119, 340],
  [825, 200, 705, 242], [620, 246, 726, 290], [826, 298, 721, 340],
  [320, 302, 399, 262], [399, 262, 477, 302],
  [45, 435, 146, 472], [795, 435, 694, 472],
]
export const springs = [[85, 374, 1], [755, 374, -1], [108, 960, 1], [730, 980, -1], [240, 1940, 1], [590, 1915, -1]]
export const mud = [[230, 411], [610, 411], [420, 1070], [150, 1780], [685, 1780], [425, 2190]]
export const funnel = { x: 420, y: 375, radius: 44 }
export const rotors = [
  { x: 310, y: 862, length: 65, speed: -2.1 }, { x: 538, y: 862, length: 65, speed: 2.1 },
  { x: 182, y: 1215, length: 57, speed: 2.8 }, { x: 620, y: 1240, length: 54, speed: -2.8 },
  { x: 320, y: 1660, length: 51, speed: 3 }, { x: 524, y: 1660, length: 51, speed: -3 },
  { x: 195, y: 2130, length: 64, speed: -2.5 }, { x: 650, y: 2130, length: 64, speed: 2.5 },
  { x: 281, y: 213, length: 43, speed: 2.2 },
  { x: 559, y: 213, length: 43, speed: -2.5 },
]
export function hammer(time: number) {
  const angle = Math.sin(time * 2.7) * 1.05
  return { x: 420 + Math.sin(angle) * 49, y: 463 + Math.cos(angle) * 49 }
}

export type Marble = {
  index: number; x: number; y: number; vx: number; vy: number; radius: number
  finished: boolean; swirl: number; entryAngle: number; swirlTime: number; usedFunnel: boolean
  slowTime: number; lastY: number; impact: number
}

export function createField(count: number): Marble[] {
  const slots = Array.from({ length: count }, (_, i) => i)
  for (let i = count - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[slots[i], slots[j]] = [slots[j], slots[i]]
  }
  const columns = Math.min(16, count)
  const rows = Math.ceil(count / columns)
  const rowHeight = Math.min(34, 68 / rows)
  const radius = Math.min(11, rowHeight / 2.2)
  return slots.map((slot, index) => {
    const x = 27 + (slot % columns + Math.random() * .3 + .35) * (width - 54) / columns
    const y = 84 - Math.floor(slot / columns) * rowHeight
    return { index, x, y, vx: (Math.random() - .5) * 95, vy: 0, radius,
      finished: false, swirl: 0, entryAngle: 0, swirlTime: 0, usedFunnel: false, slowTime: 0, lastY: y, impact: 0 }
  })
}

// Resolve penetration and reflect the velocity relative to the obstacle's surface.
function hit(b: Marble, x: number, y: number, radius: number, bounce: number, vx = 0, vy = 0) {
  const dx = b.x - x, dy = b.y - y
  const distance = Math.hypot(dx, dy)
  const depth = b.radius + radius - distance
  if (depth <= 0) return false
  const nx = distance ? dx / distance : 1, ny = distance ? dy / distance : 0
  b.x += nx * depth
  b.y += ny * depth
  const speed = (b.vx - vx) * nx + (b.vy - vy) * ny
  if (speed < 0) {
    b.impact = Math.max(b.impact, -speed)
    b.vx -= (1 + bounce) * speed * nx
    b.vy -= (1 + bounce) * speed * ny
    b.vx *= .986
  }
  return true
}

function rail(b: Marble, ax: number, ay: number, bx: number, by: number, omega = 0) {
  const dx = bx - ax, dy = by - ay
  const t = Math.max(0, Math.min(1, ((b.x - ax) * dx + (b.y - ay) * dy) / (dx * dx + dy * dy)))
  hit(b, ax + dx * t, ay + dy * t, 5, .53, -omega * dy * (t - .5), omega * dx * (t - .5))
}

export function advance(balls: Marble[], time: number, springHits: number[], arrivalsAt: readonly number[]) {
  const arrivals: { index: number; fraction: number }[] = []
  const previousY = balls.map(b => b.y)
  const head = hammer(time), previousHead = hammer(time - step)
  for (const b of balls) {
    b.impact = 0
    if (b.finished) continue
    if (b.swirl > 0) {
      b.swirl = Math.max(0, b.swirl - step)
      const progress = 1 - b.swirl / b.swirlTime
      const angle = b.entryAngle + progress * 4 * Math.PI
      b.x = funnel.x + Math.cos(angle) * funnel.radius * (1 - progress)
      b.y = funnel.y + Math.sin(angle) * funnel.radius * (1 - progress)
      if (!b.swirl) b.vy = 180
      continue
    }
    const sticky = mud.some(([x, y]) => ((b.x - x) / 62) ** 2 + ((b.y - y) / 31) ** 2 < 1)
    b.vx *= sticky ? .972 : .999
    b.vy = Math.min(375, b.vy + 270 * step) * (sticky ? .972 : 1)
    if (b.y > 2500 && b.y < 3030) {
      const center = tunnelCenter(Math.max(2580,b.y))
      b.vx += (center - b.x) * step * 8
    }
    b.x += b.vx * step
    b.y += b.vy * step
    for (const [x, y, r] of bumpers) hit(b, x, y, r, 1.08)
    for (const [ax, ay, bx, by] of rails) {
      if (Math.abs(b.y - ay) < 125) rail(b, ax, ay, bx, by)
    }
    for (const rotor of rotors) {
      if (Math.abs(b.y - rotor.y) > rotor.length + 24) continue
      const angle = time * rotor.speed
      const dx = Math.cos(angle) * rotor.length, dy = Math.sin(angle) * rotor.length
      rail(b, rotor.x - dx, rotor.y - dy, rotor.x + dx, rotor.y + dy, rotor.speed)
    }
    hit(b, head.x, head.y, 20, .86, (head.x - previousHead.x) / step, (head.y - previousHead.y) / step)
    springs.forEach(([x, y, direction], i) => {
      if (hit(b, x, y, 18, .7)) {
        springHits[i] = time
        b.vx = direction * 250
        b.vy = -148
      }
    })
    if (!b.usedFunnel && Math.hypot(b.x - funnel.x, b.y - funnel.y) < funnel.radius) {
      b.usedFunnel = true
      b.entryAngle = Math.atan2(b.y - funnel.y, b.x - funnel.x)
      b.swirlTime = b.swirl = 1.3 + Math.abs(b.vx) / 190
      b.vx = 0
    }
    const edge = 9 + b.radius
    if (b.x < edge || b.x > width - edge) {
      b.x = Math.max(edge, Math.min(width - edge, b.x))
      b.impact = Math.max(b.impact, Math.abs(b.vx))
      b.vx *= -.75
    }
    // A small sideways shake frees marbles balanced on top of a peg.
    b.slowTime += step
    if (b.slowTime >= 1.2) {
      if (Math.abs(b.y - b.lastY) < 5) b.vx += (Math.random() < .5 ? -1 : 1) * 120
      b.lastY = b.y
      b.slowTime = 0
    }

  }
  for (let i = 0; i < balls.length; i++) {
    const a = balls[i]
    if (a.finished || a.swirl) continue
    for (let j = i + 1; j < balls.length; j++) {
      const b = balls[j]
      if (b.finished || b.swirl) continue
      const dx = b.x - a.x, dy = b.y - a.y, reach = a.radius + b.radius
      if (Math.abs(dx) >= reach || Math.abs(dy) >= reach) continue
      const d = Math.hypot(dx, dy) || .001
      const nx = dx / d, ny = dy / d, correction = (reach - d) / 2
      if (correction <= 0) continue
      a.x -= nx * correction
      a.y -= ny * correction
      b.x += nx * correction
      b.y += ny * correction
      const impulse = ((a.vx - b.vx) * nx + (a.vy - b.vy) * ny) * .84
      if (impulse > 0) {
        a.impact = Math.max(a.impact, impulse)
        a.vx -= impulse * nx
        a.vy -= impulse * ny
        b.vx += impulse * nx
        b.vy += impulse * ny
      }
    }
  }
  for (const b of balls) {
    if (b.finished) continue
    b.y = pacedPosition(b.y, 64, finishY - b.radius, time, arrivalsAt[b.index])
    if (time < arrivalsAt[b.index]) continue
    b.finished = true
    const before = previousY[b.index]
    arrivals.push({ index: b.index, fraction: (finishY - b.radius - before) / Math.max(.001, b.y - before) })
  }
  return arrivals.sort((a, b) => a.fraction - b.fraction).map(a => a.index)
}

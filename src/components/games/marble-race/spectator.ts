import { courseHeight, finishY, type Marble } from "./physics"
import { marbleColor } from "./draw"

export const viewHeight = 580
export function follow(cameraY: number, leader: Marble, dt: number, atFinish: boolean, height: number) {
  const focus = atFinish ? finishY : leader.y
  const lastView = Math.max(0, courseHeight - height)
  const target = Math.min(lastView, Math.max(0, focus - height * .45))
  const blend = 1 - Math.exp(-dt * 6)
  return Math.min(lastView, cameraY + (target - cameraY) * blend)
}

type Particle = { x: number; y: number; vx: number; vy: number; age: number; life: number; angle: number; color: string; confetti: boolean }

export class RaceEffects {
  private particles: Particle[] = []
  private lastImpact = new Map<number, number>()

  burst(b: Marble, time: number, finish = false) {
    if (!finish && (b.impact < 65 || time - (this.lastImpact.get(b.index) ?? -1) < .14)) return
    this.lastImpact.set(b.index, time)
    const count = finish ? 44 : Math.min(10, Math.ceil(b.impact / 24))
    this.particles.splice(0, Math.max(0, this.particles.length + count - 340))
    for (let i = 0; i < count; i++) {
      const angle = finish ? -Math.PI * (.08 + Math.random() * .84) : i * 2 * Math.PI / count
      const speed = finish ? 120 + Math.random() * 230 : 50 + Math.random() * 90
      this.particles.push({ x: b.x, y: finish ? finishY : b.y, vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed, age: 0, life: finish ? 1.45 : .28, angle,
        color: finish ? marbleColor(i) : i % 2 ? "#fff8cf" : marbleColor(b.index), confetti: finish })
    }
  }

  update(dt: number) {
    this.particles = this.particles.filter(p => p.age < p.life)
    for (const p of this.particles) {
      p.age += dt
      p.x += p.vx * dt
      p.y += p.vy * dt
      p.vy += 285 * dt
    }
  }

  draw(ctx: CanvasRenderingContext2D) {
    for (const p of this.particles) {
      ctx.save()
      ctx.globalAlpha = Math.max(0, 1 - (p.age / p.life) ** 2)
      ctx.translate(p.x, p.y)
      ctx.rotate(p.angle + (p.confetti ? p.age * 7 : 0))
      ctx.fillStyle = p.color
      ctx.fillRect(-3, -1.5, p.confetti ? 9 : 6, p.confetti ? 5 : 3)
      ctx.restore()
    }
  }
}

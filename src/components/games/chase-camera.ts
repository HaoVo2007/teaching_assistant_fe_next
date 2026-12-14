type Point = { x: number; y: number }

// Keep the chase inside the 960 × 540 stage while favoring the target.
export function frameChase(zoom: number, actor: Point, target: Point, weight: number) {
  const centerX = actor.x * .34 + target.x * .66
  const centerY = actor.y * .35 + target.y * .65 - 38
  const x = (480 - centerX * zoom) * weight + 480 * (1 - zoom) * (1 - weight)
  const y = (270 - centerY * zoom) * weight + 270 * (1 - zoom) * (1 - weight)
  return {
    x: Math.max(960 * (1 - zoom), Math.min(0, x)),
    y: Math.max(540 * (1 - zoom), Math.min(0, y)),
  }
}

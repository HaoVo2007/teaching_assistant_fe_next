import { drawTag, nameLines } from "./student-tags"

type Anchor = {
  index: number
  x: number
  y: number
  scale: number
  priority: boolean
  highlighted?: boolean
}

type Box = { x: number; y: number; width: number; height: number }

const offsets = [
  [0, 0], [-1, 0], [1, 0], [0, 1], [-1, 1], [1, 1],
  [0, -1], [-1, -1], [1, -1], [-2, 0], [2, 0],
  [0, 2], [-2, 1], [2, 1], [0, -2], [-2, -1], [2, -1],
]

function overlaps(a: Box, b: Box) {
  const gap = 3
  return a.x < b.x + b.width + gap && a.x + a.width + gap > b.x &&
    a.y < b.y + b.height + gap && a.y + a.height + gap > b.y
}

export function movingNameTags(p: CanvasRenderingContext2D, names: string[], { connectors = true } = {}) {
  const baseSize = names.length >= 28 ? 15 : 17
  const maxWidth = names.length >= 28 ? 104 : 157

  p.save()
  p.font = `700 ${baseSize}px system-ui`
  const tags = names.map(name => {
    const lines = p.measureText(name).width + 12 > maxWidth ? nameLines(name) : [name]
    const width = Math.min(maxWidth, Math.ceil(Math.max(...lines.map(line => p.measureText(line).width))) + 12)
    return { lines, width }
  })
  p.restore()

  return (anchors: Anchor[]) => {
    const placed: { anchor: Anchor; box: Box; font: number }[] = []
    const order = anchors.filter(anchor => anchor.highlighted).concat(
      anchors.filter(anchor => anchor.priority && !anchor.highlighted),
      anchors.filter(anchor => !anchor.priority && !anchor.highlighted),
    )
    for (const anchor of order) {
      const tag = tags[anchor.index]
      if (!tag) continue
      const font = baseSize + (anchor.highlighted ? 8 : anchor.priority ? 4 : 0)
      const width = tag.width + (anchor.highlighted ? 46 : anchor.priority ? 24 : 0)
      const height = tag.lines.length * (font + 1) + 4
      const preferred = { x: anchor.x - width / 2, y: anchor.y - 31 * anchor.scale - height }
      let best: Box | undefined
      let conflicts = Infinity

      function consider(x: number, y: number) {
        const box = {
          x: Math.max(8, Math.min(952 - width, x)),
          y: Math.max(8, Math.min(532 - height, y)),
          width, height,
        }
        const count = placed.filter(other => overlaps(other.box, box)).length
        if (count < conflicts) {
          best = box
          conflicts = count
        }
        return count === 0
      }

      for (const [column, row] of offsets) {
        const x = preferred.x + column * (width * .62)
        const y = row > 0
          ? anchor.y + 22 * anchor.scale + (row - 1) * (height + 4)
          : preferred.y + row * (height + 4)
        if (consider(x, y)) break
      }

      // A free spot elsewhere keeps names readable during a sudden group turn.
      if (conflicts > 0) {
        let nearest = Infinity
        for (let y = 8; y + height <= 532; y += height + 4) {
          for (let x = 8; x + width <= 952; x += width + 4) {
            const distance = (x - preferred.x) ** 2 + (y - preferred.y) ** 2
            if (distance >= nearest) continue
            const box = { x, y, width, height }
            if (placed.every(other => !overlaps(other.box, box))) {
              best = box
              nearest = distance
            }
          }
        }
      }

      if (best) placed.push({ anchor, box: best, font })
    }

    p.save()
    if (connectors) {
      p.lineWidth = 1.4
      p.strokeStyle = "#e2fffdbd"
      for (const { anchor, box } of placed) {
        const x = Math.max(box.x + 4, Math.min(box.x + box.width - 4, anchor.x))
        const y = box.y < anchor.y ? box.y + box.height : box.y
        if (Math.abs(anchor.x - x) < 5 && Math.abs(anchor.y - y) < 44 * anchor.scale) continue
        p.beginPath()
        p.moveTo(anchor.x, anchor.y)
        p.lineTo(x, y)
        p.stroke()
      }
    }
    // The target owns the nearest slot and stays legible if the group crowds together.
    for (const { anchor, box, font } of placed.reverse()) {
      drawTag(p, tags[anchor.index].lines, box.x + box.width / 2, box.y, box.width, font, anchor.highlighted)
    }
    p.restore()
  }
}

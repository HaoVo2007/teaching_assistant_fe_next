import { width } from "./physics"
import { viewHeight } from "./spectator"

type Rect = { x: number; y: number; w: number; h: number }
export type NameTag = Rect & { text: string; color: string }

export function placeTag(x: number, y: number, radius: number, measured: number, occupied: Rect[], area = { width, height: viewHeight }) {
  const w = Math.min(area.width - 8, Math.ceil(measured) + 16)
  const h = 21
  const centers = [x, x - w / 2, x + w / 2]
  const columns = [...new Set(centers.map(center => Math.min(area.width - w - 4, Math.max(4, center - w / 2))))]
  for (let row = 0; row < Math.ceil(area.height / (h + 4)); row++) {
    for (const top of [y - radius - 5 - h - row * (h + 4), y + radius + 5 + row * (h + 4)]) {
      if (top < 3 || top + h > area.height - 3) continue
      for (const left of columns) {
        if (occupied.every(r => left + w + 3 <= r.x || left >= r.x + r.w + 3 || top + h + 3 <= r.y || top >= r.y + r.h + 3)) {
          return { x: left, y: top, w, h }
        }
      }
    }
  }
  // A packed starting grid can exhaust every column directly above a racer.
  // Search free horizontal intervals, starting with the rows nearest its head.
  const rows = Math.floor((area.height - 6) / (h + 4))
  const nearest = Math.max(0, Math.min(rows - 1, Math.round((y-radius-h)/(h+4))))
  for (let distance = 0; distance < rows; distance++) {
    for (const row of distance ? [nearest-distance, nearest+distance] : [nearest]) {
      if (row < 0 || row >= rows) continue
      const top = 3 + row * (h + 4)
      const blocked = occupied.filter(r => top < r.y+r.h+3 && top+h+3 > r.y).sort((a,b)=>a.x-b.x)
      let left = 4
      for (const block of blocked) {
        if (left+w+3 <= block.x) break
        left = Math.max(left, block.x+block.w+3)
      }
      if (left+w <= area.width-4) return {x:left,y:top,w,h}
    }
  }

}

export function drawTags(p: CanvasRenderingContext2D, tags: NameTag[]) {
  for (const t of tags) {
    p.beginPath()
    p.roundRect(t.x, t.y, t.w, t.h, 6)
    p.fillStyle = "#181632f5"
    p.fill()
    p.strokeStyle = t.color
    p.lineWidth = 1
    p.stroke()
    p.font = tagFont
    p.textBaseline = "middle"
    p.textAlign = "center"
    p.fillStyle = "#ffffff"
    p.fillText(t.text, t.x + t.w / 2, t.y + t.h / 2 + 1, t.w - 12)
  }
}

export const tagFont = "bold 15px system-ui"

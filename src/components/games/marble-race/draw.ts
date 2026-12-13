import { glow, ink, shade } from "../cartoon-art"
import { bumpers, courseHeight, finishY, funnel, hammer, mud, rails, rotors, springs, tunnelCenter, width, type Marble } from "./physics"

type Pen = CanvasRenderingContext2D
export const marbleColor = (index: number) => `hsl(${(index * 137.508 + 8) % 360} 72% 52%)`
const rim = "#24183a"

function disk(p: Pen, x: number, y: number, r: number, fill: string | CanvasGradient) {
  p.fillStyle = fill
  p.beginPath()
  p.arc(x, y, r, 0, 2 * Math.PI)
  p.fill()
}

function bar(p: Pen, ax: number, ay: number, bx: number, by: number, size: number, color: string) {
  p.lineCap = "round"
  p.lineWidth = size
  p.strokeStyle = color
  p.beginPath()
  p.moveTo(ax, ay)
  p.lineTo(bx, by)
  p.stroke()
}

function sphere(p: Pen, x: number, y: number, r: number, color: string) {
  disk(p, x, y, r, glow(p, x, y, r, "#fffaf2", color, "#1a1630"))
  p.beginPath()
  p.arc(x, y, r, 0, Math.PI * 2)
  p.strokeStyle = rim
  p.lineWidth = Math.max(1.1, r * .08)
  p.stroke()
}

export function drawBoard(p: Pen, time: number, springHits: number[], started: boolean, finish: string, top = 0, bottom = 580) {
  const sky = p.createLinearGradient(0, 0, 0, courseHeight)
  sky.addColorStop(0, "#1e2a62")
  sky.addColorStop(.22, "#4a5cb0")
  sky.addColorStop(.48, "#c4788a")
  sky.addColorStop(.7, "#e8c08a")
  sky.addColorStop(1, "#2a3558")
  p.fillStyle = sky
  p.fillRect(0, top, width, bottom - top)
  disk(p, 118, Math.max(top + 36, 72), 28, glow(p, 110, 62, 28, "#fff6c8", "#ffe08a", "#e8a05088"))
  for (let i = Math.floor(top / 6); i * 6 < bottom; i++) {
    disk(p, (i * 97) % width, i * 6 + i % 5, i % 4 === 0 ? 2 : 1, "#fff9")
  }
  for (const x of [5, width - 5]) {
    bar(p, x, 3, x, courseHeight, 11, "#1a2853")
    bar(p, x, 3, x, courseHeight, 8, "#8fa9ed")
    bar(p, x - 1.5, 3, x - 1.5, courseHeight, 2, "#e4f0ff")
    for (let y = Math.floor(top / 20) * 20 + 12; y < bottom; y += 20) disk(p, x, y, 2.4, "#fff2b2")
  }
  if (bottom >= 2580 && top <= 3028) {
    p.beginPath()
    for (let y=2580; y<=3028; y+=4) p.lineTo(tunnelCenter(y),y)
    p.strokeStyle="#9cecff45"
    p.lineWidth=210
    p.stroke()
    for(let y=2580;y<3028;y+=45) {
      p.beginPath()
      p.ellipse(tunnelCenter(y),y,106,16,0,0,Math.PI*2)
      p.strokeStyle="#befaff88"
      p.lineWidth=3
      p.stroke()
    }
  }
  if (bottom >= finishY - 40) {
    const light = p.createLinearGradient(0,finishY-35,0,finishY+12)
    light.addColorStop(0,"#ffe37700")
    light.addColorStop(.74,`rgba(255,235,133,${.38+.18*Math.sin(time*6)})`)
    light.addColorStop(1,"#ffe37700")
    p.fillStyle = light
    p.fillRect(9,finishY-35,width-18,47)
  }
  for (const percent of [25, 50, 75]) {
    const y = 99 + (finishY - 99) * percent / 100
    if (y < top - 18 || y > bottom + 18) continue
    p.save()
    p.strokeStyle = "#d8efff55"
    p.lineWidth = 2
    p.setLineDash([8, 12])
    p.beginPath()
    p.moveTo(12, y)
    p.lineTo(width - 12, y)
    p.stroke()
    p.font = "800 15px system-ui"
    p.fillStyle = "#d5edff"
    p.textAlign = "center"
    p.fillText(percent + "%", width / 2, y - 6)
    p.restore()
  }
  for (const [x, y] of mud) {
    if (y + 40 < top || y - 40 > bottom) continue
    p.save()
    p.translate(x, y)
    ink(p, "M-62 0 Q-40 -31 0 -31 Q40 -31 62 0 Q40 31 0 31 Q-40 31 -62 0Z", shade(p, -31, 31, "#ddaa64", "#97663c", "#5a3518"), "#4a2810", 1.2)
    for (let i = 0; i < 6; i++) {
      const px = -40 + i * 15, py = Math.sin(i * 4) * 13
      bar(p, px, py, px + 9, py - 1, 3, "#f0c78a")
    }
    p.restore()
  }
  disk(p, funnel.x, funnel.y, funnel.radius, glow(p, funnel.x, funnel.y, funnel.radius, "#c4b0ff", "#634ab2", "#2a1a48"))
  for (let r = funnel.radius; r >= 4; r -= 8) {
    p.beginPath()
    p.arc(funnel.x, funnel.y, r, 0, Math.PI * 2)
    p.strokeStyle = r % 16 === 12 ? "#e8d2ff88" : "#3a286688"
    p.lineWidth = 2
    p.stroke()
  }
  p.beginPath()
  for (let i = 0; i < 140; i++) {
    const a = i / 10 + time * 1.5, r = 42 * (1 - i / 140)
    p.lineTo(funnel.x + Math.cos(a) * r, funnel.y + Math.sin(a) * r)
  }
  p.strokeStyle = "#e8d2ff"
  p.lineWidth = 2
  p.stroke()
  for (const [ax, ay, bx, by] of rails) {
    if (Math.max(ay, by) < top - 12 || Math.min(ay, by) > bottom + 12) continue
    bar(p, ax, ay + 3, bx, by + 3, 13, "#1a2853")
    bar(p, ax, ay, bx, by, 10, "#35d5c3")
    bar(p, ax, ay - 2, bx, by - 2, 2, "#caffef")
  }
  for (const [x, y, r] of bumpers) {
    if (y + r + 5 < top || y - r > bottom) continue
    disk(p, x, y + 3, r + 2, "#241e55")
    disk(p, x, y, r, glow(p, x, y, r, "#ffe8a8", "#ffbd54", "#8a4a18"))
    disk(p, x, y, r - 4, glow(p, x, y, r - 4, "#ffd0c8", "#ba436f", "#5a1838"))
    sphere(p, x, y - 1, r - 7, "#ff698c")
  }
  for (const rotor of rotors) {
    if (Math.abs(rotor.y - (top + bottom) / 2) > (bottom - top) / 2 + rotor.length + 10) continue
    p.save()
    p.translate(rotor.x, rotor.y)
    p.rotate(time * rotor.speed)
    bar(p, -rotor.length, 1, rotor.length, 1, 13, "#7a3a12")
    bar(p, -rotor.length, 0, rotor.length, 0, 11, "#fa9940")
    bar(p, -rotor.length, -2, rotor.length, -2, 3, "#fff1a4")
    disk(p, 0, 0, 8, glow(p, 0, 0, 8, "#fff6c8", "#ffe186", "#c47820"))
    p.restore()
  }
  springs.forEach(([x, y, dir], i) => {
    const squeeze = Math.max(0, 1 - (time - springHits[i]) * 5)
    const coil = y - 14 + squeeze * 8
    for (let n = 0; n < 4; n++) {
      const yy = coil + n * (28 - squeeze * 8) / 4
      bar(p, x - 12, yy + 5, x + 12, yy, 4, "#b9e7f3")
    }
    bar(p, x - 15, coil - dir * 3, x + 15, coil + dir * 3, 8, "#fb827a")
  })
  const head = hammer(time)
  bar(p, 420, 463, head.x, head.y, 6, "#e6bfd9")
  disk(p, 420, 463, 8, glow(p, 418, 461, 8, "#fff6d0", "#ffe3ab", "#c49a48"))
  sphere(p, head.x, head.y, 20, "#eb6ea3")
  const gap = started ? Math.min(1, time * 2.6) : 0
  if (gap < 1) {
    for (const x of [0, width]) bar(p, x, 99, x + (x ? -1 : 1) * (width / 2 - 3) * (1 - gap), 99, 7, "#ffda71")
  }
  if (bottom < finishY - 26) return
  for (let i = 0; i < 84; i++) {
    for (let j = 0; j < 2; j++) {
      p.fillStyle = (i + j) % 2 ? "#28234e" : "#fdf4d9"
      p.fillRect(i * 10, finishY + j * 10, 10, 10)
    }
  }
  p.fillStyle = "#fee094"
  p.font = "900 14px system-ui"
  p.textAlign = "center"
  p.fillText(finish, width / 2, finishY - 6)
}

export function drawMarble(p: Pen, b: Marble) {
  if (b.finished) return
  const { x, y, radius: r } = b
  sphere(p, x, y, r, marbleColor(b.index))
  for (const side of [-1, 1]) disk(p, x + side * r * .31, y - 1, r * .12, glow(p, x + side * r * .31, y - 2, r * .12, "#fffaf0", "#2c193d", "#120818"))
  p.beginPath()
  p.arc(x, y + r * .09, r * .31, .22, Math.PI - .22)
  p.lineWidth = 1.4
  p.strokeStyle = "#44253e"
  p.stroke()
}

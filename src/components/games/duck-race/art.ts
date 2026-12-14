import { glow, ink, shade } from "../cartoon-art"
import { finish, gateHalfGap, gateMiddle, gates, jetOn, jets, lilies, logs, pools, rapids, startGate, wheels } from "./river"

type Pen = CanvasRenderingContext2D
const outline = "#5a3a28"
function oval(p: Pen, x: number, y: number, rx: number, ry: number, color: string | CanvasGradient, tilt = 0) {
  p.fillStyle = color
  p.beginPath()
  p.ellipse(x, y, rx, ry, tilt, 0, Math.PI * 2)
  p.fill()
}
function line(p: Pen, x: number, y: number, xx: number, yy: number, color: string, size: number) {
  p.strokeStyle = color
  p.lineWidth = size
  p.lineCap = "round"
  p.beginPath()
  p.moveTo(x, y)
  p.lineTo(xx, yy)
  p.stroke()
}
export function duckArt(p: Pen, x: number, y: number, t: number, phase: number, color: string, scale = 1, angle = 0, lift = 0, stroke = t * 12 + phase) {
  const kick = Math.sin(stroke)
  p.save()
  p.translate(x, y)
  p.scale(scale, scale)
  for (let i = 0; i < 3; i++) {
    const age = (t * 1.5 + phase + i / 3) % 1
    p.beginPath()
    p.ellipse(-9 - age * 26, 6, 5 + age * 13, 4 + age * 5, 0, 1.6, 4.7)
    p.strokeStyle = `rgba(240,255,246,${.72 * (1 - age)})`
    p.lineWidth = 2
    p.stroke()
  }
  oval(p, 0, 8, 20, 6, "#2a5c5840")
  p.save(); p.translate(-5 + kick * 4, 9); p.rotate(kick * .35)
  ink(p, "M-7 0 Q0 -4 7 0 Q4 4 -3 3Z", shade(p, -4, 4, "#ffc37a", "#ed8d31", "#b85a18"), outline, .8)
  p.restore()
  p.save(); p.translate(4 - kick * 4, 10); p.rotate(-kick * .35)
  ink(p, "M-7 0 Q0 -4 7 0 Q4 4 -3 3Z", shade(p, -4, 4, "#ffc37a", "#ff9c38", "#b85a18"), outline, .8)
  p.restore()
  p.translate(0, kick * 2.4 - lift)
  p.rotate(angle + kick * .08)
  const hide = shade(p, -14, 10, "#fff6c2", "#ffdc67", "#d4892a")
  ink(p, "M-18 1 C-20 -11 -8 -16 6 -9 C16 -14 20 -6 18 2 C16 11 2 13 -10 10 C-20 8 -18 4 -18 1Z", hide, outline, 1.15)
  ink(p, "M-16 2 Q-2 8 12 3 Q0 0 -16 2Z", "#f4c45a88")
  ink(p, "M1 -9 C3 -20 20 -21 20 -9 C20 -2 12 1 4 -2 C1 -4 0 -6 1 -9Z", shade(p, -21, 1, "#fff3a8", "#ffdf6d", "#e0a43a"), outline, 1.1)
  ink(p, "M4 -16 Q12 -20 16 -14 Q8 -13 4 -16Z", "#ffffff55")
  ink(p, "M16 -11 Q26 -10 24 -5 Q18 -4 15 -8Z", shade(p, -11, -4, "#ffc078", "#fc8534", "#c45a1c"), outline, .85)
  oval(p, 12, -13, 2.3, 2.8, glow(p, 12, -13, 3, "#fffaf0", "#3c3536", "#1a1418"))
  oval(p, 12.7, -14.1, .75, .9, "white")
  oval(p, 13.2, -9, 2.6, 1.5, "#ffab70")
  p.save(); p.translate(-4, -2 - kick * 2); p.rotate(-.2 + kick * .62)
  ink(p, "M-10 -1 C-12 -8 2 -10 10 -4 C12 4 0 8 -8 4 C-12 2 -10 1 -10 -1Z", shade(p, -10, 8, "#fff4c4", color, "#5a2e3a"), outline, 1)
  p.restore()
  p.restore()
}

export function spray(p: Pen, x: number, y: number, age: number, confetti = false) {
  const duration = confetti ? 1.55 : .62
  if (age < 0 || age >= duration) return
  p.save()
  p.globalAlpha = 1 - age / duration
  const count = confetti ? 36 : 13
  const colors = ["#ffda53", "#87efca", "#ff83aa", "#bda7ff"]
  for (let i = 0; i < count; i++) {
    const spread = Math.sin(i * 48.2)
    const px = x + spread * age * (confetti ? 235 : 92)
    const py = y - (60 + i % 7 * (confetti ? 27 : 16)) * age + 115 * age ** 2
    oval(p, px, py, confetti ? 5 : 3, confetti ? 2.5 : 4, confetti ? colors[i % 4] : "#edffff", spread + age * 5)
  }
  p.restore()
}

export function lilyPads(p: Pen, left: number, right: number, foreground: boolean) {
  for (const [x, y] of lilies) {
    if (x < left-30 || x > right+30 || (y >= 320) !== foreground) continue
    p.save()
    p.translate(x, y)
    ink(p, "M-25 2 Q-8 -24 8 -10 Q22 -22 25 4 Q4 18 -25 2Z", shade(p, -24, 18, "#8fd47a", "#59af62", "#2f6e3c"), "#2f5a36", 1)
    line(p, -14, -12, 0, 0, "#a6dd83", 2)
    for (let i = 0; i < 5; i++) oval(p, -9 + Math.cos(i * 1.26) * 5, -6 + Math.sin(i * 1.26) * 5, 4, 3, "#ffe0e9", i)
    oval(p, -9, -6, 3, 3, "#ffc54f")
    p.restore()
  }
}

export function riverArt(p: Pen, left: number, t: number, release: number, finishLabel: string, width = 840) {
  const right = left + width
  const sky = p.createLinearGradient(0, 0, 0, 90)
  sky.addColorStop(0, "#6bc9ea")
  sky.addColorStop(1, "#d7f3c8")
  p.fillStyle = sky
  p.fillRect(left, 0, width, 48)
  const water = p.createLinearGradient(0, 40, 0, 580)
  water.addColorStop(0, "#7fdce8")
  water.addColorStop(.22, "#40c2bd")
  water.addColorStop(.55, "#88e7e0")
  water.addColorStop(1, "#247a88")
  p.fillStyle = water
  p.fillRect(left, 40, width, 540)
  oval(p, left + width * .78, 28, 22, 22, "#fff0a4")
  for (let i = Math.floor(left / 75) - 1; i <= right / 75 + 1; i++) {
    for (let j = 0; j < 5; j++) {
      const x = i * 75 + Math.sin(t + i + j) * 8 + j * 9, y = 90 + j * 90 + Math.sin(i * 3 + j) * 20
      line(p, x, y, x + 16, y - 2, "#e6fff880", 2)
    }
    for (const y of [17, 560]) {
      p.save()
      p.translate(i * 75, y)
      ink(p, "M-64 0 Q0 -28 64 0 Q0 28 -64 0Z", shade(p, -28, 28, "#f3e0a8", "#9ace70", "#4d8a58"), "#4a6a40", 1.1)
      ink(p, "M-20 -6 Q8 -16 28 -2 Q8 4 -20 -6Z", "#72b866aa")
      oval(p, 17, y < 100 ? -6 : 4, 3.2, 3.2, "#fff0ac")
      p.restore()
    }
  }
  lilyPads(p,left,right,false)
  for (const [x, y] of rapids) {
    oval(p, x, y, 110, 58, glow(p, x, y - 12, 110, "#9ff0ee88", "#33bfce66", "#1a7a8888"))
    for (let i = 0; i < 6; i++) {
      const xx = x - 70 + (i % 3) * 50 + Math.sin(t * 3) * 7, yy = y - 15 + Math.floor(i / 3) * 32
      line(p, xx, yy, xx + 12, yy - 7, "#e2fff5", 3)
      line(p, xx + 12, yy - 7, xx + 4, yy - 9, "#e2fff5", 3)
    }
  }
  for (const [x, y] of pools) {
    oval(p, x, y, 44, 41, glow(p, x, y - 8, 44, "#8eeaf0", "#239db9", "#155e72"))
    p.beginPath()
    for (let i = 0; i < 95; i++) {
      const angle = i * .13 + t * 2, r = 39 * (1 - i / 95)
      p.lineTo(x + Math.cos(angle) * r, y + Math.sin(angle) * r)
    }
    p.strokeStyle = "#a4f5ec"; p.lineWidth = 3; p.stroke()
  }
  for (const log of logs(t)) {
    p.save()
    p.translate(log.x, log.y)
    ink(p, "M-11 -40 Q-13 0 -11 40 Q0 46 11 40 Q13 0 11 -40 Q0 -46 -11 -40Z", shade(p, -11, 11, "#f0c58a", "#d59750", "#6e3a18"), "#4a2810", 1.2)
    oval(p, 0, 40, 9, 5, shade(p, 35, 45, "#f6c885", "#d59750", "#8a4e24"))
    p.restore()
  }
  for (const [x, y] of wheels) {
    p.save()
    p.translate(x, y)
    p.rotate(t * 2)
    for (let i = 0; i < 4; i++) {
      p.save()
      p.rotate(i * Math.PI / 2)
      ink(p, "M-4 -6 L46 -8 Q52 0 46 8 L-4 6Z", shade(p, -8, 8, "#ffd99a", "#ffc76e", "#965931"), outline, 1)
      p.restore()
    }
    ink(p, "M-10 0 A10 10 0 1 0 10 0 A10 10 0 1 0 -10 0Z", shade(p, -10, 10, "#c48a4a", "#83522d", "#4a2c16"), outline, 1)
    p.restore()
  }
  for (const [x, y] of jets) {
    const active = jetOn(x, t)
    oval(p, x, y, active ? 40 : 18, active ? 24 : 8, glow(p, x, y - 6, active ? 40 : 18, "#d9ffff", "#1fb9cf", "#0d5e6e"))
    for (let i = -2; i <= 2; i++) {
      const h = (active ? 32 : 6) + Math.cos(t * 12 + i) * 3
      line(p, x, y, x + i * 10, y - h + Math.abs(i) * 5, "#d9ffff", 4)
      oval(p, x + i * 10, y - h - 3 + Math.abs(i) * 5, 2, 3, "#ffffff")
    }
  }
  for (const x of [startGate, ...gates]) {
    const half = x === startGate ? release * 250 : gateHalfGap(x, t)
    for (const sign of [-1, 1]) {
      const end = gateMiddle + sign * half
      for (let y = sign < 0 ? 52 : end; y < (sign < 0 ? end : 529); y += 16) {
        line(p, x, y, x, Math.min(y + 13, sign < 0 ? end : 529), Math.floor(y / 16) % 2 ? "#ef7758" : "#fff1b4", 8)
      }
      oval(p, x, sign < 0 ? 51 : 529, 9, 8, shade(p, 40, 60, "#c49a6a", "#775d44", "#3f2e22"))
    }
  }
  if (right > finish - 45) {
    for (let i = 0; i < 24; i++) for (let j = 0; j < 2; j++) {
      p.fillStyle = (i + j) % 2 ? "#254657" : "#fffbea"
      p.fillRect(finish + j * 10, 51 + i * 20, 10, 20)
    }
    p.save(); p.translate(finish - 12, 290); p.rotate(-Math.PI / 2)
    p.font = "900 18px system-ui"; p.textAlign = "center"; p.fillStyle = "#15596c"; p.fillText(finishLabel, 0, 0); p.restore()
  }
}

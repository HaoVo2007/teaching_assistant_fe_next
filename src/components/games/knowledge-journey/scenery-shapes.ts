import { ink, shade } from "../cartoon-art"

type Pen = CanvasRenderingContext2D

export function oval(p: Pen, x: number, y: number, rx: number, ry: number, color: string | CanvasGradient, stroke?: string, width = 1) {
  p.beginPath()
  p.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2)
  p.fillStyle = color
  p.fill()
  if (stroke) {
    p.strokeStyle = stroke
    p.lineWidth = width
    p.stroke()
  }
}

let starShape: Path2D | undefined

export function glint(p: Pen, x: number, y: number, radius: number, color: string) {
  p.save()
  p.translate(x, y)
  p.scale(radius * .72, radius)
  p.fillStyle = color
  p.fill(starShape ??= new Path2D("M0 -1Q.18 -.18 1 0Q.18 .18 0 1Q-.18 .18 -1 0Q-.18 -.18 0 -1Z"))
  p.restore()
}

export function crystal(p: Pen, light: string, color: string, dark: string) {
  ink(p, "M0 -74L26 -35L20 2L0 16L-22 1L-28 -35Z",
    shade(p, -74, 16, light, color, dark), dark, 2.5)
  ink(p, "M0 -74L5 -37L0 16L-22 1L-28 -35Z", shade(p, -74, 17, "#ffffef", light, color))
  ink(p, "M5 -37L26 -35L20 2L0 16Z", shade(p, -36, 18, color, dark, dark))
  ink(p, "M-28 -35L-10 -27L5 -37L0 -74ZM-17 0L0 11L-10 -27Z", "#ffffff65")
  ink(p, "M0 -65L4 -39L-10 -29M6 -34L1 10L18 -1", "transparent", "#ffffff82", 1.4)
  glint(p, -11, -34, 9, "#fffef4")
}

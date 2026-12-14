import { glow, ink, shade } from "../cartoon-art"
import type { DiverPose } from "./round"

const suits = ["#ffab67", "#bda1ff", "#fc91b9", "#5adbb1", "#ffe887", "#62caf1", "#fb837a"]
const skinTones = ["#ffd6b5", "#d49770", "#eeb689", "#a97158"]
const hairTones = ["#513349", "#6d423c", "#342f46", "#965d40"]

export function drawDiver(p: CanvasRenderingContext2D, pose: DiverPose, id: number, size: number, alert: boolean) {
  p.save()
  p.translate(pose.x, pose.y)
  p.scale(pose.facing * size, size)
  p.rotate(pose.tilt * pose.facing)

  const suit = suits[id % suits.length]
  const skin = skinTones[id % skinTones.length]
  const hair = hairTones[id % hairTones.length]
  const edge = "#294161"
  const swim = pose.kick
  for (const side of [-1, 1]) {
    const footY = side * (5 + swim * 7)
    p.save()
    p.translate(-22, footY)
    p.rotate(swim * side * .31)
    ink(p, "M2 -2Q-3 -4 -13 -8L-19 -4Q-16 1 -11 5L2 2Z", suit, edge, 1.6)
    p.restore()
    p.beginPath()
    p.moveTo(-11, side * 3)
    p.quadraticCurveTo(-17, footY * .45, -22, footY)
    p.strokeStyle = edge
    p.lineWidth = 5
    p.lineCap = "round"
    p.stroke()
  }

  ink(p, "M-15 -8Q-11 -15 1 -13L8 -10L5 9Q-2 15 -15 8Q-20 3 -15 -8Z", shade(p, -14, 12, "#e5fff0", suit, "#338fa1"), edge, 1.8)
  ink(p, "M-14 -7H-4M-13 -4H-3", "transparent", "#ffffffaa", 1.6)
  for (const side of [-1, 1]) {
    const reach = pose.firstGrip || pose.finalGrip ? 8 : 14
    const handX = 10 + Math.cos(swim * 1.5 * side + side) * reach
    const handY = 9 + side * swim * 9
    p.beginPath()
    p.moveTo(-1, 5)
    p.quadraticCurveTo(7, 13 + side * swim * 8, handX, handY)
    p.strokeStyle = edge
    p.lineWidth = 5
    p.stroke()
    p.strokeStyle = skin
    p.lineWidth = 3.2
    p.stroke()
  }

  ink(p, "M-3 -12C-4 -23 11 -28 20 -21Q29 -17 27 -6Q26 5 19 7Q6 8 0 2Z", skin, edge, 1.8)
  ink(p, "M-2 -11C-8 -18 -2 -26 9 -27Q20 -29 25 -22Q18 -19 15 -23Q13 -19 10 -20Q6 -17 2 -17L2 -10Z", hair, edge, 1.4)
  ink(p, "M-1 -14H7L8 -10H-1Z", "#304f73", edge, .8)
  ink(p, "M5 -15Q15 -19 25 -15L26 -9Q21 -4 14 -7Q7 -5 5 -10Z", glow(p, 13, -12, 16, "#f8ffff", "#b9f7ff", "#55a6d8"), edge, 1.7)
  ink(p, "M7 -14Q9 -14 12 -15M16 -14Q18 -15 21 -14", "transparent", "#fff", 1.4)
  ink(p, "M12 -10h.6M21 -10h.6", "transparent", "#273353", alert ? 3.3 : 2.6)
  ink(p, alert ? "M18 -2q5 -3 5 1q-3 4 -5 -1Z" : "M18 -1q3 4 6 -1", alert ? "#704154" : "transparent", "#704154", 1.3)
  ink(p, "M0 -8L-6 -11V-26", "transparent", edge, 5)
  ink(p, "M0 -8L-6 -11V-26", "transparent", suit, 2.8)
  p.restore()
}

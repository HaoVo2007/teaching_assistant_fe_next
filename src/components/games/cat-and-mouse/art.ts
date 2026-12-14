import { glow, ink, shade } from "../cartoon-art"
import { frameChase } from "../chase-camera"
import { movingNameTags } from "../moving-name-tags"
import { ease } from "../round-plan"
import { arc, beats, finale, missLanding, mouseHomes, room, sampleCat, sampleMouse, type ChasePlan } from "./chase"

type Pen = CanvasRenderingContext2D
const edge = "#593a52"
const mouseColors = ["#a89ae8", "#8dc6c6", "#e6a5b0", "#edc78d", "#a8cf9b", "#91b9de"]
const accents = ["#fa987a", "#ffca64", "#73d5b1", "#9d9ef9", "#f387bb", "#7ed6ec"]

function oval(p: Pen, x: number, y: number, w: number, h: number, fill: string | CanvasGradient) {
  p.beginPath()
  p.ellipse(x, y, w, h, 0, 0, Math.PI * 2)
  p.fillStyle = fill
  p.fill()
}

function panel(p: Pen, x: number, y: number, w: number, h: number, radius: number, fill: string | CanvasGradient, outline?: string) {
  p.beginPath()
  p.roundRect(x, y, w, h, radius)
  p.fillStyle = fill
  p.fill()
  if (outline) {
    p.strokeStyle = outline
    p.lineWidth = 2
    p.stroke()
  }
}

function cheese(p: Pen, x: number, y: number, size: number, angle = 0) {
  p.save()
  p.translate(x, y)
  p.rotate(angle)
  p.scale(size, size)
  ink(p, "M-13 0 1 -21 17 -2 15 7 -12 9Z", "#ffc357", "#b97850", 1.5)
  ink(p, "M-13 0 1 -21 17 -2 1 -5Z", "#fff198")
  oval(p, -4, 3, 2.7, 1.9, "#e69c47")
  oval(p, 9, 2, 3, 2.3, "#e69c47")
  p.restore()
}

function livingRoom(p: Pen, time: number) {
  p.fillStyle = shade(p, 0, 264, "#ffcaa5", "#ffe4b9", "#ffd4a0")
  p.fillRect(-28, -26, 1016, 304)
  p.fillStyle = shade(p, 260, 544, "#d58c6d", "#f0b789", "#ffd7a5")
  p.fillRect(-28, 260, 1016, 308)
  for (let i = -2; i < 12; i++) {
    p.beginPath()
    p.moveTo(468 + i * 59, 260)
    p.lineTo(430 + i * 114, 566)
    p.strokeStyle = "#ab6b603b"
    p.lineWidth = 2
    p.stroke()
  }
  for (let i = 0; i < 6; i++) {
    p.fillStyle = "#b9716227"
    p.fillRect(-26, 276 + i * 43 + i * i * .9, 1012, 2)
  }
  panel(p, -8, 246, 976, 14, 4, "#bc786c")
  panel(p, 340, 48, 286, 153, 18, "#db9779")
  panel(p, 351, 57, 265, 131, 14, shade(p, 57, 190, "#77cce4", "#a8e5e6", "#f5efba"), "#fff7d5")
  const cloud = 418 + Math.sin(time * .14) * 27
  oval(p, cloud, 91, 35, 14, "#f6ffed")
  oval(p, cloud + 17, 83, 25, 14, "#f6ffed")
  oval(p, 569, 84, 17, 17, "#fff3ab")
  ink(p, "M353 165Q424 100 487 159Q537 113 615 156V189H353Z", "#a5d7a6")
  panel(p, 478, 54, 8, 139, 3, "#fff7d9")
  panel(p, 351, 122, 266, 6, 3, "#fff7d9")
  panel(p, 338, 188, 292, 12, 5, "#fff1c6")
  ink(p, "M322 43Q347 30 367 48Q352 107 376 184Q352 203 332 173Z", shade(p, 42, 189, "#ffbda6", "#f49194", "#c97b9d"))
  ink(p, "M606 45Q643 27 649 51L637 173Q619 203 598 183Q628 112 606 45Z", shade(p, 42, 189, "#ffbda6", "#f49194", "#c97b9d"))
  ink(p, "M327 136Q343 144 361 137M616 136Q630 143 641 133", "transparent", "#ffdf8c", 5)

  panel(p, 695, 60, 51, 56, 8, "#aa7b79")
  panel(p, 701, 66, 39, 44, 6, "#fbeac0")
  oval(p, 720, 92, 9, 9, "#db8d90")
  for (const [dx,dy] of [[-7,-11],[0,-15],[7,-11]]) oval(p, 720 + dx, 92 + dy, 3, 3.5, "#db8d90")

  oval(p, 475, 421, 337, 102, "#92546524")
  oval(p, 473, 410, 338, 101, "#c36d77")
  oval(p, 473, 408, 327, 93, "#fff1ab")
  oval(p, 473, 408, 312, 85, "#e79a88")
  for (let i = 0; i < 24; i++) {
    const angle = i * Math.PI / 12
    oval(p, 473 + Math.cos(angle) * 296, 408 + Math.sin(angle) * 77, 4, 2, "#ffd6a4")
  }
  oval(p, 473, 408, 276, 67, "#eea796")
  oval(p, 188, 250, 132, 23, "#9a6a631f")
  panel(p, 73, 155, 226, 87, 23, shade(p, 148, 242, "#b8e8ce", "#80cdb9", "#548c9d"), "#568e90")
  panel(p, 83, 183, 100, 48, 13, "#97d7c1", "#68afa8")
  panel(p, 184, 183, 100, 48, 13, "#8fd0bb", "#68afa8")
  panel(p, 66, 191, 31, 52, 12, "#9bdac0", "#609f9e")
  panel(p, 278, 191, 30, 52, 12, "#90cdbb", "#609f9e")
  panel(p, 80, 222, 216, 26, 9, "#74b3aa", "#518986")
  for (const x of [94, 275]) panel(p, x, 244, 14, 14, 3, "#936b60")
  ink(p, "M100 190Q112 166 138 174L153 205Q130 217 104 210Z", shade(p, 170, 210, "#fff1a9", "#ffc18d", "#eb8f94"), "#bf8791", 2)
  ink(p, "M236 190Q255 166 273 180L270 211Q252 220 226 204Z", "#c6a8e6", "#9c8ab8", 2)

  oval(p, 866, 266, 50, 10, "#a7786a33")
  ink(p, "M846 220H888L879 258H856Z", shade(p, 224, 261, "#ffce9e", "#df947b", "#ab6579"), "#ac7280", 2)
  ink(p, "M865 223Q850 165 823 179Q830 202 865 223Q878 167 902 179Q890 210 865 223Q860 173 868 158Q884 165 865 223Z",
    shade(p, 159, 225, "#a6dc9a", "#77bc99", "#508e87"), "#5c987d", 2)

  ink(p, "M867 300V282C867 247 921 247 921 282V300Z", "#986575", "#ecae87", 5)
  ink(p, "M874 299V282C874 256 914 256 914 282V299Z", "#503d57")
  oval(p, 895, 301, 27, 4, "#774c61")
  cheese(p, 316, 412, .68, -.17)
  cheese(p, 806, 470, .63, .24)
  cheese(p, 139, 348, .69, -.22)
}

function furniture(p: Pen, prop: "chair" | "table" | "box" | "slipper", time: number, plan: ChasePlan | null) {
  const act = plan?.acts.find(item => time >= item.at && time <= item.at + beats.gagLength)
  const age = act ? time - act.at : -1
  p.save()
  if (prop === "box") {
    const hit = act?.gag === "box" ? arc(age, .95, 1.12) : 0
    p.translate(room.box.x + Math.sin(age * 24) * hit * 11, room.box.y - hit * 9)
    p.rotate(Math.sin(age * 20) * hit * .16)
    oval(p, 0, 7, 46, 12, "#88495a2b")
    ink(p, "M-42 -1V-41L0 -28 42 -44V-5L0 11Z", shade(p, -45, 12, "#ffdeab", "#e9aa78", "#b97a62"), "#a26c60", 2)
    ink(p, "M0 -28 42 -44 25 -58 -11 -44Z", "#b47c68")
    ink(p, "M-42 -41 -48 -61 -14 -53 0 -28ZM0 -28 17 -51 51 -57 42 -44Z", "#ffdcab", "#af7c67", 2)
    ink(p, "M-15 -12 -5 -15 -12 -21M-5 -15 -21 -14", "transparent", "#ad7667", 2.6)
  } else if (prop === "slipper") {
    const hit = act?.gag === "slipper" ? arc(age, .96, .91) : 0
    p.translate(room.slipper.x + hit * 63, room.slipper.y - hit * 62)
    p.rotate(-.16 + hit * 1.15)
    oval(p, 0, 7, 33, 7, "#91506328")
    ink(p, "M-35 1Q-28 -12 -15 -15Q-1 -21 12 -11Q35 -12 35 0Q30 10 3 8Q-23 13 -35 1Z", "#a59ce7", "#76658c", 2)
    ink(p, "M-31 2Q-26 -19 -9 -20Q10 -21 14 -9Q1 -10 -4 5Z", "#d5b4ef", "#987eb4", 1.8)
  } else if (prop === "chair") {
    const tip = act?.gag === "ambush" ? arc(age, 1.17, .8) * .16 : 0
    p.translate(704, 321)
    p.rotate(tip)
    oval(p, 0, 5, 48, 10, "#9a5b5828")
    for (const x of [-27, 22]) panel(p, x, -22, 9, 31, 4, "#a06c60")
    for (const x of [-32, 23]) panel(p, x, -72, 8, 53, 4, "#a77667")
    panel(p, -36, -75, 69, 33, 8, shade(p, -75, -38, "#ffdb96", "#dcab7b", "#ac7765"), "#9a685b")
    panel(p, -42, -30, 84, 22, 9, "#efbf8b", "#a57464")
  } else {
    p.translate(room.table.x, room.table.y)
    oval(p, 0, 40, 87, 20, "#af5a5e31")
    for (const x of [-63, 57]) panel(p, x, -2, 11, 46, 5, "#ac7466")
    oval(p, 0, -7, 88, 26, "#ac786b")
    oval(p, 0, -13, 90, 26, shade(p, -38, 13, "#ffedbe", "#ffd79a", "#dba077"))
    oval(p, -11, -18, 70, 16, "#ffe3ab")
    oval(p, -32, -19, 24, 9, "#dd9d9c")
    oval(p, -32, -22, 21, 7, "#fff2c8")
    cheese(p, -36, -23, .57)
    cheese(p, -24, -24, .46, .38)
    const hit = act?.gag === "table" ? arc(age, 2, .65) : 0
    cheese(p, 42 + hit * 26, -26 - hit * 23, .6, hit * 1.1)
  }
  p.restore()
}

function drawMouse(p: Pen, at: ReturnType<typeof sampleMouse>, index: number, size: number, time: number) {
  const fur = mouseColors[index % mouseColors.length]
  const accent = accents[index % accents.length]
  const stride = at.stride
  oval(p, at.point.x, at.point.y + 2, 20 * size, 5 * size, "#75435532")
  p.save()
  p.translate(at.point.x, at.point.y - at.lift - Math.abs(stride) * (at.alarm ? 3 : 1))
  p.scale(at.facing * size * (1 + at.sprint * .13), size * (1 - at.sprint * .08))
  p.rotate(at.lift ? -.14 - at.sprint * .22 : stride * .07)
  p.beginPath()
  p.moveTo(-13, -8)
  p.bezierCurveTo(-30, -5, -30, -26 - stride * 6, -38, -20 + stride * 4)
  p.strokeStyle = "#aa758b"
  p.lineWidth = 3
  p.lineCap = "round"
  p.stroke()
  for (const side of [-1, 1]) {
    oval(p, -9 + side * stride * 9, -1 - Math.max(0, stride * side) * 4, 6, 2.9, "#7b6283")
  }
  ink(p, "M-18 -8C-22 -23 -3 -32 11 -20Q20 -17 16 -7Q7 4 -10 0Z", shade(p, -28, 1, "#fff3e8", fur, "#8d799a"), edge, 1.6)
  oval(p, -12, -25, 10, 10, fur)
  oval(p, -13, -26, 9.5, 9.5, glow(p, -13, -25, 12, "#ffd5cd", "#eaa5b8", "#a67799"))
  ink(p, "M-7 -22C-9 -33 5 -37 14 -30Q24 -23 25 -15Q20 -6 6 -9Q-5 -10 -7 -22Z", shade(p, -33, -7, "#fff0d9", fur, "#a17eaa"), edge, 1.6)
  oval(p, 2, -33, 10, 11, fur)
  oval(p, 2, -33, 7, 7.5, "#f2b8c8")
  oval(p, 3, -34, 3, 3.4, "#fbcdd3")
  oval(p, 23, -16, 4.3, 3.6, "#d4839c")
  oval(p, 13, -21, 2.5, (time + index * .68) % 4.1 < .1 ? .65 : at.alarm ? 4.7 : 3.8, "#45344f")
  oval(p, 13.5, -22.5, .9, .9, "#fff9e5")
  oval(p, 11, -15, 4, 2.4, "#ef9fa8")
  ink(p, "M16 -12Q19 -9 22 -13", "transparent", edge, 1.2)
  if (at.tease) oval(p, 21, -10, 2.5, 3, "#fa88a4")
  ink(p, "M-5 -11Q2 -8 9 -8L4 -4 -5 -6Z", accent, edge, 1)
  if (at.tease) {
    p.beginPath()
    p.moveTo(-2, -9)
    p.quadraticCurveTo(11, -15 - stride * 3, 15, -21)
    p.strokeStyle = fur
    p.lineWidth = 4
    p.stroke()
  }
  p.restore()
}

function drawCat(p: Pen, pose: ReturnType<typeof sampleCat>, time: number) {
  const sleeping = pose.action === "sleep"
  const running = pose.action === "run" || pose.action === "tumble"
  const pounce = pose.action === "pounce"
  const skidding = pose.action === "skid"
  const stalking = pose.action === "stalk" || pose.action === "windup"
  const holding = pose.action === "hold"
  const stretch = pounce ? 1.19 : skidding ? 1.06 + .14 * pose.slideForce : 1 + pose.load * .15
  const crouch = sleeping ? .68 : stalking ? .76 - pose.load * .21 : skidding ? .61 + .18 * (1 - pose.slideForce) : 1 - pose.impact * .2
  const cycle = Math.sin(time * (running ? 24 : 5.2))
  oval(p, pose.x, pose.y + 7, 73 - pose.lift * .2, 14, "#7e49533e")
  p.save()
  p.translate(pose.x, pose.y - pose.lift - (running ? Math.abs(cycle) * 5 : 0))
  p.scale(pose.facing * stretch * .94, crouch * .94)
  p.rotate(pose.spin + (pounce ? -.11 : 0))
  const coat = shade(p, -82, 2, "#ffe0aa", "#f6ae75", "#c87d68")
  const tailWave = Math.sin(time * (pose.load > .1 ? 25 : stalking ? 14 : 5)) * (16 + pose.load * 11)
  p.beginPath()
  p.moveTo(-45, -21)
  p.bezierCurveTo(-91, -13, -99, -65 - tailWave, -70, -75 + tailWave)
  p.strokeStyle = edge
  p.lineWidth = 16
  p.lineCap = "round"
  p.stroke()
  p.strokeStyle = "#e29a74"
  p.lineWidth = 12
  p.stroke()
  if (!sleeping) {
    for (const [i, base] of [-41, -19, 18, 39].entries()) {
      const swing = Math.sin(time * (running ? 24 : 6) + i * 1.8)
      const pawX = base + (skidding ? (i >= 2 ? 38 : -17) : pounce && i >= 2 ? 31 : holding ? 24 : swing * (running ? 22 : 8))
      const pawY = skidding ? 5 : (pounce ? -9 : 4) - Math.max(0, swing) * (running ? 13 : 4)
      p.beginPath()
      p.moveTo(base, -24)
      p.quadraticCurveTo((base + pawX) / 2 - 6, -9, pawX, pawY)
      p.strokeStyle = edge
      p.lineWidth = 18
      p.stroke()
      p.strokeStyle = i % 2 ? "#efae83" : "#ce8a78"
      p.lineWidth = 14
      p.stroke()
      oval(p, pawX + 3, pawY, 10, 5.7, "#ffd9a7")
    }
  }
  ink(p, "M-60 -19C-59 -45 -37 -58 -4 -52Q28 -54 49 -31Q57 -13 37 -5Q-6 12 -49 -5Q-61 -8 -60 -19Z", coat, edge, 2.7)
  ink(p, "M-40 -43Q-32 -35 -32 -30M-24 -47Q-14 -42 -13 -37M-7 -48Q2 -45 6 -40", "transparent", "#cc856d", 4)
  oval(p, -2, -7, 29, 8, "#ffe3b4")
  const headY = sleeping ? 10 + Math.sin(time * 2.4) * 2 : stalking ? 2 : -5
  p.translate(29, headY)
  ink(p, "M-31 -53Q-40 -78 -32 -90Q-23 -94 -10 -74Q5 -77 19 -72Q31 -96 37 -90Q46 -83 35 -55C52 -39 44 -16 27 -11Q6 -4 -16 -12Q-38 -18 -40 -34Q-42 -45 -31 -53Z", coat, edge, 2.6)
  ink(p, "M-29 -68 -29 -83 -18 -72ZM25 -70 35 -83 33 -65Z", "#ee9bb0")
  oval(p, 17, -26, 21, 11, "#fff2ce")
  oval(p, -9, -27, 13, 9, "#ffe2b4")
  for (const eyeX of [-10, 22]) {
    if (sleeping || (time % 3.26 < .09 && !pounce)) {
      ink(p, `M${eyeX - 8} -42q8 8 16 0`, "transparent", edge, 2.5)
    } else {
      oval(p, eyeX, -45, 10.5, pose.action === "listen" || skidding ? 15 : 11.5, "#fffae8")
      oval(p, eyeX + 3.8, -44, pounce ? 3 : 4.5, 7.2, "#40304d")
      oval(p, eyeX + 4.8, -47.5, 1.5, 1.7, "#fff")
    }
  }
  ink(p, "M7 -34Q13 -38 20 -33Q18 -28 13 -27Z", "#bd6e83", edge, 1.1)
  ink(p, "M13 -27Q17 -17 27 -23M13 -27Q9 -18 3 -23", "transparent", edge, 1.5)
  if (skidding) oval(p, 20, -22, 4.5, 4.9, "#734953")
  if (pose.action === "tease") oval(p, 22, -22, 6, 2.8, "#ec97ad")
  for (const side of [-1, 1]) {
    p.save()
    p.translate(side < 0 ? -13 : 32, -27)
    p.scale(side, 1)
    ink(p, "M0 0 12 -4M1 5 13 4", "transparent", "#815669", 1.35)
    p.restore()
  }
  p.restore()

  if (sleeping) {
    p.font = "800 22px system-ui"
    p.fillStyle = "#775f92"
    for (let i = 0; i < 3; i++) {
      const age = (time / 2 + i / 3) % 1
      p.globalAlpha = 1 - age
      p.fillText("z", pose.x + 62 + age * 54, pose.y - 58 - age * 56)
    }
    p.globalAlpha = 1
  }
}

function dust(p: Pen, x: number, y: number, time: number, energy: number, facing: number) {
  for (let i = 0; i < 10; i++) {
    const age = (time * 2 + i / 10) % 1
    const spread = (i % 2 ? 1 : -1) * energy * 36
    p.globalAlpha = energy * (1 - age) * .65
    oval(p, x + spread * age - facing * age * 76, y - (age * 18 + i % 4 * 3), (3 + age * 7) * energy, (2 + age * 4) * energy, "#fff0ce")
  }
  p.globalAlpha = 1
}

function speedMarks(p: Pen, x: number, y: number, facing: number, amount: number, size: number) {
  if (amount <= .02) return
  p.save()
  p.translate(x, y)
  p.scale(facing * size, size)
  p.strokeStyle = "#fff6cf"
  p.globalAlpha = amount * .74
  p.lineCap = "round"
  for (let i = 0; i < 5; i++) {
    const start = -31 - i % 2 * 14
    p.lineWidth = i === 2 ? 3.5 : 2
    p.beginPath()
    p.moveTo(start - (16 + i * 4) * amount, -30 + i * 9)
    p.lineTo(start, -32 + i * 9)
    p.stroke()
  }
  p.restore()
}

function skidDust(p: Pen, age: number, cat: ReturnType<typeof sampleCat>) {
  if (age < 0 || age > 1.28) return
  p.save()
  const fade = 1 - Math.min(1, age / 1.28)
  if (age < .67) {
    p.globalAlpha = .52 * (1 - age / .67)
    p.strokeStyle = "#fff1b9"
    p.lineWidth = 4.5 - age * 4
    p.beginPath()
    p.ellipse(missLanding.x + 31, missLanding.y + 4, 27 + age * 102, 6 + age * 39, 0, 0, Math.PI * 2)
    p.stroke()
  }

  const track = age >= finale.skidEnd - finale.miss ? 98 : Math.max(0, cat.x - missLanding.x)
  p.strokeStyle = "#ab605f"
  p.lineCap = "round"
  p.lineWidth = 3
  p.globalAlpha = fade * .55
  for (const y of [-6, 5]) {
    p.beginPath()
    p.moveTo(missLanding.x + 12, missLanding.y + y)
    p.quadraticCurveTo(missLanding.x + track * .5, missLanding.y + y + 13, missLanding.x + track + 17, missLanding.y + y + 14)
    p.stroke()
  }
  for (let i = 0; i < 25; i++) {
    const drift = age * (42 + (i % 7) * 12)
    const along = Math.min(1, age * 2.2) * (i % 4) * 24
    const x = missLanding.x + 18 + along + Math.cos(i * 2.4) * (8 + drift)
    const y = missLanding.y - Math.sin(age * Math.PI * .72) * (12 + i % 5 * 7) + Math.sin(i * 2.4) * (6 + drift * .22)
    const radius = 3.2 + age * 9 + i % 4
    p.globalAlpha = fade * (i % 3 === 0 ? .82 : .5)
    oval(p, x, y, radius, radius * .64, i % 3 === 0 ? "#fff8d7" : "#f7cd9e")
  }
  p.restore()
}

export function catMousePainter(p: Pen, roster: number[], names: string[]) {
  const homes = mouseHomes(roster.length)
  const drawNames = movingNameTags(p, names, { connectors: false })
  const size = roster.length > 28 ? .69 : roster.length > 16 ? .76 : .91
  return (plan: ChasePlan | null, time: number, celebration = 0) => {
    // The ready screen loops independently of the selected round.
    time = plan ? time : time % 60
    const cat = sampleCat(time, plan)
    const revealed = !!plan && time >= plan.revealAt
    const finaleTime = plan ? time - plan.final : -1
    const catImpact = cat.impact * Math.sin(time * 43) * 7
    const mice = homes.map((home, index) => sampleMouse(home, index, time, plan))
    const act = plan?.acts.find(item => time >= item.at && time < item.at + beats.gagLength)
    const targetIndex = plan ? finaleTime >= 0 ? plan.target : act?.decoy : undefined
    const mouse = targetIndex === undefined ? undefined : mice[targetIndex]
    const tension = finaleTime >= 0
      ? ease((finaleTime - finale.windup + .35) / .75) * (1 - ease((finaleTime - finale.catch) / 1.3))
      : act ? arc(time, act.at + .25, 2.55) * .78 : 0
    const focus = plan ? ease((time - plan.catchAt - .55) / 2) : 0
    const notice = plan ? arc(time, beats.notice, 1.25) : 0
    const zoom = 1 + focus * .073 + notice * .037 + tension * .12
    const target = mouse ? { x: mouse.point.x, y: mouse.point.y - mouse.lift } : room.sofa
    const camera = frameChase(zoom, cat, target, Math.max(tension, focus * .75, notice * .6))
    const offsetX = camera.x + catImpact
    const offsetY = camera.y
    const tags: Parameters<typeof drawNames>[0] = []
    const entities: { depth: number; draw: () => void }[] = [
      { depth: room.table.y + 13, draw: () => furniture(p, "table", time, plan) },
      { depth: 326, draw: () => furniture(p, "chair", time, plan) },
      { depth: room.box.y + 10, draw: () => furniture(p, "box", time, plan) },
      { depth: room.slipper.y + 8, draw: () => furniture(p, "slipper", time, plan) },
      { depth: cat.y, draw: () => {
        if (cat.action === "run" || cat.impact > .04) dust(p, cat.x, cat.y, time, Math.max(cat.impact, cat.action === "run" ? .42 : 0), cat.facing)
        speedMarks(p, cat.x, cat.y - cat.lift, cat.facing, cat.lift > 0 && cat.action === "pounce" ? Math.min(1, cat.lift / 62) : cat.slideForce, 1.4)
        drawCat(p, cat, time + celebration)
        skidDust(p, finaleTime - finale.miss, cat)
      } },
    ]

    for (const [index, mouse] of mice.entries()) {
      if (mouse.hidden) continue
      const scale = mouse.caught ? size + focus * .75 : size
      const highlighted = index === targetIndex && (tension > .16 || mouse.caught)
      const x = mouse.point.x * zoom + offsetX
      const y = (mouse.point.y - mouse.lift) * zoom + offsetY
      if (x >= 0 && x <= 960 && y >= 0 && y <= 540) {
        tags.push({ index, x, y, scale: scale * zoom, priority: highlighted || mouse.tease, highlighted })
      }
      entities.push({ depth: mouse.point.y + (mouse.caught ? 4 : 0), draw: () => {
        if (mouse.alarm && index % 4 === 0) dust(p, mouse.point.x, mouse.point.y, time, .22, mouse.facing)
        if (highlighted) {
          const centerY = mouse.point.y - mouse.lift - 15
          const radius = mouse.caught ? 62 : 46
          oval(p, mouse.point.x, centerY, radius, radius * .76, glow(p, mouse.point.x, centerY, radius, "#fff7c8d9", "#fff2a36e", "#ffec9a00"))
        }
        speedMarks(p, mouse.point.x, mouse.point.y - mouse.lift, mouse.facing, mouse.sprint, scale)
        drawMouse(p, mouse, roster[index], scale, time)
      } })
    }

    p.save()
    p.translate(offsetX, offsetY)
    p.scale(zoom, zoom)
    livingRoom(p, time)
    entities.sort((a, b) => a.depth - b.depth).forEach(entity => entity.draw())
    if (revealed) {
      const spread = ease(celebration / 1.2)
      for (let i = 0; i < 42; i++) {
        const angle = i * 2.4
        const distance = (i % 9 * 8 + 48) * (1 + 1.7 * spread)
        oval(p, 480 + Math.cos(angle) * distance, 310 + Math.sin(angle) * distance + celebration ** 2 * 20, 3 + i % 4, 2.6, accents[i % accents.length])
      }
    }
    p.restore()
    drawNames(tags)
  }
}

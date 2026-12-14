import { glow, ink, shade } from "../cartoon-art"
import { frameChase } from "../chase-camera"
import { movingNameTags } from "../moving-name-tags"
import { ease, mix } from "../round-plan"
import { activeMiss, blend, pasture, pulse, sampleCow, sampleRider, tugBeats, type Point, type Round } from "./round"

type Pen = CanvasRenderingContext2D
type Cow = ReturnType<typeof sampleCow>
type Rider = ReturnType<typeof sampleRider>
const edge = "#644452"
const sparkColors = ["#ffe993", "#f5a297", "#fff6cb", "#c9e6a2", "#9ddce9"]
const tau = Math.PI * 2
const riderScale = .88

function oval(p: Pen, x: number, y: number, rx: number, ry: number, paint: string | CanvasGradient) {
  p.beginPath()
  p.ellipse(x, y, rx, ry, 0, 0, tau)
  p.fillStyle = paint
  p.fill()
}

function box(p: Pen, x: number, y: number, w: number, h: number, radius: number, paint: string | CanvasGradient) {
  p.beginPath()
  p.roundRect(x, y, w, h, radius)
  p.fillStyle = paint
  p.fill()
}

function stroke(p: Pen, points: readonly Point[], color: string, width: number) {
  const [first, ...rest] = points
  p.beginPath()
  p.moveTo(first.x, first.y)
  for (const point of rest) p.lineTo(point.x, point.y)
  p.strokeStyle = color
  p.lineWidth = width
  p.lineCap = "round"
  p.lineJoin = "round"
  p.stroke()
}

function fence(p: Pen, x: number, y: number, count: number, scale: number, bend = 0) {
  p.save()
  p.translate(x, y)
  p.scale(scale, scale)
  for (let i = 0; i < count - 1; i++) {
    const post = i * 57
    for (const offset of [-31, -15]) {
      stroke(p, [{ x: post, y: offset }, { x: post + 58, y: offset + 3 + Math.sin(i) * 2 }], "#915e55", 7)
      stroke(p, [{ x: post, y: offset - 1.5 }, { x: post + 58, y: offset + 1 + Math.sin(i) * 2 }], "#e1ab78", 3)
    }
  }
  for (let i = 0; i < count; i++) {
    p.save()
    p.translate(i * 57, 0)
    p.rotate(i === count - 1 ? bend : 0)
    ink(p, "M-4 2L-6 -43 -1 -49 5 -44 5 2Z", shade(p, -48, 3, "#f6c792", "#bb835f", "#865953"), "#835e58", 1.2)
    oval(p, 0, -29, 1.5, 1.5, "#735451")
    p.restore()
  }
  p.restore()
}

function cactus(p: Pen, x: number, y: number, scale: number) {
  p.save()
  p.translate(x, y)
  p.scale(scale, scale)
  oval(p, 1, 2, 23, 6, "#7f775534")
  ink(p, "M-7 0V-34C-28 -36 -26 -52 -26 -59Q-24 -68 -16 -63Q-12 -60 -13 -51Q-11 -47 -7 -46V-73Q-4 -89 8 -85Q16 -81 16 -69V-27Q26 -28 27 -42Q27 -52 36 -52Q44 -48 42 -39Q41 -17 16 -15V0Z",
    shade(p, -86, 0, "#b7d78b", "#75ad7b", "#488978"), "#548473", 1.4)
  ink(p, "M1 -70Q7 -82 10 -72M-1 -65V-28", "transparent", "#c5dd9f", 2.4)
  p.restore()
}

function landscape(p: Pen, time: number) {
  p.fillStyle = shade(p, -20, 318, "#9adbea", "#d9eed0", "#fff2b9")
  p.fillRect(-35, -30, 1030, 600)
  oval(p, 791, 83, 48, 48, "#fff4aa")
  for (let i = 0; i < 5; i++) {
    const x = (i * 219 + time * 5) % 1130 - 75
    const y = 45 + i % 3 * 33
    oval(p, x, y, 55, 14, "#fff9dfc9")
    oval(p, x - 16, y - 8, 28, 15, "#fff9dfe0")
  }
  ink(p, "M-40 259V195L71 151 102 118 177 114 204 103 273 106 287 117 323 119 343 166 465 189 527 148 547 116 652 113 667 122 708 125 744 194 810 184 853 149 934 142 1000 169V260Z",
    shade(p, 109, 258, "#e7af95", "#dba291", "#aaa4a0"))
  ink(p, "M65 160L119 135 183 133 206 115 273 116 294 137 320 138 340 167 298 158 250 154 208 158 175 174 84 178ZM544 142L562 126 642 124 662 136 701 138 716 165 663 153 613 158 568 170 526 171Z", "#f4c7a1ad")
  ink(p, "M-35 242Q96 193 236 240T493 226Q590 187 746 229T993 216V571H-35Z",
    shade(p, 210, 540, "#b1d18e", "#b8cf83", "#e5c58f"))
  ink(p, "M-34 424Q159 383 308 414Q483 447 617 391Q831 341 992 384V550H-34Z",
    shade(p, 375, 550, "#e6cc9a", "#f0d49e", "#dbb283"))
  ink(p, "M-24 453Q153 404 312 445Q479 489 627 427Q845 366 988 411", "transparent", "#fae4ad80", 7)
  fence(p, 58, 263, 15, 1)
  cactus(p, 62, 280, .58)
  cactus(p, 934, 279, .64)
  box(p, 118, 218, 88, 60, 5, "#d6816a")
  ink(p, "M107 221L128 188 181 181 220 218 208 225 121 230Z", "#a46065", "#845463", 2)
  box(p, 143, 240, 33, 38, 4, "#f3c193")
  ink(p, "M146 243L175 275M175 243L146 275", "transparent", "#a87464", 2)

  for (let i = 0; i < 59; i++) {
    const x = (i * 139 + 24) % 956
    const y = 271 + i * 89 % 265
    const sway = Math.sin(time * 1.8 + i) * 3
    oval(p, x, y, 3 + i % 4, 1.7, i % 4 ? "#818f6151" : "#ba895a66")
    if (i % 3 === 0) {
      stroke(p, [{ x: x - 3, y: y - 5 }, { x, y }, { x: x + sway, y: y - 9 }], "#87a469", 1.8)
      if (i % 9 === 0) oval(p, x + sway, y - 10, 2.2, 1.8, "#f9d591")
    }
  }
  cactus(p, 819, 514, 1.02)
  cactus(p, 41, 521, 1.12)
  for (const [x, y] of [[851, 525], [97, 481], [118, 505], [933, 486]]) {
    oval(p, x, y, 18, 6, "#8a6b5b31")
    p.save(); p.translate(x, y)
    ink(p, "M-12 2Q-15 -1 -8 -9Q0 -15 10 -7L15 2Q11 6 -12 2Z", shade(p, -12, 6, "#e7bea0", "#bb9d88", "#9b7c78"))
    p.restore()
  }
}

function drawCow(p: Pen, cow: Cow, scale: number) {
  const { point, facing, step, breed, lift, graze, braced } = cow
  const bob = Math.abs(step) * (1 + cow.alarm * 4) * (1 - braced * .7)
  oval(p, point.x, point.y + 4, 31 * scale, 7 * scale, "#77584e30")
  p.save()
  p.translate(point.x, point.y - lift - bob)
  p.scale(facing * scale, scale)
  p.rotate(cow.roll - lift * .0028)
  const fur = shade(p, -54, 1, "#ffedce", breed.coat, "#a57980")
  p.beginPath()
  p.moveTo(-27, -18)
  p.quadraticCurveTo(-44, -13 + step * 8, -43, -1 - step * 8)
  p.strokeStyle = breed.accent
  p.lineWidth = 3
  p.stroke()
  oval(p, -43, -2 - step * 8, 3.5, 4.8, breed.accent)
  for (let i = 0; i < 4; i++) {
    const x = i < 2 ? -21 + i * 7 : 12 + (i - 2) * 8
    const foot = step * (i % 2 ? 1 : -1) * (4 + cow.alarm * 8) * (1 - braced)
    stroke(p, [{ x, y: -13 }, { x: x + foot * .4, y: -6 }, { x: x + foot, y: Math.min(0, foot * -.42) }], i % 2 ? breed.coat : breed.accent, 6)
    oval(p, x + foot + 1, Math.min(0, foot * -.42), 4.9, 2.7, "#65505f")
  }
  if (breed.trait === "hump") ink(p, "M-4 -27Q0 -51 14 -41L29 -22Z", fur, edge, 1.6)
  ink(p, "M-31 -16Q-36 -34 -17 -37Q-1 -42 14 -33Q32 -31 30 -15Q28 -3 8 -3H-15Q-30 -3 -31 -16Z", fur, edge, 1.8)
  if (breed.trait === "spots") {
    ink(p, "M-21 -36Q-7 -38 -9 -28Q-3 -17 -14 -16Q-24 -17 -28 -25Z", breed.accent)
    ink(p, "M1 -12Q2 -23 14 -23Q24 -20 20 -10Q12 -4 1 -12Z", breed.accent)
  }
  if (breed.trait === "shaggy") {
    ink(p, "M-29 -25Q-19 -9 -17 -16Q-13 -4 -8 -10Q-4 0 2 -9Q13 -4 23 -12L27 -22Z", "#c78468")
  }
  p.translate(23, -21 + graze * 10)
  p.rotate(graze * .37 + Math.sin(step * 4) * braced * .18)
  const horn = breed.trait === "shaggy" ? 19 : breed.trait === "calf" ? 6 : 11
  ink(p, `M-10 -13Q-22 ${-horn - 9} -19 ${-horn - 18}Q-12 -24 -7 -20M6 -18Q15 -22 17 ${-horn - 16}Q24 ${-horn - 17} 22 -19Q16 -11 8 -11Z`,
    "#ffe5b6", "#966f69", 1.3)
  oval(p, -13, -11, 8.5, breed.trait === "hump" ? 5.5 : 4.2, breed.accent)
  oval(p, 11, -12, 8.7, 4.2, breed.accent)
  ink(p, "M-13 -7Q-15 -24 1 -24Q13 -24 17 -10L17 1Q6 12 -8 6Q-16 3 -13 -7Z", fur, edge, 1.5)
  if (breed.trait === "shaggy") ink(p, "M-13 -14Q-13 -27 2 -26Q16 -28 17 -13L10 -16 5 -9 2 -16 -6 -11Z", breed.accent)
  oval(p, 9, 2, 12, 7.4, "#f7b1a6")
  oval(p, 7, -1, 1.6, 1.4, "#a36372")
  oval(p, 16, 0, 1.6, 1.4, "#a36372")
  oval(p, -3, -11, 2.5, 3.6 + cow.alarm * .8, "#493745")
  oval(p, -2.5, -12.3, .85, .9, "#fffdf1")
  p.restore()
}

function drawHorse(p: Pen, rider: Rider, time: number) {
  const step = Math.sin(time * (6 + rider.gait * 10))
  const bob = Math.abs(step) * rider.gait * 6
  oval(p, rider.x, rider.y + 5, 72, 14, "#714e5d38")
  p.save()
  p.translate(rider.x, rider.y - bob)
  p.rotate(rider.stumble * .17 + rider.flank * .065 - rider.plant * .13 + rider.skid * .09)
  const hide = shade(p, -85, 8, "#f5c59e", "#cc8b71", "#905c69")
  p.beginPath()
  p.moveTo(-49, -43)
  p.bezierCurveTo(-91, -53, -82, -18, -97, -22 - step * 12)
  p.strokeStyle = "#754f62"
  p.lineWidth = 12
  p.lineCap = "round"
  p.stroke()
  for (let i = 0; i < 4; i++) {
    const x = [-42, -28, 25, 41][i]
    const gait = Math.sin(time * 18 + i * 1.65) * rider.gait
    const foot = x + gait * 25 + rider.brace * (i < 2 ? -10 : 9) + rider.stumble * 15 + rider.skid * (i < 2 ? -25 : 29)
    const y = 3 - Math.max(0, gait * 15) - (i >= 2 ? rider.stumble * 12 : 0)
    stroke(p, [{ x, y: -36 }, { x: (foot + x) / 2 - 8, y: -14 }, { x: foot, y }], i % 2 ? "#bc7b71" : "#97677a", 10)
    oval(p, foot + 1, y, 7, 4, "#604c62")
  }

  ink(p, "M-59 -39Q-61 -68 -31 -67Q-15 -70 9 -60Q34 -79 49 -67L55 -39Q34 -20 9 -24Q-18 -18 -41 -23Q-56 -23 -59 -39Z", hide, edge, 2.3)
  ink(p, "M-23 -63Q0 -74 26 -61L20 -34Q2 -31 -19 -35Z", "#65969c", "#557380", 2)
  ink(p, "M-22 -60Q-25 -69 -15 -71L11 -70Q21 -78 28 -70L27 -59Z", "#795369", "#5b4556", 2)
  ink(p, "M-8 -51Q3 -40 5 -30", "transparent", "#f7d2a1", 2.4)
  oval(p, 5, -27, 7, 7, "#d9b889")
  oval(p, 5, -28, 4.3, 4.3, "#92636c")

  const nod = step * rider.gait * .14 + rider.stumble * .28
  p.translate(46, -58)
  p.rotate(nod)
  ink(p, "M-21 18Q-23 -16 -6 -37Q4 -60 12 -49L13 -32L28 -51Q39 -53 36 -40L28 -25Q41 -23 49 -11L54 5Q47 17 34 12L15 5Q1 29 -14 29Z", hide, edge, 2.2)
  ink(p, "M-19 18Q-29 3 -22 -13Q-17 -25 -8 -36Q-10 -48 -1 -47Q14 -46 18 -36Q6 -33 4 -25Q-2 -27 -3 -18Q-13 -14 -10 -6Z", "#80566b", edge, 1.6)
  oval(p, 39, 3, 14.5, 8.8, "#ebad9a")
  oval(p, 30, -12, 3.2, 4.7, "#493848")
  oval(p, 30.7, -14, 1, 1.2, "#fff9df")
  oval(p, 45, 1, 2, 1.5, "#7a5364")
  ink(p, "M27 -5Q34 4 50 5M34 -8Q31 -1 32 7", "transparent", "#916875", 2.3)
  p.restore()
}

function riderPose(rider: Rider, time: number) {
  const torso = { x: rider.x - 3 + rider.cast * 25 + rider.drag * 52 - rider.brace * 16 - rider.skid * 13, y: rider.y - 70 - rider.wind * 18 + rider.drag * 64 }
  const hand = {
    x: torso.x + 26 + rider.cast * 41 - rider.brace * 8 + rider.wind * (Math.cos(time * 13) * 8 - 12),
    y: torso.y - 22 - rider.wind * (32 + Math.sin(time * 13) * 5) - rider.look * 27 + rider.brace * 17,
  }
  return { torso, hand }
}

function drawRider(p: Pen, rider: Rider, torso: Point, hand: Point) {
  const tilt = rider.cast * .34 - rider.brace * .34 + rider.drag * .79 + rider.flank * .19 - rider.wind * .16 - rider.skid * .33
  p.save()
  p.translate(torso.x, torso.y)
  p.rotate(tilt)
  stroke(p, [{ x: -4, y: -1 }, { x: 9, y: 17 + rider.drag * 8 }, { x: -3, y: 30 + rider.drag * 14 }], "#5e617e", 11)
  oval(p, 1, 29 + rider.drag * 14, 12, 5.5, "#815469")
  ink(p, "M-15 -8Q-18 -30 -7 -40Q5 -46 16 -37L21 -14Q16 1 -3 3Z", shade(p, -42, 6, "#ffe18d", "#e5b05d", "#b47761"), edge, 2)
  ink(p, "M-9 -42L15 -40 5 -29 -2 -31 -19 -24Z", "#df8994", edge, 1.5)
  oval(p, 3, -50, 18, 18, "#ffc3a2")
  ink(p, "M-13 -54Q-15 -75 2 -74Q18 -76 24 -58L17 -51Q14 -62 9 -62Q3 -53 -9 -55L-9 -47Z", "#875d55")
  oval(p, 7, -51, 2.1, 3.3, "#4e3a4d")
  oval(p, 15, -52, 2.1, 3.3, "#4e3a4d")
  oval(p, 16, -45, 4.3, 2.5, "#eda58f")
  ink(p, rider.brace > .55 ? "M8 -42Q13 -45 17 -42" : "M7 -43Q13 -35 18 -43", "transparent", "#a05f6c", 1.7)
  p.save()
  p.translate(0, -67)
  p.rotate(rider.flank * .48 + rider.drag * .41)
  ink(p, "M-17 0Q-21 -20 -12 -23Q-2 -25 4 -18Q18 -28 21 -11L23 0Z", shade(p, -25, 2, "#efc590", "#bc825a", "#956263"), edge, 1.7)
  ink(p, "M-24 -3Q0 6 25 -5Q36 -9 35 -2Q27 11 2 9Q-22 10 -36 3Q-44 -3 -35 -6Z", "#d8a273", edge, 1.7)
  ink(p, "M-15 -7Q3 -3 21 -9", "transparent", "#8e5f63", 3)
  p.restore()
  p.restore()

  for (const side of [-1, 1]) {
    const shoulder = { x: torso.x + (side === -1 ? -9 : 11), y: torso.y - 32 }
    const reins = { x: rider.x + 32, y: rider.y - 57 }
    const waving = { x: torso.x - 28, y: torso.y - 77 }
    const end = side === -1
      ? rider.brace < .16 ? blend(reins, waving, rider.celebrate) : { x: hand.x - 6, y: hand.y + 5 }
      : hand
    const elbow = { x: (shoulder.x + end.x) / 2 - 7, y: (shoulder.y + end.y) / 2 + (rider.wind > .2 ? -8 : 12) }
    stroke(p, [shoulder, elbow, end], edge, 8)
    stroke(p, [shoulder, elbow, end], "#f8c084", 5.4)
    oval(p, end.x, end.y, 4.4, 4.1, "#ffd1ac")
  }
  if (rider.brace < .16 && rider.celebrate < .2) {
    stroke(p, [{ x: rider.x + 32, y: rider.y - 57 }, { x: rider.x + 68, y: rider.y - 46 }, { x: rider.x + 89, y: rider.y - 53 }], "#875d65", 2.1)
  }
}

function collar(cow: Cow, size: number): Point {
  const bob = Math.abs(cow.step) * (1 + cow.alarm * 4) * (1 - cow.braced * .7)
  return { x: cow.point.x + cow.facing * 16 * size, y: cow.point.y - cow.lift - bob - 24 * size }
}

function drawLasso(p: Pen, source: Point, time: number, round: Round, cows: Cow[], scales: number[]) {
  const escape = activeMiss(round, time)
  const target = escape?.cow ?? round.target
  const start = escape?.spin ?? round.spin
  const toss = escape?.toss ?? round.toss
  const land = escape?.land ?? round.land
  const release = escape?.release
  if (time < start || (escape && time >= escape.end)) return

  const bull = collar(cows[target], scales[target])
  const sail = time < land
  const flying = time >= toss && sail
  const windTime = Math.min(time, toss) - start
  const angle = windTime * 5.7 + windTime ** 2 * 3.6 + Math.max(0, time - toss) * 4.2
  let ringHand = source
  if (flying) {
    const launch = sampleRider(toss, round)
    ringHand = worldHand(launch, riderPose(launch, toss).hand)
  }
  const ringStart = { x: ringHand.x + 8 + Math.cos(angle) * 11, y: ringHand.y - 19 + Math.sin(angle) * 5 }
  let end: Point = ringStart
  let width = mix(15, 43, (time - start) / 1.4)
  let height = 11 + Math.abs(Math.sin(angle)) * 8
  let tilt = Math.sin(angle) * .4
  let slack = 13

  if (flying) {
    const length = (time - toss) / (land - toss)
    const aim = escape?.kind === "fence" ? { x: 780, y: 252 } : bull
    end = blend(ringStart, aim, length)
    end.y -= 91 * Math.sin(Math.PI * length)
    width = mix(43, 29, length) + Math.sin(Math.PI * length) * 19
    height = 14 + Math.sin(Math.PI * length) * 13
    tilt = -.28 + length * .87
    slack = -44 * Math.sin(Math.PI * length)
  } else if (!sail) {
    width = mix(31, 15, (time - land) / .36)
    height = mix(13, 22 * scales[target], (time - land) / .36)
    tilt = -.23
    end = bull
    slack = 3 + Math.sin(time * 41) * (time < round.hold ? 5 : 1.5)
    if (escape && escape.kind !== "slip") {
      end = escape.kind === "fence"
        ? { x: 780, y: 252 + Math.sin(time * 31) * pulse(time, land, 1.35) * 8 }
        : { x: mix(bull.x - 24, 763, (time - land) / .45), y: mix(bull.y, 377, (time - land) / .48) }
      height = escape.kind === "fence" ? 14 : 6
      slack = escape.kind === "fence" ? Math.sin(time * 26) * 11 : 22
    }
    if (escape && release !== undefined && time >= release) {
      const recoil = (time - release) / Math.max(.01, escape.end - release)
      end = blend(end, { x: source.x + 28, y: source.y + 8 }, recoil)
      end.y += 34 * Math.sin(Math.PI * recoil)
      width = mix(width, 10, recoil)
      height = mix(height, 6, recoil)
      slack = 26 + Math.sin(time * 28) * 9
    }
  }

  p.save()
  p.lineCap = "round"
  if (sail) {
    const progress = (time - toss) / (land - toss)
    p.globalAlpha = flying ? .3 * Math.sin(progress * Math.PI) : .25 * ease(windTime / .8)
    p.beginPath()
    p.ellipse(end.x - (flying ? 17 : 0), end.y + 4, width + 7, height + 5, tilt, angle, angle + Math.PI * .91)
    p.lineWidth = 5.5
    p.strokeStyle = "#fff3c3"
    p.stroke()
    p.globalAlpha = 1
  }
  p.beginPath()
  p.moveTo(source.x, source.y)
  p.bezierCurveTo(mix(source.x, end.x, .27), source.y + slack, mix(source.x, end.x, .76), end.y + slack, end.x - width * .65, end.y)
  p.strokeStyle = "#845a4e"
  p.lineWidth = flying ? 7.4 : 6.8
  p.stroke()
  p.strokeStyle = "#f4d399"
  p.lineWidth = flying ? 4.1 : 3.5
  p.stroke()
  p.beginPath()
  p.ellipse(end.x, end.y, width, height, tilt, 0, tau)
  p.strokeStyle = "#8a5e4f"
  p.lineWidth = flying ? 8 : 6.1
  p.stroke()
  p.strokeStyle = "#f7db9e"
  p.lineWidth = flying ? 4.6 : 3.4
  p.stroke()
  p.restore()
}

function trail(p: Pen, x: number, y: number, time: number, force: number, facing: number) {
  if (force < .08) return
  p.save()
  for (let i = 0; i < 11; i++) {
    const age = (time * 2.7 + i * .14) % 1
    p.globalAlpha = (1 - age) * Math.min(1, force) * .63
    const radius = 2.7 + age * (8 + i % 4)
    oval(p, x - age * (49 + i * 5) * facing, y - age * 19 + Math.sin(i * 4) * 7, radius, radius * .61, "#f6e0b3")
  }
  p.restore()
}

function worldHand(rider: Rider, hand: Point): Point {
  return { x: rider.x + (hand.x - rider.x) * riderScale, y: rider.y + (hand.y - rider.y) * riderScale }
}

function skidDust(p: Pen, x: number, y: number, age: number) {
  if (age < 0 || age > 1.5) return
  const fade = 1 - age / 1.5
  p.save()
  for (let i = 0; i < 25; i++) {
    const progress = Math.min(1, age * (1.0 + i % 4 * .22))
    const spread = progress * (27 + (i % 8) * 7)
    const px = x - progress * (36 + i * 3) + Math.cos(i * 2.4) * spread
    const py = y + Math.sin(i * 2.4) * spread * .34 - progress * (8 + (i % 5) * 7)
    const radius = 4 + (i % 3) * 2 + progress * 13
    p.globalAlpha = fade * (i % 4 === 0 ? .75 : .48)
    oval(p, px, py, radius, radius * .56, i % 2 ? "#edcd97" : "#fff0c4")
  }
  p.restore()
}

export function lassoPainter(p: Pen, roster: number[], names: string[]) {
  const homes = pasture(roster.length)
  const paintNames = movingNameTags(p, names, { connectors: false })
  const size = roster.length > 28 ? .61 : roster.length > 16 ? .72 : .86
  return (round: Round | null, t: number, celebration = 0) => {
    const time = round ? t : t % 60
    const rider = sampleRider(time, round)
    const { torso, hand } = riderPose(rider, time)
    const cows = homes.map((home, index) => sampleCow(home, index, roster[index], time, round))
    const settled = round ? ease((time - round.hold) / 1.75) : 0
    const revealed = !!round && time >= round.reveal
    const miss = round ? activeMiss(round, time) : undefined
    const activeIndex = miss?.cow ?? round?.target
    const target = activeIndex === undefined ? undefined : cows[activeIndex]
    const toss = miss?.toss ?? round?.toss ?? Infinity
    const land = miss?.land ?? round?.land ?? Infinity
    const fadeAt = miss ? miss.getAway : (round?.hold ?? Infinity)
    const aim = round && target && time >= toss - .66
      ? ease((time - toss + .66) / .66) * (1 - ease((time - fadeAt) / .8))
      : 0
    const breath = round ? pulse(time, toss - .37, land - toss + 1.24) : 0
    const zoom = 1 + aim * .085 + breath * .05 + settled * .067
    const view = target && !target.hidden ? { x: target.point.x, y: target.point.y - target.lift } : { x: 544, y: 338 }
    const camera = frameChase(zoom, rider, view, Math.max(aim, settled * .8))
    const shake = Math.sin(time * 47) * (rider.stumble * 5 + rider.drag * 3 + rider.skid * 6)
    const xOffset = camera.x + shake
    const yOffset = camera.y + (round?.stunt === "circle" ? rider.flank * 4.5 : 0)
    const scales = cows.map(cow => cow.breed.scale * size + (cow.caught ? settled * .4 : 0))
    const draws: { depth: number; paint: () => void }[] = []
    const tags: Parameters<typeof paintNames>[0] = []

    p.save()
    p.translate(xOffset, yOffset)
    p.scale(zoom, zoom)
    landscape(p, time)
    const fenceHit = miss?.kind === "fence" ? pulse(time, miss.land, 1.4) * Math.sin(time * 27) * .17 : 0
    fence(p, 622, 278, 4, .93, fenceHit)

    cows.forEach((cow, index) => {
      if (cow.hidden) return
      const scale = scales[index]
      const highlighted = index === activeIndex && (aim > .17 || settled > .28)
      const priority = highlighted || index === activeIndex && time >= (miss?.spin ?? round?.spin ?? Infinity)
      const x = (cow.point.x + cow.facing * 10 * scale) * zoom + xOffset
      const y = (cow.point.y - cow.lift - 17 * scale) * zoom + yOffset
      if (x > 12 && x < 948) tags.push({ index, x, y, scale, priority, highlighted })
      draws.push({ depth: cow.point.y, paint: () => {
        if (index % 3 === 0 || priority) trail(p, cow.point.x, cow.point.y + 4, time + index, cow.alarm * .26 + cow.braced * .44, cow.facing)
        if (highlighted) {
          const radius = cow.caught ? 82 : 60
          const centerY = cow.point.y - cow.lift - 20
          oval(p, cow.point.x, centerY, radius, radius * .7, glow(p, cow.point.x, centerY, radius, "#fff7d5ba", "#fff0b261", "#fff0b200"))
        }
        drawCow(p, cow, scale)
      } })
    })
    draws.push({ depth: rider.y, paint: () => {
      trail(p, rider.x - 33, rider.y + 3, time, rider.gait + rider.brace * .57 + rider.drag * .48, 1)
      if (round) skidDust(p, rider.x - 36, rider.y + 7, time - round.land - tugBeats.skid)
      p.save()
      p.translate(rider.x, rider.y)
      p.scale(riderScale, riderScale)
      p.translate(-rider.x, -rider.y)
      drawHorse(p, rider, time)
      drawRider(p, rider, torso, hand)
      p.restore()
    } })
    draws.sort((a, b) => a.depth - b.depth).forEach(draw => draw.paint())
    if (round) drawLasso(p, worldHand(rider, hand), time, round, cows, scales)
    if (revealed) {
      const opening = 1 + ease(celebration / 1.35) * 2
      for (let i = 0; i < 42; i++) {
        const distance = (22 + i % 10 * 9) * opening
        const angle = i * 2.4
        const x = 546 + Math.cos(angle) * distance
        const y = 283 + Math.sin(angle) * distance * .68 + celebration ** 2 * 23
        oval(p, x, y, 3 + i % 3, 2.3 + i % 2, sparkColors[i % sparkColors.length])
      }
    }
    p.restore()
    paintNames(tags)
  }
}

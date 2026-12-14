import { glow, ink, shade } from "../cartoon-art"
import { ease, mix } from "../round-plan"
import { frameChase } from "../chase-camera"
import { movingNameTags } from "../moving-name-tags"
import { drawDiver } from "./diver"
import { beats, diverHomes, revealPoint, pulse, sampleDiver, tween, type Attempt, type Point } from "./round"

type Pen = CanvasRenderingContext2D
const colors = ["#ffb265", "#b094ff", "#f47eaf", "#62dfb8", "#ffe783", "#62caf1"]
const tau = Math.PI * 2

function ellipse(p: Pen, x: number, y: number, rx: number, ry: number, paint: string | CanvasGradient) {
  p.fillStyle = paint
  p.beginPath()
  p.ellipse(x, y, rx, ry, 0, 0, tau)
  p.fill()
}

function fish(p: Pen, x: number, y: number, size: number, color: string) {
  p.save()
  p.translate(x, y)
  p.scale(size, Math.abs(size))
  ink(p, "M-8 0Q-20 -16 -22 -9L-21 10Q-16 13 -8 2M-14 0C-9 -15 13 -16 19 -1C18 13 -7 16 -14 0Z", color, "#285e73", 1.8)
  ink(p, "M-8 3Q-1 10 5 0Q0 -5 -8 3Z", "#fff7c57a")
  ellipse(p, 10, -3, 2.4, 2.6, "#183e57")
  p.restore()
}

function reef(p: Pen, time: number, current: number) {
  p.fillStyle = shade(p, 0, 540, "#62e8ed", "#1384ab", "#113858")
  p.fillRect(0, 0, 960, 540)
  const sun = p.createLinearGradient(0, 0, 0, 325)
  sun.addColorStop(0, "#e9ffce82")
  sun.addColorStop(1, "#d9fff600")
  for (let i = 0; i < 5; i++) {
    const x = 35 + i * 205 + Math.sin(time * .5 + i) * 12
    ink(p, `M${x} 0h30l172 320h-75Z`, sun)
  }
  ink(p, "M0 347Q116 309 207 412T454 432Q610 371 752 416T960 339V540H0Z", "#286c86")
  ink(p, "M0 477Q190 414 379 484T732 473Q855 425 960 452V540H0Z", shade(p, 438, 540, "#80c7a3", "#499e91", "#226878"))
  ink(p, "M0 467Q24 387 115 387Q193 389 229 455L239 540H0Z", shade(p, 386, 525, "#599ba6", "#38788e", "#2a6076"))
  ink(p, "M35 540L46 482Q81 412 145 439Q193 459 198 540Z", shade(p, 434, 540, "#143453", "#173d59", "#315b70"))
  for (let i = 0; i < 36; i++) {
    const x = (i * 149) % 960
    const y = 520 - (time * (13 + i % 4) + i * 49) % 520
    const radius = 2 + i % 5
    ellipse(p, x, y, radius, radius, "#cafff637")
    ellipse(p, x - radius * .3, y - radius * .38, radius * .36, radius * .25, "#efffff8a")
  }
  for (let i = 0; i < 11; i++) {
    fish(p, ((time * (29 + i % 3) + i * 103 - current * (95 + i * 4)) % 1030 + 1030) % 1030 - 35,
      45 + i * 31 + Math.sin(time * 2 + i) * (6 + current * 23), .38 + i % 3 * .15, i % 2 ? "#5ee9d1" : "#ffdc87")
  }
  seaLife(p, time, current)
  for (const side of [-1, 1]) {
    p.save()
    p.translate(480 + side * 422, 523)
    p.scale(side, 1)
    ellipse(p, 1, -5, 69, 15, "#1657737a")
    for (let i = 0; i < 6; i++) {
      const x = -42 + i * 16
      const height = 65 + i % 4 * 20
      const sway = Math.sin(time * 1.7 + i) * (15 + current * 26)
      ink(p, `M${x} 0 Q${x + 23} ${-height * .6} ${x + sway} ${-height}
        Q${x - 26} ${-height * .61} ${x - 3} 0Z`, shade(p, -height, 0, "#83f6af", "#34b99a", "#1f786f"))
    }
    ink(p, "M-32 -5Q-33 -49 -58 -59Q-70 -75 -54 -81Q-40 -80 -25 -50L-22 -88Q-28 -109 -14 -111Q4 -112 -5 -80L-7 -47Q17 -82 30 -74Q45 -69 30 -55Q10 -48 7 -6Z",
      shade(p, -111, 0, "#ffacb6", "#ef809e", "#a05085"), "#8f5687", 2)
    ellipse(p, 28, -3, 29, 12, "#46869a")
    ellipse(p, 37, -8, 23, 9, "#75b9be")
    p.restore()
  }
}

function cubic(a: Point, b: Point, c: Point, d: Point, t: number): Point {
  const u = 1 - t
  return {
    x: u ** 3 * a.x + 3 * u * u * t * b.x + 3 * u * t * t * c.x + t ** 3 * d.x,
    y: u ** 3 * a.y + 3 * u * u * t * b.y + 3 * u * t * t * c.y + t ** 3 * d.y,
  }
}

function tentacle(p: Pen, root: Point, tip: Point, bend: number, color: CanvasGradient) {
  const first = { x: root.x + bend * .65, y: root.y + 78 }
  const second = { x: tip.x - bend, y: tip.y + bend * .8 }
  const steps = 20
  const points = Array.from({ length: steps + 1 }, (_, i) => cubic(root, first, second, tip, i / steps))
  const edges = points.map((point, i) => {
    const before = points[Math.max(0, i - 1)]
    const after = points[Math.min(steps, i + 1)]
    const angle = Math.atan2(after.y - before.y, after.x - before.x) + Math.PI / 2
    const radius = 3 + 14 * (1 - i / steps) ** .8
    const dx = Math.cos(angle) * radius
    const dy = Math.sin(angle) * radius
    return { near: { x: point.x + dx, y: point.y + dy }, far: { x: point.x - dx, y: point.y - dy } }
  })
  p.beginPath()
  p.moveTo(edges[0].near.x, edges[0].near.y)
  for (const { near } of edges) p.lineTo(near.x, near.y)
  for (const { far } of edges.reverse()) p.lineTo(far.x, far.y)
  p.closePath()
  p.fillStyle = color
  p.fill()
  p.strokeStyle = "#543477"
  p.lineWidth = 2
  p.lineJoin = "round"
  p.stroke()
  for (let i = 5; i < steps; i += 2) {
    ellipse(p, points[i].x, points[i].y, 6 - i * .2, 4 - i * .12, "#ecd0ff")
    ellipse(p, points[i].x, points[i].y, 3.1 - i * .09, 1.8 - i * .04, "#a069b5")
  }
}

function face(p: Pen, x: number, y: number, gaze: Point, time: number, surprised: boolean, dance: number) {
  p.save()
  p.translate(x, y)
  p.rotate(dance)
  ink(p, "M-85 30C-113 2 -99 -65 -65 -83C-35 -107 28 -105 64 -81C98 -60 109 -11 92 23C76 54 -69 59 -85 30Z",
    glow(p, 0, -30, 108, "#e5d1ff", "#b790ee", "#6b4bb9"), "#543477", 3)
  ink(p, "M-76 -44Q-61 -77 -23 -81Q-45 -66 -60 -43Z", "#fff4d69c")
  for (const side of [-1, 1]) {
    const blink = time % 3.7 < .12
    const eyeX = side * 31
    ellipse(p, eyeX, -16, 23, blink ? 3 : 29, "#783e74")
    if (!blink) {
      ellipse(p, eyeX, -17, 20, 26, "#fff7e9")
      const pupilX = eyeX + Math.max(-8, Math.min(8, (gaze.x - x) / 24))
      const pupilY = -18 + Math.max(-9, Math.min(9, (gaze.y - y) / 24))
      ellipse(p, pupilX, pupilY, 8.5, 12.5, "#323054")
      ellipse(p, pupilX - 2, pupilY - 4, 3, 3.5, "#fff")
    }
    ellipse(p, side * 61, 12, 13, 6, "#f080baba")
  }
  if (surprised) ellipse(p, 0, 17, 11, 12, "#6d365e")
  else {
    ink(p, "M-23 9Q0 25 23 8Q18 42 0 42Q-17 42 -23 9Z", "#763655")
    ellipse(p, 2, 32, 11, 5, "#f38fa5")
  }
  p.restore()
}

function ripple(p: Pen, center: Point, radius: number, progress: number, color: string) {
  if (progress < 0 || progress >= 1) return
  p.save()
  p.globalAlpha = (1 - progress) ** 1.6
  p.strokeStyle = color
  p.lineWidth = 2 + (1 - progress) * 4
  p.beginPath()
  p.ellipse(center.x, center.y, radius + progress * 102, radius * .78 + progress * 64, 0, 0, tau)
  p.stroke()
  for (let i = 0; i < 15; i++) {
    const angle = i * tau / 15
    const distance = radius + progress * (70 + i % 4 * 22)
    const x = center.x + Math.cos(angle) * distance
    const y = center.y + Math.sin(angle) * distance * .7
    ellipse(p, x, y, 2 + i % 4, 2 + i % 3, i % 3 ? "#ddfff8" : "#ffdb83")
  }
  p.restore()
}

function seaLife(p: Pen, time: number, alarm: number) {
  const turtle = { x: 650 - (time * 21) % 1060, y: 111 + Math.sin(time * 1.7) * 12 }
  p.save()
  p.translate(turtle.x, turtle.y)
  p.rotate(Math.sin(time * 2) * .07)
  ink(p, "M-2 6Q-24 6 -28 18Q-12 24 2 9M5 6Q16 8 30 21Q17 29 5 12Z", "#75bd88", "#356f71", 2)
  ellipse(p, 3, 0, 25, 15, glow(p, 3, 0, 25, "#e6ee9e", "#85b97d", "#45846e"))
  ink(p, "M-18 -3Q-27 -17 -41 -9Q-49 0 -38 7Q-29 10 -20 5Z", "#97d899", "#356f71", 2)
  ellipse(p, -39, -3, 2.1, 2.4, "#274356")
  ink(p, "M-1 -12L12 -9L17 0L6 10L-7 6L-11 -3Z", "transparent", "#569275", 2)
  p.restore()

  const pufferX = 782 + Math.sin(time * 1.9) * 29
  const puff = 1 + pulse(time, 1.8, 2.5) * .65 + alarm * .32
  p.save()
  p.translate(pufferX, 305 + Math.sin(time * 2.2) * 19)
  p.scale(puff, puff)
  for (let i = 0; i < 10; i++) {
    p.save()
    p.rotate(i * tau / 10)
    ink(p, "M-4 -11L0 -22L5 -11Z", "#edab71")
    p.restore()
  }
  ellipse(p, 0, 0, 17, 15, glow(p, 0, 0, 18, "#fffad0", "#ffcd80", "#d88a67"))
  ellipse(p, -6, -2, 2.7, 3.1, "#49384f")
  ellipse(p, 6, -2, 2.7, 3.1, "#49384f")
  ellipse(p, 1, 5, 3, 2, "#b15e67")
  p.restore()

  for (let group = 0; group < 3; group++) {
    for (let i = 0; i < 4; i++) {
      const shift = (time * (group % 2 ? 36 : 26) + (group % 2 ? -1 : 1) * alarm * 145 + i * 17 + 1040) % 1040
      const x = group % 2 ? 980 - shift : shift - 28
      const y = 108 + group * 124 + Math.sin(time * 2.7 + i) * 9 + i * 8
      fish(p, x, y, (group % 2 ? -.67 : .67), ["#ff9769", "#68befb", "#ffe58a"][group])
    }
  }

  p.save()
  p.translate(844 - Math.sin(time * .9) * 28, 495)
  ink(p, "M-18 2L-28 9M-9 5L-15 14M18 2L28 9M9 5L15 14M-15 -2L-27 -12M15 -2L27 -12", "transparent", "#f58e8e", 4)
  ellipse(p, 0, 0, 18, 9, "#f28c88")
  ellipse(p, -7, -7, 3, 4, "#6c485c")
  ellipse(p, 7, -7, 3, 4, "#6c485c")
  p.restore()

  p.save()
  p.translate(717, 484)
  ink(p, "M0 -16Q4 -15 6 -5L18 -4Q19 0 8 4L10 15Q7 18 0 8L-11 14Q-15 13 -9 3L-18 -4Q-19 -8 -6 -6Z", "#ffd287", "#ca8b6d", 2)
  p.restore()
}

function wake(p: Pen, at: Point, facing: number, time: number, strength: number, seed: number) {
  for (let i = 0; i < 5; i++) {
    const age = (time * (.9 + strength) + i * .2 + seed * .17) % 1
    const x = at.x - facing * (22 + age * (32 + strength * 32))
    const y = at.y + (i % 2 ? 1 : -1) * age * 12 - age * 9
    ellipse(p, x, y, (2 + i % 3) * (1 - age * .52), (2 + i % 3) * (1 - age * .52), `rgba(218,255,249,${.65 * (1 - age)})`)
  }
}

function gripTip(p: Pen, at: Point, size: number, release: number) {
  p.save()
  p.translate(at.x, at.y)
  p.scale(size, size)
  p.rotate(-release * .75)
  ink(p, "M-37 22C-25 27 -16 20 -14 12C-11 5 -4 5 -1 10C4 18 -6 28 -17 30C-29 34 -40 28 -43 26Z", "#ae83e5", "#5a3d8c", 1.8)
  for (let i = 0; i < 3; i++) ellipse(p, -8 - i * 5, 18 + i * 3, 2.8, 1.8, "#efd4ff")
  p.restore()
}

export function octopusPainter(p: Pen, roster: number[], names: string[]) {
  const homes = diverHomes(roster.length)
  const paintTags = movingNameTags(p, names, { connectors: false })
  const diverSize = roster.length > 28 ? .9 : roster.length > 14 ? 1.05 : 1.2

  return (plan: Attempt | null, time: number, celebration = 0) => {
    const final = plan?.final
    const revealed = !!final && time >= final.reveal
    const miss = plan?.misses.find(item => time >= item.lunge && time < item.end)
    const arrival = plan ? ease((time - beats.arrival) / 2.2) : 0
    const alarm = plan ? pulse(time, beats.arrival, 4.3) : 0
    const afterEscape = miss ? pulse(time, miss.escape, 1.24) : 0
    const current = plan ? Math.max(alarm, pulse(time, beats.pursuit, 2.9), afterEscape) : 0
    const waterTime = revealed ? time + celebration * .45 : time
    const center = { x: mix(112, 443, arrival) + Math.sin(waterTime * 3) * (3 + 7 * afterEscape), y: mix(637, 422, arrival) + Math.sin(waterTime * 4) * (revealed ? 10 : 3) }
    const divers = homes.map((home, index) => sampleDiver(home, index, time, plan))
    const target = plan ? divers[plan.target] : undefined
    const escapee = miss ? divers[miss.diver] : undefined
    const finalAim = !!final && time >= final.refocus
    const targetIndex = finalAim ? plan?.target : miss?.diver
    const active = finalAim ? target : escapee
    const spotlight = final ? ease((time - final.grip) / 1.2) : 0
    const aim = finalAim && final ? ease((time - final.refocus) / .65) :
      miss ? ease((time - miss.lunge) / .62) * (1 - ease((time - miss.escape) / .64)) : 0
    const focus = active && !active.escaped ? active : { x: 500, y: 244 }
    const zoom = 1 + aim * .12 + spotlight * .035
    const shake = Math.sin(time * 27) * 5 * alarm
    const camera = frameChase(zoom, center, focus, aim)

    const cameraX = camera.x + shake
    const cameraY = camera.y
    const anchors: Parameters<typeof paintTags>[0] = []

    p.save()
    p.translate(cameraX, cameraY)
    p.scale(zoom, zoom)
    // Overscan the scenery during the camera move so the edge never flashes.
    p.save()
    p.translate(-22, -20)
    p.scale(1.05, 1.09)
    reef(p, waterTime, current)
    p.restore()

    if (final && time > beats.arrival) {
      for (let i = 0; i < 12; i++) {
        const age = (time - beats.arrival + i * .09) % 1.4
        const amount = Math.max(0, 1 - (time - beats.arrival) / 3.5)
        const radius = 3 + i % 4 * 2
        ellipse(p, 105 + i * 10 + Math.sin(age * 9 + i) * 8, 505 - age * 127, radius, radius, `rgba(207,255,250,${amount * .65})`)
      }

      const armPaint = shade(p, 170, 530, "#e3caff", "#a988e8", "#6750b3")
      for (let arm = 0; arm < 8; arm++) {
        const side = arm < 4 ? -1 : 1
        const lane = arm % 4
        const wave = Math.sin(waterTime * (revealed ? 5 : 2.8) + arm)
        const root = { x: center.x + side * (24 + lane * 14), y: center.y + 16 }
        const idle = { x: center.x + side * (114 + lane * 46 + wave * 23), y: center.y + 62 - lane * 39 + wave * (revealed ? 41 : 17) }
        const peek = arm === 3 ? pulse(time, beats.arrival, 2.6) : 0
        let tip = tween(idle, { x: 207, y: 276 }, peek)
        const sweepAt = beats.pursuit + (arm % 4) * .33 + (side > 0 ? .28 : 0)
        const sweep = pulse(time, sweepAt, 2.05)
        const sweepTip = {
          x: center.x + side * (230 + lane * 32 + Math.sin(time * 3 + arm) * 48),
          y: arm === 7 ? 508 : 118 + lane * 65 + wave * 37,
        }
        tip = tween(tip, sweepTip, sweep)
        const windup = arm === 3 || arm === 7 ? pulse(time, final.lunge - .7, .7) : 0
        tip = tween(tip, { x: root.x + side * 73, y: 463 }, windup)

        if (miss && escapee && arm === miss.arm) {
          const grip = ease((time - miss.lunge) / (miss.grip - miss.lunge))
          const retreat = 1 - ease((time - miss.escape) / .96)
          const x = Math.max(132, Math.min(841, escapee.x)) + side * afterEscape * 44 - 30
          tip = tween(tip, { x, y: escapee.y + 18 + afterEscape * 28 }, grip * retreat)
        }

        if (target && !revealed && (arm === 5 || arm === 6 || arm === 7)) {
          const block = arm !== 7
          const aim = block ? ease((time - final.refocus) / 1.28) : ease((time - final.lunge) / (final.grip - final.lunge))
          const hold = block ? aim * (1 - ease((time - final.present) / .9)) : aim
          const mark = { x: target.x + (arm === 5 ? -76 : arm === 6 ? 68 : -29), y: target.y + (block ? -14 + wave * 12 : 18) }
          tip = tween(tip, mark, hold)
        }

        tentacle(p, root, tip, side * (48 + wave * 28 + sweep * 47 - windup * 37), armPaint)
        if (arm === 7 && sweep > .4) {
          for (let i = 0; i < 9; i++) ellipse(p, tip.x + (i - 4) * 17, 530 - (i % 3 + 1) * 11 * sweep, 6 + i % 3, 4, `rgba(255,230,175,${sweep * .51})`)
        }
      }
      if (arrival > .25) face(p, center.x, center.y, focus, waterTime, afterEscape > .32, Math.sin(waterTime * 4) * (revealed ? .12 : .028 + afterEscape * .18))
    }

    if (miss && time >= miss.escape) {
      const origin = sampleDiver(homes[miss.diver], miss.diver, miss.escape, plan)
      ripple(p, origin, 23, (time - miss.escape) / 1.22, "#abfff3")
    }

    if (target && final) {
      ripple(p, target, 33, (time - final.grip) / 1.24, "#fff0ad")
      if (spotlight > 0) {
        ellipse(p, target.x, target.y, 93, 82, glow(p, target.x, target.y, 95, "#ffffe8b0", "#fff9b371", "#fffbd000"))
      }
    }

    divers.forEach((diver, index) => {
      if (diver.escaped) return
      const highlighted = index === targetIndex && aim > .22
      const winning = index === plan?.target && spotlight > 0
      const scale = diverSize + (winning ? spotlight * .84 : 0)
      const x = diver.x * zoom + cameraX
      const y = diver.y * zoom + cameraY
      if (x >= 0 && x <= 960 && y >= 0 && y <= 540) {
        anchors.push({ index, x, y, scale: scale * zoom, priority: highlighted || diver.firstGrip || diver.finalGrip, highlighted })
      }
      if (diver.divingFast && !diver.finalGrip) wake(p, diver, diver.facing, time, diver.firstGrip ? .7 : 1.15, index)
      if (highlighted && !winning) ellipse(p, diver.x, diver.y, 42, 32, glow(p, diver.x, diver.y, 44, "#fffbd393", "#fff3ab52", "#fff3ab00"))
      drawDiver(p, diver, roster[index], scale, diver.firstGrip || (diver.divingFast && !revealed))
      if (diver.firstGrip || (diver.finalGrip && !revealed)) {
        gripTip(p, diver, scale, diver.miss ? ease((time - diver.miss.escape + .34) / .34) : 0)
      } else if (plan && index % 5 === 0 && time > beats.scatter && time < beats.scatter + .8) {
        p.fillStyle = "#ffec9c"
        p.font = "900 23px system-ui"
        p.textAlign = "center"
        p.fillText("!", diver.x, diver.y - 30)
      }
    })

    if (revealed) {
      const burst = ease(celebration / 1.25)
      for (let i = 0; i < 48; i++) {
        const angle = i * 2.4
        const distance = 67 + burst * (78 + i % 9 * 15)
        const x = revealPoint.x + Math.cos(angle) * distance
        const y = revealPoint.y + Math.sin(angle) * distance + celebration ** 2 * 24
        ellipse(p, x, y, 3 + i % 3, 2 + i % 3, colors[i % colors.length])
      }
    }
    p.restore()
    paintTags(anchors)
  }
}

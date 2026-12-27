"use client"

import { useEffect, useEffectEvent, useRef } from "react"
import { fitStage, glow, ink } from "../cartoon-art"
import { bossArtwork, creatureArtwork, imageAssets, miniArtwork } from "./artwork"
import { creatures, elements, worlds, type Creature, type Portrait, type World } from "./data"
import { currentZone, encounter, isBattle, type Journey } from "./engine"
import { GifPlayer } from "./gif-player"
import { landscape } from "./scenery"
import { prop } from "./scenery-props"
import { oval } from "./scenery-shapes"

const lengths = { walk: 1.65, arrive: 1.7, attack: 1.05, hurt: .9, reward: 1.28, evolve: 3.4, ascend: 5, ultimate: 1.95, win: 1.65 }
const previewFriends = creatures.slice(1, 4)
const trailX = 304
const clearedX = 384
const trailStride = 300
const followThrough = .45
const clamp = (n: number) => Math.min(1, Math.max(0, n))
const smooth = (n: number) => clamp(n) ** 2 * (3 - 2 * clamp(n))

type Pen = CanvasRenderingContext2D
type GetFrame = (portrait: Portrait) => VideoFrame | undefined

function character(p: Pen, getFrame: GetFrame, portrait: Portrait, x: number, y: number, size: number, faceLeft: boolean, tilt: number, aspect: number, light = false) {
  const still = imageAssets.get(portrait)
  const frame = still && getFrame(portrait)
  const flip = faceLeft !== (portrait.facing === "left")
  p.save()
  const sx = Math.min(1, aspect)
  const sy = Math.min(1, 1 / aspect)
  p.translate(x + (portrait.offsetX ?? 0) * sx, y + (portrait.offsetY ?? 0) * sy)
  p.scale((flip ? -1 : 1) * sx, sy)
  p.rotate(tilt)
  if (light) p.filter = "brightness(0) invert(1)"
  if (still) {
    const sourceWidth = frame?.displayWidth ?? still.naturalWidth
    const sourceHeight = frame?.displayHeight ?? still.naturalHeight
    const contain = size * (portrait.scale ?? 1) / Math.max(sourceWidth, sourceHeight)
    const width = contain * sourceWidth
    const height = contain * sourceHeight
    p.imageSmoothingEnabled = false
    p.drawImage(frame || still, -width / 2, -height, width, height)
  } else {
    ink(p, "M-56 -8Q-82 -55 -43 -75L-35 -114L-8 -80Q24 -90 40 -73L59 -107L66 -63Q88 -33 58 -3L26 4H-40Z", "#4f4a75", "#cbc6e6", 3)
  }
  p.restore()
}

function stars(p: Pen, x: number, y: number, time: number, color: string, strength: number, count: number) {
  p.save()
  p.strokeStyle = color
  p.lineWidth = 2.5
  for (let i = 0; i < count; i++) {
    const angle = i * 2.39996
    const spread = strength * (24 + (i * 43) % 90)
    const a = x + Math.cos(angle) * spread
    const b = y + Math.sin(angle) * spread - time * 31
    const size = 2 + i % 4
    p.beginPath()
    p.moveTo(a - size, b)
    p.lineTo(a + size, b)
    p.moveTo(a, b - size)
    p.lineTo(a, b + size)
    p.stroke()
  }
  p.restore()
}

function impact(p: Pen, x: number, y: number, intensity: number, element: Creature["element"]) {
  const { light, color } = elements[element]
  const radius = 18 + intensity * 94
  oval(p, x, y, radius, radius * .72, glow(p, x, y, radius, light, color + "a8", color + "00"))
  if (element === "water" || element === "wind" || element === "ice") {
    for (let ring = 1; ring <= 3; ring++) {
      oval(p, x, y, radius * ring / 3, radius * .62 * ring / 3, "#ffffff00", light + "ad", 2.8)
    }
  } else if (element === "storm") {
    p.save()
    p.translate(x, y)
    p.scale(.4 + intensity, .4 + intensity)
    ink(p, "M-9 -72L22 -72L3 -22L32 -22L-7 64L3 5H-23Z", light, color, 3)
    p.restore()
  }
  stars(p, x, y, intensity, light, intensity, 15)
}

function drawScene(p: Pen, getFrame: GetFrame, creature: Creature, world: World, s: Journey | undefined, ambient: number, t: number, reduced: boolean, aspect = 1) {
  const wide = Math.min(1, aspect)
  const active = s?.phase === "effect" || s?.phase === "travel"
  const u = active ? clamp(t / lengths[s.effect]) : 1
  const motion = reduced ? 0 : ambient
  const walking = s?.phase === "travel"
  const arrival = walking && s.effect === "arrive"
  const arena = Boolean(s && isBattle(s))
  const attack = active && (s.effect === "attack" || s.effect === "ultimate")
  const victory = active && s.effect === "win"
  const bossVisible = Boolean(s && arena && (s.bossHp > 0 || attack || victory))
  const hit = active && s.effect === "hurt" && bossVisible
  const evo = active && (s.effect === "evolve" || s.effect === "ascend")
  const reward = active && s.effect === "reward"
  const element = elements[creature.element]
  const stage = s?.stage ?? 0
  const destination = s ? arena ? 272 : trailX : 346
  const previousQuestion = walking && s.cursor > 0 ? currentZone(s).questions[s.cursor - 1] : undefined
  const previousAnswer = previousQuestion && s?.entries[previousQuestion.id]
  const following = Boolean(previousAnswer && (previousAnswer.first || previousAnswer.corrected))
  const cleared = Boolean(s && !arena && !s.review && s.correct === true)
  const walkProgress = walking ? smooth(u / .58) : 1
  const advanceProgress = cleared ? reward ? smooth((u - .14) / .75) : 1 : 0
  const reveal = walking ? smooth((u - .58) / .42) : 1
  const originX = following ? clearedX : s?.cursor === 0 ? 229 : trailX
  const x = cleared ? trailX + (clearedX - trailX) * advanceProgress :
    walking ? destination + (originX - destination) * (1 - walkProgress) : destination
  const size = (s ? 169 : 193) + stage * 13
  const power = (s?.effect === "ultimate" ? 1.7 : 1) + stage * .25
  const lunge = attack ? Math.sin(u * Math.PI) * 63 : 0
  // Catch up to the Pokémon before revealing the next obstacle. The camera keeps
  // its offset between frames, feedback, evolution, and the next question.
  const travel = s ? trailStride * (s.trailSteps -
    (cleared ? 1 - advanceProgress * (1 - followThrough) : following ? followThrough * (1 - walkProgress) : 0)) +
    (reduced ? 0 : lunge * .65) : motion * 16
  const stepProgress = walking && originX !== destination ? walkProgress : advanceProgress
  const step = reduced ? 0 : Math.abs(Math.sin(u * 29)) * 12 * Math.sin(Math.PI * stepProgress)
  const bounce = Math.sin(motion * 3) * 4 + step
  const y = (arena ? 431 - 7 * walkProgress : 431) - bounce - (victory ? Math.sin(u * Math.PI) * 42 : 0)
  const previousStage = evo && u < .57 ? stage - 1 : stage
  const figure = creatureArtwork(creature, previousStage)

  landscape(p, world, motion, travel, wide)
  if (!s) {
    previewFriends.forEach((friend, i) => {
      const at = 540 + i * 112
      oval(p, at, 437 - i * 13, 38, 8, "#18365944")
      character(p, getFrame, creatureArtwork(friend, 0), at, 437 - i * 13 - Math.sin(motion * 3 + i) * 4, 104, true, 0, aspect)
    })
  } else if (!arena) {
    const event = encounter(s)
    const opacity = cleared ? 1 - smooth((advanceProgress - .3) / .7) : reveal
    if (opacity > 0) {
      p.save()
      p.globalAlpha = opacity
      if (cleared) p.translate(-trailStride * (1 - followThrough) * advanceProgress, 0)
      if (event === "mini") character(p, getFrame, miniArtwork(world), 688, 429, 93, true, 0, aspect)
      else prop(p, event, motion, reward ? smooth(u) : 0, element.color, wide)
      p.restore()
    }
  }

  p.save()
  if (evo && !reduced) {
    const zoom = 1 + Math.sin(u * Math.PI) * .12
    p.translate(x * (1 - zoom), y * (1 - zoom))
    p.scale(zoom, zoom)
  }
  if (evo || s?.effect === "ultimate" && attack) {
    p.fillStyle = `rgba(31,18,63,${Math.sin(u * Math.PI) * .5})`
    p.fillRect(0, 0, 960, 540)
    const pulse = 95 + 50 * Math.sin(u * Math.PI)
    oval(p, x, y - 69, pulse, pulse, glow(p, x, y - 69, pulse, element.light + "df", element.color + "8c", element.color + "00"))
    for (let i = 0; i < 3; i++) oval(p, x, y - Math.sin(u * Math.PI) * i * 29, 99 + i * 13, 17 + i * 4, "#ffffff00", element.light + "c7", 2)
    stars(p, x, y - 67, u, element.light, .34 + Math.abs(u - .58) * 1.8, 27)
  }

  oval(p, x + lunge, 434, size * .3 * wide, 13 - bounce * .18, "#2d204547")
  character(p, getFrame, figure, x + lunge - (hit ? Math.sin(u * Math.PI) * 21 : 0), y, size * (evo ? 1 + Math.sin(u * Math.PI) * .17 : 1), false,
    reduced ? 0 : step * .004 - lunge / 650, aspect, evo && u > .33 && u < .61)

  if (bossVisible && s) {
    p.save()
    const vanish = victory || (s.bossHp === 0 && attack && u > .68)
    if (vanish) p.globalAlpha = victory ? 1 - smooth(u) : 1 - smooth((u - .68) / .32)
    const bossY = 428 - Math.sin(motion * 2.35) * 8
    if (arrival) p.globalAlpha = reveal
    const bossX = 686 - (hit ? Math.sin(u * Math.PI) * 57 : 0) + (attack && u > .55 ? Math.sin((u - .55) / .45 * Math.PI) * 21 : 0)
    oval(p, bossX, 434, 62 * wide, 11, "#25213e47")
    character(p, getFrame, bossArtwork(world), bossX, bossY, 221, true, 0, aspect)
    p.restore()
  }

  if (attack || hit) {
    const origin = hit ? 627 : x + 73
    const dest = hit ? x : 680
    const elementId = hit ? world.id : creature.element
    const projectile = smooth((u - .22) / .43)
    if (u >= .22 && u < .72) impact(p, origin + (dest - origin) * projectile, 305 - Math.sin(projectile * Math.PI) * 30, power * .36 * Math.sin(projectile * Math.PI), elementId)
    if (u >= .62) {
      const fade = clamp((u - .62) / .38)
      p.save()
      p.globalAlpha = 1 - fade
      impact(p, dest, 305, .5 + fade * power, elementId)
      if (s.amount > 0) {
        p.font = "900 33px system-ui"
        p.strokeStyle = "#3a264b"
        p.lineWidth = 5
        p.textAlign = "center"
        const num = `−${s.amount}`
        p.strokeText(num, dest, 260 - fade * 38)
        p.fillStyle = "#fff7c2"
        p.fillText(num, dest, 260 - fade * 38)
      }
      p.restore()
    }
  }
  if (reward || victory) stars(p, victory ? x : 690 + (x - 690) * smooth(u), 325, u, "#fff5a7", .3 + u * 1.35, 25)
  if (s?.phase === "result" && s.badges.length === s.zones.length) {
    for (let i = 0; i < 38; i++) {
      const px = (i * 137) % 960
      const py = ((i * 61 + motion * (25 + i % 6 * 9)) % 590) - 15
      oval(p, px, py, (3 + i % 4) * wide, 2.5, [element.light, "#e8b4fc", "#ffe38b", "#a3f8df"][i % 4])
    }
  }
  if (s?.phase === "travel" && s.cursor === 0 && !reduced) {
    p.fillStyle = `rgba(30,27,58,${Math.max(0, 1 - u * 3.4) * .75})`
    p.fillRect(0, 0, 960, 540)
  }
  p.restore()
}

export function JourneyStage({ state, creature, world = worlds[0], label, onComplete }: {
  state?: Journey; creature: Creature; world?: World; label: string; onComplete?: () => void
}) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const ambient = useRef(0)
  const gifPlayer = useRef<GifPlayer | null>(null)
  useEffect(() => {
    const player = new GifPlayer()
    gifPlayer.current = player
    return () => { player.dispose(); gifPlayer.current = null }
  }, [])
  const complete = useEffectEvent(() => onComplete?.())
  const preview = state === undefined
  useEffect(() => {
    if (preview) void imageAssets.preload([creatureArtwork(creature, 0), ...previewFriends.map(friend => creatureArtwork(friend, 0))])
  }, [creature, preview])
  useEffect(() => {
    const p = canvas.current?.getContext("2d")
    if (!p) return
    const ctx = p
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const timed = state?.phase === "travel" || state?.phase === "effect"
    const duration = timed ? reduced ? .35 : lengths[state.effect] : 0
    let elapsed = 0
    let previous = 0
    let frame = 0
    let finished = false
    let aspect = 1
    const paint = () => {
      const now = performance.now()
      drawScene(ctx, portrait => reduced ? undefined : gifPlayer.current?.frame(portrait.src, now),
        creature, world, state, ambient.current, reduced && timed ? elapsed * lengths[state.effect] / duration : elapsed, reduced, aspect)
    }
    const disconnect = fitStage(ctx, () => {
      const { clientWidth, clientHeight } = ctx.canvas
      aspect = state && clientWidth && clientHeight ? clientHeight * 960 / (clientWidth * 540) : 1
      paint()
    }, true)
    const draw = (now: number) => {
      if (previous) {
        const delta = Math.min(.05, (now - previous) / 1000)
        elapsed += delta
        if (state?.phase !== "travel") ambient.current += delta
      }
      previous = now
      paint()
      if (timed && elapsed >= duration && !finished) {
        finished = true
        complete()
      } else {
        frame = requestAnimationFrame(draw)
      }
    }
    const sync = () => {
      cancelAnimationFrame(frame)
      previous = 0
      if (!document.hidden && !finished) frame = requestAnimationFrame(draw)
    }
    sync()
    document.addEventListener("visibilitychange", sync)
    return () => {
      document.removeEventListener("visibilitychange", sync)
      disconnect()
      cancelAnimationFrame(frame)
    }
  }, [state, world, creature])
  return <canvas ref={canvas} width="960" height="540" role="img" aria-label={label}/>
}

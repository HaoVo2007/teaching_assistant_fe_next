import { glow, ink, shade } from "../cartoon-art"
import { elements, type World } from "./data"
import { crystal, glint, oval } from "./scenery-shapes"

type Pen = CanvasRenderingContext2D
type Layer = "far" | "near"

function paintLand(p: Pen, world: World, layer: Layer) {
  const { light, color, dark } = elements[world.id]
  if (layer === "far") {
    ink(p, "M-150 10Q-106 -65 -65 -69Q-20 -121 24 -112Q72 -94 103 -51L153 10Z", shade(p, -125, 18, world.horizon, world.ground, world.sky))
    if (world.id === "leaf") {
      ink(p, "M-143 -7Q-115 -38 -90 -28Q-60 -60 -27 -35Q0 -91 31 -71Q54 -63 67 -40Q103 -48 138 -13L154 15H-154Z",
        shade(p, -80, 14, "#96c99c", "#5c9e85", "#367c73"))
      ink(p, "M-106 -24L-78 -47L-63 -29M-22 -35Q0 -60 33 -60M68 -24Q90 -35 109 -23", "transparent", "#b7e0ae92", 2)
    }
    if (world.id === "fire") {
      ink(p, "M-157 10L-67 -56L-30 -164L-3 -158L28 -164L65 -78L155 10Z", shade(p, -165, 12, "#80506f", "#58374f", "#38304b"))
      ink(p, "M-30 -164Q-3 -151 28 -164L40 -130L16 -139L3 -94L-11 -137L-35 -126Z", shade(p, -163, -93, "#ffe392", "#ff9757", "#e35c78"))
      ink(p, "M-15 -116L-19 -86L-39 -56L-42 -29L-59 4M30 -124L41 -91L63 -79L94 -30", "transparent", "#ff8f5b9d", 4)
      ink(p, "M-51 -83L-68 -54L-111 -22M51 -98L67 -70L123 -8", "transparent", "#c280888e", 3)
    }
    if (world.id === "ice") {
      ink(p, "M-132 8L-55 -55L-10 -170L68 -56L133 4Z", color)
      ink(p, "M-56 -56L-10 -170L53 -79L23 -93L10 -75L-8 -90L-24 -64L-31 -82Z", shade(p, -162, -55, "#ffffff", "#d9f5ff", "#a1d7f1"))
      ink(p, "M-10 -170L4 -92L26 -74L17 -49L48 -22L68 3H-5L-18 -16L-3 -48L-21 -79Z", "#5094c983")
      ink(p, "M-76 -32L-47 -68L-58 -27L-34 -42L-47 2H-101Z", "#d0effff0")
    }
    if (world.id === "water") {
      ink(p, "M-145 10Q-95 -44 -17 -39Q56 -41 119 10Z", "#e6b889")
      ink(p, "M-140 -5Q-85 -58 -9 -48Q48 -44 83 -24L-21 -23Z", shade(p, -56, -5, "#99d5a3", "#4aa99b", "#337f88"))
      ink(p, "M-113 -2Q-66 9 -22 4T88 2M-139 15Q-102 21 -78 15M-31 17Q6 24 29 16", "transparent", "#e6ffecac", 2)
    }
    if (world.id === "wind") {
      ink(p, "M-146 -45Q-23 -85 131 -51L88 -9L9 35L-51 12Z", dark)
      ink(p, "M-146 -45Q-47 -103 131 -51Q61 -25 -67 -34Z", "#a7d99b")
      ink(p, "M37 -41L67 -40Q74 8 87 69L65 97Q45 35 37 -41Z", shade(p, -41, 97, "#d0faff", "#9ce0ff", "#e1efff23"))
      ink(p, "M47 -39Q56 10 69 48M56 -32Q64 5 79 70", "transparent", "#fffdfbd0", 2)
      ink(p, "M-105 -21L-80 -1L-76 -18L-46 5L-54 -21M14 -26L8 -10L30 -18L37 -2", "transparent", "#bdc3ec88", 3)
    }
    if (world.id === "shade" || world.id === "stone") {
      ink(p, "M-133 8V-37H-100V-57H-83V-80L-63 -100L-44 -80V-40H-22V-76H-10V-100L7 -123L23 -99V-75H42V-50H64V-75L82 -92L102 -75V-46H126V8Z",
        shade(p, -120, 12, "#a68dc1", "#655984", "#45385d"))
      ink(p, "M-70 -68H-62V-49H-70ZM1 -94H9V-78H1ZM76 -65H83V-51H76ZM46 -35H51V-27H46Z", "#ffe8b99f")
    }
    if (world.id === "storm") {
      ink(p, "M-159 12L-99 -44L-86 -91L-45 -80L-20 -139L10 -121L38 -78L57 -94L106 -48L156 8Z",
        shade(p, -139, 10, "#8587bf", "#555b94", "#30375e"))
      ink(p, "M-28 -116L-16 -139L10 -121L1 -91L-20 -84ZM56 -94L79 -72L62 -59L48 -72Z", "#b8b4e9aa")
      ink(p, "M-88 -77L-67 -70L-86 -19M10 -107L-2 -65L16 -49L-3 -1M92 -55L82 -25L116 -3", "transparent", "#aaa6dc9c", 2)
    }
    return
  }
  switch (world.id) {
    case "leaf":
      ink(p, "M-25 4Q-6 -15 -10 -61L-29 -95L-15 -105L0 -79L15 -121L32 -115Q8 -69 14 -24L28 5Z", shade(p, -116, 6, "#a4654b", "#94634c", "#523a4d"), "#594753", 2)
      ink(p, "M-67 -80Q-92 -102 -68 -125Q-40 -155 -21 -146Q-10 -180 26 -167Q57 -166 59 -143Q97 -141 83 -110Q77 -85 44 -85Q28 -68 -6 -77Q-42 -66 -67 -80Z", shade(p, -163, -62, "#a6ea79", "#4fb16d", "#267a67"), "#246858", 2)
      ink(p, "M-70 -87Q-98 -114 -69 -141Q-48 -163 -24 -147Q-9 -170 22 -163Q50 -162 53 -147Q83 -141 74 -120Q57 -107 38 -111Q12 -99 -4 -109Q-22 -101 -41 -109Q-59 -99 -70 -103Z",
        shade(p, -167, -98, "#c5ea7f", "#7dc177", "#54aa68"))
      ink(p, "M-18 -11Q-13 -34 -14 -58M4 1Q-1 -35 5 -63M-14 -52L-22 -68", "transparent", "#d69b6f9a", 2)
      ink(p, "M-36 -91Q-31 -96 -22 -93M-17 -87Q-12 -100 -5 -104M35 -81Q38 -96 53 -98", "transparent", "#e5fda88c", 2)
      ink(p, "M-56 -116Q-45 -137 -23 -136M5 -150Q29 -160 46 -145", "transparent", "#ddffab81", 3)
      break
    case "water":
      ink(p, "M-11 2Q5 -41 -6 -93L8 -104Q23 -51 5 2Z", "#b47257", "#724656", 2)
      ink(p, "M-5 -89Q-55 -111 -64 -78Q-53 -138 -4 -105Q-20 -154 18 -144L7 -105Q51 -141 65 -106L16 -97Q63 -94 58 -66Q40 -86 8 -88Z", color, "#236d65", 2)
      ink(p, "M-2 -91Q-35 -116 -56 -91M5 -96Q32 -114 55 -105M10 -91Q28 -91 46 -73", "transparent", "#ddf89ba2", 2.4)
      ink(p, "M-5 -17L7 -23M-2 -30L9 -35M0 -44L10 -49M0 -57L8 -61M-2 -69L6 -73",
        "transparent", "#6b454f9c", 2.2)
      oval(p, -2, -85, 6, 8, "#936053", "#724656")
      oval(p, 6, -86, 6, 8, "#b38554", "#724656")
      break
    case "fire":
      ink(p, "M-40 0L-36 -52L-22 -71L-12 -46L1 -95L23 -101L31 -59L46 -24L44 4Z", "#682e59", "#472244", 2)
      ink(p, "M-18 -29L0 -41L4 -65L13 -72L10 -41L30 -23L12 -25L5 2L1 -23Z", "#ff9666")
      break
    case "ice":
      ink(p, "M-7 2L-7 -66L7 -71L7 2Z", "#5a6297")
      ink(p, "M-43 -14L-24 -40L-32 -42L-14 -66L-23 -64L0 -112L24 -65L14 -66L35 -40L26 -42L46 -14Z", "#5d97be")
      ink(p, "M-21 -68L0 -112L20 -68L4 -76L-9 -67ZM-33 -41L-19 -62L3 -48L17 -61L32 -42L10 -49L-3 -37L-18 -46ZM-42 -14L-24 -34L-10 -27L7 -33L25 -32L43 -14L18 -22L6 -17L-8 -20L-22 -16Z", shade(p, -111, -15, "#ffffff", "#e6f7ff", "#c5e7f8"))
      ink(p, "M-29 -22L-17 -22L-14 -25M11 -61L17 -58M-6 -44L3 -44", "transparent", "#8accf8", 2)
      oval(p, -6, 1, 31, 4, "#e6faffaf")
      break
    case "shade":
      ink(p, "M-50 0V-76H-65L-28 -112L3 -79L3 -120L33 -143L69 -110H57V0Z", "#433565", "#302243", 2)
      ink(p, "M-34 -57Q-27 -69 -20 -57V-40H-34ZM14 -98Q21 -111 28 -98V-83H14ZM32 -54Q39 -67 46 -54V-38H32Z", "#ffd88c")
      ink(p, "M-23 -113L-34 -103M26 -136L38 -126M10 -117H54M-49 -34H1M6 -34H56M-48 -25H57M-45 -16H54", "transparent", "#a391bc78", 1.7)
      ink(p, "M-34 -48H-20M-27 -64V-41M14 -91H28M21 -104V-84M32 -45H46M39 -58V-38", "transparent", "#966577", 1.8)
      ink(p, "M16 0V-21Q29 -38 42 -21V0Z", "#2b234b")
      break
    case "stone":
      ink(p, "M-44 0V-12H-35V-111H-47V-123H39V-111H30V-12H41V0Z", "#9a79a9", "#543f68", 2)
      ink(p, "M-23 -15V-101H-17V-15ZM-3 -15V-101H3V-15ZM17 -15V-101H21V-15Z", "#d6afc8")
      p.save()
      ink(p, "M-31 -109H29M-41 -117H32M-30 -12H27M-25 -93H-17M13 -43H20", "transparent", "#f6d7e28f", 2)
      ink(p, "M-10 -65L0 -76L10 -65L0 -54Z", "#eae6c8", "#5b4e77", 1.6)
      p.translate(0, -129)
      p.scale(.35, .35)
      crystal(p, light, color, dark)
      p.restore()
      break
    case "wind":
      ink(p, "M-46 4L-42 -12L-32 -14L-25 -73L-8 -91L16 -86L29 -52L45 -44L48 4Z",
        shade(p, -91, 11, "#dabbde", "#8f7cad", "#5d5b92"), "#615a8b", 2)
      ink(p, "M-42 -13L-31 -20L-24 -74L-10 -89L-1 -71L-9 -58L-8 -16L-26 1Z", "#f8e6ad9b")
      ink(p, "M-57 -12Q-43 -30 -17 -21Q-10 -36 13 -26Q30 -35 51 -23Q68 -17 62 -5Q37 7 -32 4Q-54 4 -57 -12Z", "#e8e9ffb6")
      break
    case "storm":
      ink(p, "M-48 6L-39 -15L-11 -26L10 -19L28 -23L51 1L46 9Z", "#534d80", "#3d3e65", 2)
      crystal(p, light, color, dark)
      p.save()
      p.translate(30, 0)
      p.scale(.58, .58)
      crystal(p, light, color, dark)
      p.restore()
  }
}

const landmarkCache = new Map<string, HTMLCanvasElement>()
function landmark(p: Pen, world: World, layer: Layer) {
  const key = `${world.id}/${layer}`
  let tile = landmarkCache.get(key)
  if (!tile) {
    tile = document.createElement("canvas")
    tile.width = 680
    tile.height = layer === "far" ? 576 : 504
    const ctx = tile.getContext("2d")
    if (!ctx) return
    ctx.setTransform(2, 0, 0, 2, 340, 372)
    paintLand(ctx, world, layer)
    landmarkCache.set(key, tile)
  }
  p.drawImage(tile, -170, -186, 340, tile.height / 2)
}

function ridge(p: Pen, world: World, travel: number) {
  // Overlapping ridges fill the horizon between the larger landmark silhouettes.
  const haze = travel * .13 % 480
  p.save()
  p.translate(-haze, 0)
  p.fillStyle = shade(p, 170, 350, world.horizon, world.ground, world.ground)
  for (let i = 0; i < 3; i++) {
    p.save()
    p.translate(i * 480, 0)
    ink(p, "M0 291Q69 264 121 217Q164 168 213 225Q242 250 270 241Q335 202 366 252Q408 281 480 291V353H0Z", p.fillStyle)
    p.restore()
  }
  p.restore()
}

const trailEdge = "M0 398Q206 375 483 395Q733 410 960 386"
let road: Path2D | undefined
const trailPaint: Record<World["id"], { edge: string; pigment: string; trim: string }> = {
  leaf: { edge: "#8d6250", pigment: "#f8b771", trim: "#ffe4a5" },
  water: { edge: "#b67f62", pigment: "#f5bc7c", trim: "#fff1b3" },
  fire: { edge: "#56394e", pigment: "#a56570", trim: "#ffc896" },
  storm: { edge: "#4b4c75", pigment: "#8a7aab", trim: "#cec9f4" },
  ice: { edge: "#84b0cf", pigment: "#abd8ef", trim: "#fbffff" },
  shade: { edge: "#473f69", pigment: "#635b86", trim: "#b6a9d8" },
  wind: { edge: "#8e779f", pigment: "#c2a7b9", trim: "#fff0d0" },
  stone: { edge: "#614975", pigment: "#927fa9", trim: "#d8c7e4" },
}

function trail(p: Pen, world: World, travel: number, wide: number) {
  const { edge, pigment, trim } = trailPaint[world.id]
  p.fillStyle = shade(p, 385, 503, trim, world.road, pigment)
  const path = road ??= new Path2D(trailEdge + "V489Q708 463 503 487Q259 514 0 490Z")
  p.fill(path)
  ink(p, trailEdge, "transparent", edge, 4)
  ink(p, "M0 408Q198 386 483 407Q731 421 960 397", "transparent", trim + "b0", 2.5)
  ink(p, "M0 489Q223 513 503 487Q731 464 960 489", "transparent", edge, 5)
  ink(p, "M2 477Q221 502 503 477Q732 454 958 479", "transparent", trim + "87", 1.5)

  p.save()
  p.clip(path)
  for (let i = 0; i < 35; i++) {
    const x = wrap(i * 38 - travel, 1330) - 50
    const y = 402 + spread(i + 21) * 90
    const size = 2 + spread(i + 11) * 6
    oval(p, x, y, size * wide, 1 + size * .15, edge + "65")
    oval(p, x - 1, y - 1, size * .7 * wide, 1, trim + "b4")
  }
  if (world.id === "shade" || world.id === "stone" || world.id === "storm" || world.id === "wind") {
    for (let i = 0; i < 14; i++) {
      const x = wrap(i * 88 - travel, 1232) - 66
      p.save()
      p.translate(x, 433 + (i % 2) * 29)
      ink(p, "M-38 -10L27 -12L43 5L23 13L-34 12L-49 3Z", edge + "35", trim + "68", 1.45)
      ink(p, "M-40 -7L24 -9L36 4", "transparent", trim + "a4", 1)
      p.restore()
    }
  }
  p.restore()
}

function borderDetail(p: Pen, world: World, i: number) {
  const { light, color, dark } = elements[world.id]
  oval(p, 0, 2, 20, 4, "#1a25343b")
  switch (world.id) {
    case "leaf":
      ink(p, "M-17 1Q-17 -8 -23 -14Q-12 -14 -8 -4Q-11 -22 0 -26Q4 -17 4 -7Q9 -20 20 -19Q15 -12 12 -2Z",
        shade(p, -26, 4, "#d8eb8d", "#7aba73", "#367661"))
      oval(p, i % 2 ? -7 : 8, -12, 3.4, 3, i % 2 ? "#ffc2cf" : "#fff0a9")
      break
    case "water":
      ink(p, "M-12 1Q-13 -10 -7 -15Q0 -22 8 -14Q14 -10 13 1Z", "#ffe3b5", "#ac8177", 1.4)
      ink(p, "M-8 -2L-7 -10M-2 -3L-1 -14M4 -3L6 -12M9 -2L11 -8", "transparent", "#cc9c8d", 1.4)
      oval(p, 19, 1, 5, 2.8, "#aedcc7")
      break
    case "fire":
      ink(p, "M-19 2L-16 -11L-6 -16L0 -6L6 -20L15 -18L21 -3L18 4Z", "#593855", "#422b46", 1.45)
      ink(p, "M-14 -9L-6 -10L-2 -3L7 -6L12 -1", "transparent", "#fb9c67", 1.65)
      break
    case "ice":
      ink(p, "M-17 2L-19 -8L-10 -19L-3 -9L2 -27L10 -23L16 -7L13 3Z", shade(p, -27, 3, "#efffff", "#a8dafa", "#7f9ece"), "#a7ddeb", 1.4)
      ink(p, "M2 -24L3 -9L11 -4M-12 -16L-8 -8", "transparent", "#ffffff", 1.25)
      break
    case "shade":
      ink(p, "M-12 2V-8Q-4 -14 3 -9Q9 -14 16 -7V2Z", "#524161", "#3b3155", 1.45)
      ink(p, "M-3 -7L0 -12L5 -10L7 -6Z", "#ffe1ac")
      break
    default:
      ink(p, "M-18 3L-16 -8L-3 -16L7 -9L15 -14L22 -4L18 4Z",
        shade(p, -16, 4, light, color, dark), dark, 1.25)
      ink(p, "M-13 -7L-3 -14L4 -8M11 -10L17 -5", "transparent", "#ffffff8f", 1.3)
  }
}

function spread(index: number) {
  return ((index * 73 + 49) % 101) / 101
}

const wrap = (value: number, range: number) => ((value % range) + range) % range

export function landscape(p: Pen, world: World, time: number, travel: number, wide: number) {
  p.fillStyle = shade(p, 0, 446, world.sky, world.horizon, world.horizon)
  p.fillRect(0, 0, 960, 540)
  const high = world.id === "shade" || world.id === "stone" || world.id === "storm"
  const night = world.id === "shade" || world.id === "stone"
  const sunX = world.id === "fire" ? 225 : 742
  const sunY = world.id === "storm" ? 102 : 118
  oval(p, sunX, sunY, 126, 126, glow(p, sunX, sunY, 126, night ? "#dacfee9c" : "#fff6b8ac", "#fff0ad3d", "#fff4cd00"))
  oval(p, sunX, sunY, 56, 56, shade(p, sunY - 56, sunY + 56, "#ffffef", high ? "#eee0cd" : "#ffe99b", "#ffd795"))
  oval(p, sunX - 18, sunY - 19, 9, 6, "#fffcff82")
  if (night) {
    oval(p, sunX + 19, sunY + 14, 11, 8, "#baa9c15e")
    oval(p, sunX - 20, sunY + 26, 8, 5, "#baa9c15e")
    for (let i = 0; i < 22; i++) {
      const x = wrap(i * 79 - travel * .04, 960)
      const y = 16 + spread(i + 4) * 158
      if (i % 5 === 0) glint(p, x, y, 3 + spread(i) * 4, "#fff5d2c7")
      else oval(p, x, y, 1.5, 1.5, "#f3dcffb8")
    }
  }

  for (let i = 0; i < 7; i++) {
    const x = wrap(i * 184 + time * 7 - travel * .09, 1250) - 115
    const y = 72 + spread(i + 8) * 124
    p.save()
    p.translate(x, y)
    ink(p, "M-70 10Q-80 -9 -51 -11Q-47 -30 -22 -26Q-5 -45 14 -27Q39 -42 55 -16Q83 -15 79 9Q62 20 -61 18Z", shade(p, -35, 24, high ? "#e4d9ff66" : "#fffffbe0", high ? "#e0ceff36" : "#fffffba4", high ? "#aaa0d684" : "#d8eff499"))
    ink(p, "M-57 -6Q-45 -21 -29 -17Q-16 -31 -4 -26M26 -24Q41 -29 50 -17", "transparent", high ? "#ffffff25" : "#ffffff87", 2)
    p.restore()
  }

  ridge(p, world, travel)
  for (let i = 0; i < 7; i++) {
    p.save()
    p.translate(wrap(i * 246 - travel * .23, 1722) - 148, 305 + spread(i) * 44)
    p.scale(1.36, 1.24)
    p.globalAlpha = .64
    landmark(p, world, "far")
    p.restore()
  }
  p.fillStyle = shade(p, 304, 537, world.ground, world.ground, world.sky)
  p.fillRect(0, 325, 960, 215)
  if (world.id === "water" || world.id === "ice") {
    for (let i = 0; i < 21; i++) {
      const x = wrap(i * 62 + time * 11 - travel * .38, 1302) - 50
      oval(p, x, 330 + spread(i + 24) * 55, 14 + spread(i) * 25, 1 + spread(i) * 1.6, "#e9ffff75")
    }
  } else if (world.id === "fire") {
    ink(p, "M0 364Q95 333 232 350T473 349T721 350T960 345V359Q843 373 722 361T466 361T232 362T0 384Z",
      shade(p, 336, 384, "#f59274", "#f3875c", "#b7487a"))
    for (let i = 0; i < 8; i++) {
      const x = wrap(i * 143 + time * 21 - travel * .36, 1144) - 28
      oval(p, x, 352 + spread(i + 8) * 9, 9 + spread(i) * 21, 1, "#ffe8a290")
    }
  }
  for (let i = 0; i < 10; i++) {
    const x = wrap(i * 132 - travel * .56, 1320) - 95
    p.save()
    p.translate(x, 335 + spread(i) * 48)
    const scale = .64 + spread(i + 1) * .68
    p.scale(scale * wide, scale)
    oval(p, 0, 3, 50, 7, "#2126413b")
    landmark(p, world, "near")
    p.restore()
  }
  trail(p, world, travel, wide)
  for (let i = 0; i < 21; i++) {
    const x = wrap(i * 53 - travel * .91, 1113) - 64
    const y = i % 2 === 0 ? 382 + spread(i + 17) * 12 : 502 + spread(i + 17) * 26
    const scale = (i % 2 === 0 ? .52 : .83) + spread(i) * .4
    p.save()
    p.translate(x, y)
    p.scale(scale * wide, scale)
    borderDetail(p, world, i)
    p.restore()
  }

  for (let i = 0; i < 15; i++) {
    const x = wrap(i * 97 + time * (world.id === "ice" ? 27 : 11), 1000) - 20
    const y = 42 + wrap(spread(i + 9) * 470 + time * (world.id === "ice" ? 29 : -9), 470)
    const color = high ? "#f9d2a8d0" : "#ffffd69c"
    if ((world.id === "ice" && i % 3 === 0) || (world.id === "stone" && i % 4 === 0)) {
      glint(p, x, y, 4, "#f4ffffc4")
    } else if (world.id === "leaf") {
      oval(p, x, y, 4, 2, "#f5fd9f")
    } else {
      oval(p, x, y, 1.5 + spread(i) * 2, 1.5 + spread(i) * 2, color)
    }
  }
}

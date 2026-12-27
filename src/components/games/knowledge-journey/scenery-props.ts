import { glow, ink, shade } from "../cartoon-art"
import type { Encounter } from "./data"
import { crystal, glint, oval } from "./scenery-shapes"

type Pen = CanvasRenderingContext2D

function chest(p: Pen, open: number, time: number) {
  ink(p, "M-56 -15H52L44 23Q43 29 36 29H-40Q-47 29 -48 23Z",
    shade(p, -16, 29, "#d78e50", "#ac583c", "#69384b"), "#583243", 3)
  ink(p, "M-56 -15H52L42 -8H-45Z", "#4e2b4a", "#6d3a48", 2)
  ink(p, "M-47 2Q-24 -3 -8 1M10 12Q24 8 45 9M-44 19Q-30 18 -22 19",
    "transparent", "#f4a96398", 2)
  ink(p, "M-50 -7L-41 -7L-36 27H-43ZM39 -8L48 -10L42 24L34 27Z",
    shade(p, -8, 28, "#fff1a5", "#e7ae53", "#a36540"), "#965831", 1.5)
  p.save()
  p.translate(-open * 4, -open * 23)
  p.rotate(-open * .27)
  ink(p, "M-56 -14Q-58 -48 -26 -62H27Q53 -57 53 -14Z",
    shade(p, -63, -14, "#ffd183", "#e08843", "#9a4843"), "#643649", 3)
  ink(p, "M-48 -26Q-40 -51 -21 -54H24", "transparent", "#ffe3a5a8", 3)
  ink(p, "M-46 -15Q-47 -44 -28 -59H-17Q-34 -43 -35 -15ZM28 -15V-59Q40 -57 43 -51L39 -15Z",
    shade(p, -60, -15, "#fff8c5", "#ffcd66", "#cc7d3d"), "#af6c36", 1.5)
  ink(p, "M-56 -20H52V-13H-56Z", "#d9a755", "#88523d", 2)
  p.restore()
  if (open > .1) {
    p.save()
    p.globalAlpha *= open
    oval(p, 1, -13, open * 31, open * 22, glow(p, 1, -13, 31, "#fffbbd", "#ffd078a0", "#ffd07800"))
    glint(p, -11, -22 - open * 22, 7 + Math.sin(time * 4) * 2, "#fff0a8")
    glint(p, 17, -8 - open * 31, 6, "#fff6c1")
    p.restore()
  }
  ink(p, "M-11 -22H12L15 -17L12 5H-12L-15 -17Z",
    shade(p, -22, 5, "#fff7ae", "#f4c96c", "#be8247"), "#955a38", 2)
  ink(p, "M-3 -13Q0 -18 4 -13L2 -7L4 -3H-3L-1 -7Z", "#68413a")
  for (const x of [-44, 43]) oval(p, x, 3, 2.6, 2.6, "#fff4b5", "#9c663e")
}

function boulder(p: Pen, open: number) {
  p.translate(open * 24, open * 15)
  p.globalAlpha *= 1 - open * .8
  ink(p, "M-65 8L-65 -17L-52 -47L-29 -67L19 -74L49 -55L63 -22L61 7L36 21L-35 19Z",
    shade(p, -72, 20, "#d7c6d6", "#8e819c", "#584961"), "#514258", 3)
  ink(p, "M-52 -47L-29 -67L19 -74L29 -58L-7 -43L-39 -23L-65 -17Z", "#ecd8d580")
  ink(p, "M29 -58L49 -55L63 -22L61 7L36 21L26 -10L38 -31Z", "#5c4f698a")
  ink(p, "M-7 -43L-16 -20L1 -14L-4 5L9 15M29 -58L20 -38L38 -31L30 -21M-65 -17L-39 -23L-16 -20",
    "transparent", "#5a4b64", 2.2)
  ink(p, "M-53 -41L-42 -46L-32 -52M-7 -41L-14 -21L4 -15M45 -44L49 -40", "transparent", "#faf0e980", 2)
  oval(p, -40, 5, 5, 2.2, "#5b4c648c")
  oval(p, 44, -13, 4.5, 1.8, "#e7d1d299")
}

function gate(p: Pen, time: number, open: number, color: string) {
  ink(p, "M-56 17V-45Q-14 -105 0 -105Q24 -102 56 -45V17Z",
    shade(p, -105, 17, "#28264e", "#504a83", "#352746"))
  oval(p, 0, -30, 50, 63, glow(p, 0, -30, 61,
    open ? "#deffef" : "#f0e2ff", open ? "#65ebbd99" : color + "a0", "#7364bd00"))
  ink(p, "M-69 16V-50Q-56 -82 0 -109Q51 -86 69 -50V16H50V-45Q40 -67 0 -90Q-42 -69 -50 -45V16Z",
    shade(p, -109, 16, "#ead0dd", "#9d82b5", "#564570"), "#534369", 2.5)
  ink(p, "M-58 11V-47Q-45 -73 0 -99Q45 -73 58 -47V11", "transparent", "#fff0df94", 2)
  ink(p, "M-67 -24H-51M-67 -41H-51M52 -24H68M51 -41H68M-40 -80L-34 -64M40 -80L34 -64",
    "transparent", "#645174a6", 2)
  ink(p, "M-10 -100L0 -116L12 -101L0 -88Z", "#ffe595", "#8763a0", 2)
  for (let i = 0; i < 3; i++) {
    const wave = (Math.sin(time * 2.4 + i * 2) + 1) / 2
    oval(p, wave * 12 - 6, -31, 22 + 19 * wave, 33 + 13 * wave,
      "#ffffff00", open ? "#a7ffe1ad" : "#eee8ff99", 1.25)
  }
  ink(p, "M-72 10H-47L-44 23H-75ZM47 10H72L75 23H44Z", "#ad90bc", "#5d4c75", 2)
}

function shrine(p: Pen, heal: boolean, time: number, open: number, color: string) {
  const hue = heal ? "#72dfb3" : color
  ink(p, "M-41 13L-34 -4L34 -4L41 13L34 22H-34Z",
    shade(p, -4, 22, "#d7d1e4", "#9180ab", "#55486f"), "#544467", 2)
  oval(p, 0, -4, 33, 9, "#c9bdde", "#635783", 1.5)
  oval(p, 0, -4, 22, 5, hue, "#f8e9ffaa", 1.5)
  p.save()
  p.translate(0, Math.sin(time * 3) * 4 - 14 - open * 18)
  oval(p, 0, -26, 50, 55, glow(p, 0, -26, 55, "#fffadc8c", hue + "42", hue + "00"))
  crystal(p, heal ? "#daffe7" : "#fff4c1", hue, "#444d83")
  if (heal) {
    ink(p, "M-5 -51H5V-41H15V-31H5V-21H-5V-31H-15V-41H-5Z", "#f2fff6", "#2e876f", 1.35)
  }
  glint(p, 31, -49, 7 + 2 * Math.sin(time * 3), "#fff8d6")
  glint(p, -32, -13, 5, "#ffffff")
  p.restore()
}

export function prop(p: Pen, event: Encounter, time: number, opening: number, color: string, wide: number) {
  p.save()
  p.translate(690, 418)
  p.scale(wide, 1)
  oval(p, 0, 21, 68, 13, "#22183938")
  if (event === "chest") chest(p, opening, time)
  else if (event === "block") boulder(p, opening)
  else if (event === "gate") gate(p, time, opening, color)
  else shrine(p, event === "heal", time, opening, color)
  p.restore()
}

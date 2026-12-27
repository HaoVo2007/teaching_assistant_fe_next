import { drawPerson, glow, ink, shade } from "../cartoon-art"
import { oval } from "../knowledge-journey/scenery-shapes"
import type { Side, Teams } from "./engine"

type Pen = CanvasRenderingContext2D
const number = (i: number) => ((Math.imul(i + 17, 2791) ^ Math.imul(i + 73, 1943)) & 1023) / 1023
const clouds = "M-61 8Q-70 -6 -51 -13Q-48 -30 -28 -26Q-9 -52 18 -28Q36 -35 53 -15Q74 -17 78 1Q72 18 44 18H-44Q-60 16 -61 8Z"

export function line(p: Pen, points: ReadonlyArray<readonly [number, number]>, color: string, width: number) {
  p.beginPath()
  for (const [x, y] of points) p.lineTo(x, y)
  p.strokeStyle = color
  p.lineWidth = width
  p.lineCap = "round"
  p.lineJoin = "round"
  p.stroke()
}

function tree(p: Pen, i: number) {
  ink(p, "M-12 12L-7 -26L-15 -51L-8 -57L3 -43L14 -60L22 -57L9 -25L12 12Z",
    shade(p, -60, 12, "#c58b60", "#98694e", "#614755"), "#574b50", 1.4)
  const highlight = i % 2 === 0 ? "#c0e68b" : "#d2e591"
  ink(p, "M-45 -41Q-63 -63 -44 -83Q-23 -102 -6 -88Q13 -117 38 -93Q55 -90 55 -74Q75 -59 55 -41Q38 -28 17 -36Q2 -26 -16 -36Q-31 -29 -45 -41Z",
    shade(p, -102, -34, highlight, "#73b979", "#32816d"), "#3b8a6e", 1.7)
  ink(p, "M-42 -71Q-29 -86 -16 -82M8 -91Q23 -103 37 -89M37 -69Q51 -77 55 -60", "transparent", "#e6f9baaa", 2)
}

export function makeArena(teams: Teams) {
  const canvas = document.createElement("canvas")
  canvas.width = 1920
  canvas.height = 1080
  const p = canvas.getContext("2d")
  if (!p) return canvas
  p.scale(2, 2)
  p.fillStyle = shade(p, 0, 274, "#4baae7", "#92e0ef", "#e4f5bd")
  p.fillRect(0, 0, 960, 540)
  oval(p, 735, 80, 104, 104, glow(p, 735, 80, 104, "#fff5bc", "#fff4a173", "#ffedb000"))
  oval(p, 735, 80, 36, 36, shade(p, 43, 118, "#fffce9", "#fff1a0", "#ffcf80"), "#fffbe1", 2)
  ink(p, "M0 206Q79 148 154 167Q223 52 306 142Q376 174 414 181Q475 97 545 176Q581 204 627 193Q738 89 819 150Q880 161 960 124V287H0Z",
    shade(p, 96, 271, "#b1e5bd", "#82c6a8", "#5b9e91"))
  ink(p, "M0 243Q173 148 263 211Q345 246 422 208Q495 181 579 236Q691 179 774 197Q877 211 960 195V297H0Z",
    shade(p, 164, 294, "#bfde92", "#7ab276", "#4a8c68"))
  for (let i = 0; i < 14; i++) {
    const s = .35 + number(i) * .49
    p.save(); p.translate(i * 73, 267 + number(i + 25) * 21); p.scale(s, s); tree(p, i); p.restore()
  }
  p.fillStyle = shade(p, 247, 540, "#a4db7d", "#79bb65", "#2f7a5c")
  p.fillRect(0, 263, 960, 277)
  for (const side of [0, 1] as const) stands(p, side, teams[side].color)

  for (let i = 0; i < 30; i++) {
    const x = i * 34
    line(p, [[x, 281], [x + 12, 258]], "#8a664f", 4)
    line(p, [[x + 1, 278], [x + 12, 258]], "#e9b77c", 2)
  }
  line(p, [[0, 264], [960, 264]], "#9d7354", 6)
  line(p, [[0, 261], [960, 261]], "#f8d491", 4)

  const track = "M0 326Q256 295 480 310Q719 295 960 326V489Q705 465 480 481Q247 465 0 489Z"
  ink(p, track, shade(p, 306, 490, "#f5ce91", "#ecc18a", "#c17a58"), "#735847", 2.5)
  ink(p, "M0 331Q260 300 480 315Q719 300 960 331M0 476Q228 455 480 469Q722 455 960 476",
    "transparent", "#fff0c3", 2.6)
  p.save(); p.clip(new Path2D(track))
  for (let i = 0; i < 195; i++) {
    const x = number(i + 155) * 980
    const y = 313 + number(i + 535) * 176
    const s = 1 + number(i + 18) * 4
    oval(p, x, y, s, .48 + s * .15, i % 3 ? "#9d644542" : "#fff1c568")
  }
  p.restore()
  for (let i = 0; i < 39; i++) {
    const x = i * 26 + number(i) * 16
    const y = (i % 2 ? 496 : 283) + number(i * 3) * 20
    const s = .45 + number(i + 18) * .8
    p.save(); p.translate(x, y); p.scale(s, s)
    ink(p, "M-16 4Q-19 -7 -24 -9Q-14 -8 -8 -1Q-13 -19 -7 -24Q0 -15 1 -3Q6 -17 16 -18Q14 -8 9 -1Q18 -9 25 -4L18 4Z",
      shade(p, -24, 6, "#d7ed84", "#87bf65", "#479366"))
    if (i % 4 === 0) {
      const petal = i % 3 ? "#ffbf9d" : "#d8c8ff"
      for (const [dx,dy] of [[-3,0],[3,0],[0,-3],[0,3]]) oval(p, dx, -15 + dy, 2.6, 2.6, petal)
      oval(p, 0, -15, 2.2, 2.2, "#fff5ba")
    }
    p.restore()
  }
  return canvas
}

function stands(p: Pen, side: Side, color: string) {
  p.save()
  p.translate(side === 0 ? 40 : 600, 255)
  ink(p, "M-15 6L-12 -66L24 -92H292L326 -66L328 6Z",
    shade(p, -92, 10, "#b17d5c", "#956448", "#5f514c"), "#68534e", 2)
  ink(p, "M-21 -57L20 -95H293L331 -57H314L284 -79H27L1 -57Z",
    shade(p, -96, -55, "#ffdf94", color, color), "#355071", 2)
  ink(p, "M-11 -51H320V-47H-11ZM-12 -29H324V-25H-12ZM-14 -7H326V-3H-14Z", "#ffe6aa")
  for (let i = 0; i < 9; i++) {
    const x = i * 37 - 2
    line(p, [[x, -47], [x, 5]], "#644a4e", 3)
    line(p, [[x + 2, -47], [x + 2, 4]], "#dbab78", 1.4)
  }
  p.restore()
}

export function atmosphere(p: Pen, time: number, teams: Teams, cheer: Side | undefined, force: number) {
  for (let i = 0; i < 5; i++) {
    const x = (i * 227 + time * (4 + i % 2)) % 1135 - 78
    const s = .64 + number(i + 71) * .56
    p.save(); p.translate(x, 65 + number(i + 4) * 46); p.scale(s, s)
    ink(p, clouds, shade(p, -44, 18, "#ffffff", "#f2fff8", "#c3ebec"))
    ink(p, "M-40 -10Q-31 -27 -15 -22M3 -32Q14 -34 25 -21", "transparent", "#ffffff", 2)
    p.restore()
  }
  p.beginPath(); p.moveTo(0, 104); p.quadraticCurveTo(480, 188, 960, 104)
  p.strokeStyle = "#594d61";p.lineWidth = 1.7;p.stroke()
  const pennants = [teams[0].color, "#ffcf55", "#9068d8", teams[1].color, "#50b9a3"]
  for (let i = 0; i < 27; i++) {
    const x = i * 36 + 11, u = x / 960
    p.save();p.translate(x, 104 + 168 * u * (1-u));p.rotate(Math.sin(time * 3 + i * .84) * .15)
    ink(p, "M-10 0L11 0L1 26Z", pennants[i % 5], "#604d6882", 1)
    ink(p, "M-7 3H6L-1 19Z", "#ffffff25")
    p.restore()
  }
  const balloonColors = ["#f496ba", "#ffcb4e", "#6cc9e5", "#c5adef"]
  for (let i = 0; i < 8; i++) {
    const x = (i < 4 ? 16 : 847) + (i % 4) * 21 + Math.sin(time * 1.4 + i) * 3
    const y = 138 + number(i + 60) * 35 + Math.cos(time + i) * 4
    p.beginPath();p.moveTo(x, y + 18);p.quadraticCurveTo(x - 9, y + 36, i < 4 ? 52 : 912, 217)
    p.strokeStyle="#564c686e";p.lineWidth=1;p.stroke()
    oval(p,x,y,12,17,glow(p,x,y,18,"#fff7e6",balloonColors[i%4],"#774b7e"))
    oval(p,x-4,y-5,2.1,4,"#fff9e89a")
  }
  for (const side of [0, 1] as const) {
    const active = cheer === side
    for (let i = 0; i < 19; i++) {
      const x = (side ? 610 : 49) + i % 10 * 31 + (i >= 10 ? 13 : 0)
      const y = 220 + (i >= 10 ? 33 : 0)
      const wave = Math.sin(time * (active ? 7 : 3) + i * 1.43)
      const jump = active ? Math.max(0, wave) * (3 + force * 4) : Math.abs(wave) * 1.5
      p.save(); p.translate(x, y - jump); p.scale(i >= 10 ? .69 : .58, i >= 10 ? .69 : .58)
      drawPerson(p, i + side * 4, i % 3 ? teams[side].color : pennants[i % 5], wave * .22, 0, false, undefined,
        { reach: active ? .95 : .35, blink: wave > .98, dizzy: false })
      if (i % 6 === 0) {
        line(p, [[11, -15], [14, -38]], "#694650", 1.5)
        ink(p, "M14 -38L31 -38L26 -30L13 -29Z", teams[side].color, "#fff4d4", 1)
      }
      p.restore()
    }
    p.save(); p.translate(side ? 758 : 202, 261)
    ink(p, "M-95 -13H95L81 16H-81Z", teams[side].color, "#fff1c9", 2)
    p.font = "900 16px system-ui";p.textAlign = "center";p.textBaseline = "middle"
    p.fillStyle = "#173653";p.strokeStyle="#173653";p.lineWidth=3;p.strokeText(teams[side].name,0,1,157)
    p.fillStyle = "#fffdf0";p.fillText(teams[side].name,0,1,157)
    p.restore()
  }
}

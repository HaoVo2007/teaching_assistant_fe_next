import { drawPerson, ink, shade } from "../cartoon-art"
import { glint, oval } from "../knowledge-journey/scenery-shapes"
import type { Land, Tile } from "./board"
import { colors, lightColors, type Move } from "./engine"

export type Pen = CanvasRenderingContext2D
type Paint = string | CanvasGradient
export function polygon(p: Pen, points: readonly (readonly [number, number])[], fill: Paint, stroke?: string, width = 1) {
  p.beginPath()
  for (const [x,y] of points) p.lineTo(x,y)
  p.closePath()
  p.fillStyle = fill
  p.fill()
  if (stroke) {
    p.strokeStyle = stroke
    p.lineWidth = width
    p.lineJoin = "round"
    p.stroke()
  }
}

export function wash(p: Pen, top: number, bottom: number, first: string, last: string) {
  const gradient = p.createLinearGradient(0, top, 0, bottom)
  gradient.addColorStop(0, first)
  gradient.addColorStop(1, last)
  return gradient
}

export const palette: Record<Land, readonly [string, string, string]> = {
  grass: ["#d9f592", "#91ce62", "#508f57"], forest: ["#bce893", "#67b775", "#33775e"],
  farm: ["#ffe8a1", "#dda963", "#976448"], gold: ["#f8db87", "#dba05a", "#8e5c47"],
  diamond: ["#caffee", "#70c5df", "#4e7da9"], castle: ["#f2dfff", "#b8a1df", "#745ba1"],
  mountain: ["#e3e9f0", "#a0aec5", "#65728e"], water: ["#9af4ed", "#47bddd", "#2c7fa6"],
  base: ["#eff7ae", "#b3d26d", "#6a9a53"], wild: ["#aac4a6", "#799e89", "#577c71"],
}

function tree(p: Pen, x: number, y: number, scale: number) {
  p.save(); p.translate(x,y); p.scale(scale,scale)
  oval(p, 0, 1, 10, 3, "#235c4e50")
  ink(p,"M-2 1L-1 -13H3L4 0Q0 3 -2 1Z","#986143","#714f43",.8)
  ink(p,"M-12 -9Q-9 -9 -7 -16Q-10 -16 -7 -20Q-3 -24 0 -30Q6 -25 9 -19Q12 -16 7 -15Q9 -11 13 -8Q14 -4 6 -4Q0 -1 -7 -5Q-13 -5 -12 -9Z",
    shade(p,-30,-3,"#dbf29c","#68be70","#36866b"),"#3f8068",1)
  ink(p,"M-8 -12Q-2 -9 4 -12M-5 -20Q0 -17 4 -19","transparent","#e0f7b595",1.3)
  p.restore()
}

function castle(p: Pen, color: string) {
  oval(p, 0, 8, 23, 5, "#39345e55")
  ink(p,"M-20 8V-14H-16V-18H-12V-14H-8V-8H8V-14H12V-18H16V-14H21V8Z",
    wash(p,-18,10,"#fff9ea","#9f9cc0"),"#6d6492",1.25)
  ink(p,"M-9 -7L-9 -25H-5V-22H-2V-27H2V-22H5V-25H9V-7Z",
    wash(p,-26,-6,"#fdf5e1","#c1b8d9"),"#6d6492",1.3)
  ink(p,"M-5 8V0Q0 -8 5 0V8Z","#5a496e")
  ink(p,"M-16 -8V-4M15 -8V-4M0 -16V-13M-20 2H-9M9 2H20","transparent","#8278a3",1.3)
  flag(p,2,-25,color,0,.52)
}

export function crystal(p: Pen, x: number, y: number, size: number) {
  p.save();p.translate(x,y);p.scale(size,size)
  polygon(p,[[0,-20],[10,-9],[8,4],[0,10],[-9,4],[-11,-9]],wash(p,-20,10,"#c6ffff","#4b8bd9"),"#428aa8",1)
  polygon(p,[[0,-20],[3,-7],[0,10],[-11,-9]],"#baffffad")
  polygon(p,[[3,-7],[10,-9],[8,4],[0,10]],"#538cde")
  glint(p,4,-10,2.4,"#fffdf2")
  p.restore()
}

export function gold(p: Pen, x: number, y: number, size: number) {
  p.save();p.translate(x,y);p.scale(size,size)
  polygon(p,[[-12,2],[-7,-8],[6,-11],[13,-4],[11,4],[-4,8]],wash(p,-11,7,"#fff4a2","#cf7922"),"#ad6826",1)
  polygon(p,[[-7,-8],[6,-11],[11,-6],[3,-1],[-8,-2]],"#ffdc65")
  polygon(p,[[3,-1],[11,-6],[13,-4],[11,4],[-4,8]],"#e89d35")
  glint(p,4,-6,2.1,"#fffce2")
  p.restore()
}

export function flag(p: Pen, x: number, y: number, color: string, time: number, scale = 1) {
  p.save();p.translate(x,y);p.scale(scale,scale)
  ink(p,"M-1 4V-23H1V4Z","#fff4c7","#624f4e",.8)
  const w = Math.sin(time * 5 + x) * 2
  p.beginPath(); p.moveTo(1,-22);p.bezierCurveTo(8,-25+w,13,-19+w,20,-22);p.lineTo(16,-16)
  p.lineTo(20,-11);p.quadraticCurveTo(10,-8+w,1,-12);p.closePath()
  p.fillStyle = shade(p,-25,-8,"#fff4cc",color,color);p.fill();p.strokeStyle="#433753";p.lineWidth=.9;p.stroke()
  oval(p,0,-23,1.8,1.8,"#fff1af","#a67846",.5)
  p.restore()
}

function shield(p: Pen, color: string) {
  ink(p,"M0 -15Q7 -11 14 -10L12 3Q10 10 0 16Q-10 10 -12 3L-14 -10Q-7 -11 0 -15Z",
    shade(p,-15,16,"#fffbc6",color,"#435f90"),"#43557b",1.35)
  ink(p,"M0 -11V11M-9 -7L0 -11L9 -7","transparent","#fff7cdbb",1.4)
  glint(p,0,0,4.3,"#fff6c0")
}

function bridge(p: Pen) {
  ink(p,"M-19 7V0Q0 -26 19 0V7Q0 -12 -19 7Z",wash(p,-13,8,"#f9d278","#9b5c3e"),"#754533",1.3)
  for (let n=-12;n<=12;n+=6) {
    const y = -10 + n*n*.04
    polygon(p,[[n-1,y],[n+1,y],[n+1,y+7],[n-1,y+7]],"#8c4d3a")
  }
  ink(p,"M-18 -2Q0 -23 18 -2M-18 3Q0 -17 18 3","transparent","#ffe49a",1.7)
}

export function drawLand(p: Pen, tile: Tile, time: number) {
  // Details use local tile units and stay legible even on the 10 × 10 board.
  const { land } = tile
  if (land === "water") {
    for (let i=0;i<3;i++) {
      const x = 2 + Math.sin(time*2 + i) * 4
      p.save();p.translate(x + (i%2 ? -9 : 6),i*6-5)
      ink(p,"M-11 0Q-5 -3 0 0T11 0","transparent","#effff5a1",1.5);p.restore()
    }
    if (tile.bridge) bridge(p)
    return
  }
  oval(p,-3,8,21,4,"#37594129")
  if (land === "forest") {
    tree(p,-12,6,.81);tree(p,5,5,1.02);tree(p,13,10,.61)
  } else if (land === "farm") {
    polygon(p,[[-24,1],[-11,-10],[18,-8],[24,3],[12,12],[-12,11]],wash(p,-10,12,"#deb070","#bc7c49"),"#a97350")
    for (let n=-13;n<16;n+=8) {
      p.save();p.translate(n,0)
      ink(p,"M-6 8Q-4 0 6 -7","transparent","#f8d586",2)
      ink(p,"M-2 2q-5 -3 -5 -5q3 0 5 2q2 -3 5 -4q0 4 -4 6Z","#75b350")
      p.restore()
    }
  } else if (land === "diamond") {
    crystal(p,-11,4,.61);crystal(p,11,3,.67);crystal(p,0,2,1)
  } else if (land === "gold") {
    gold(p,-10,4,.71);gold(p,10,3,.68);gold(p,1,-4,.95)
  } else if (land === "base" || land === "castle") {
    castle(p,tile.owner === null ? "#9b78d4" : colors[tile.owner])
  } else if (land === "mountain") {
    polygon(p,[[-23,9],[-13,-5],[-6,-14],[5,-4],[14,-11],[24,9],[4,12]],wash(p,-15,12,"#e2e4ed","#72758f"),"#68728b")
    polygon(p,[[-13,-5],[-6,-14],[5,-4],[-1,-5],[-5,-2],[-8,-6]],"#fff8eb")
    polygon(p,[[-6,-2],[5,-4],[13,8],[3,12]],"#858da8")
    polygon(p,[[10,-6],[14,-11],[23,4],[17,0]],"#f0eefa")
  } else if (land !== "wild") {
    for (const [x,y] of [[-13,1],[9,5],[5,-9],[-4,7]]) {
      p.save();p.translate(x,y)
      ink(p,"M0 3Q-4 2 -3 -3Q0 -2 0 0Q1 -4 4 -4Q4 1 0 3Z","#5ea16b")
      oval(p,0,-3,1.4,1.4,"#faffbd")
      p.restore()
    }
  }
}

export function glyph(p: Pen, move: Move | "trophy") {
  switch (move) {
    case "trophy":
      oval(p,0,12,17,4,"#77416542")
      ink(p,"M-11 -12H-19Q-18 -1 -9 0M11 -12H19Q18 -1 9 0","transparent","#e5a239",2.8)
      ink(p,"M-6 13V10H-2V3Q-12 0 -13 -16H13Q12 0 2 3V10H6V13Z",
        shade(p,-17,13,"#fff5ac","#efb537","#b87425"),"#aa6333",1.35)
      glint(p,0,-8,4.5,"#fff9db")
      break
    case "claim": flag(p,-7,7,"#e66f59",0,1.2); break
    case "rush": flag(p,-12,7,"#eb9857",0,.9); flag(p,4,7,"#7b59c8",.5,.9); break
    case "attack":
    case "power":
      ink(p,"M0 -18L4 -7L15 -12L10 -2L18 2L7 7L9 15L0 10L-9 15L-7 7L-18 2L-10 -2L-15 -12L-4 -7Z",shade(p,-18,15,"#fff4a4",move === "power" ? "#ee8d50" : "#e9b349","#d77643"),"#ab6144",1.3)
      glint(p,0,-1,5,"#fffce2")
      break
    case "shield": shield(p,"#72a5e1");break
    case "bridge": bridge(p);break
    case "build":
    case "fort": castle(p,move === "fort" ? "#de8b32" : "#6d9ddb");break
    case "scout":
      oval(p,0,0,15,15,shade(p,-15,15,"#fff7cf","#dd9d56","#9b6355"),"#9c6045",1.3)
      oval(p,0,0,11,11,"#eff8da","#c57e42",1)
      polygon(p,[[6,-8],[4,4],[-7,8],[-4,-3]],"#507db6","#507099")
      polygon(p,[[6,-8],[4,4],[-4,-3]],"#ff9176")
      oval(p,0,0,1.7,1.7,"#fff7df")
  }
}

export function defenses(p: Pen, tile: Tile, team: number, rise = 1) {
  if (tile.defense > 1) {
    const color = lightColors[team]
    p.save()
    p.beginPath();p.rect(-18,14-9*rise,36,9*rise+1);p.clip()
    ink(p,"M-17 13V7H-13V9H-10V7H-6V9H-2V7H2V9H6V7H10V9H13V7H17V13Z",
      wash(p,6,14,"#fff7e5",color),"#655f78",1)
    p.restore()
  }
  if (tile.shield) { p.save();p.translate(-17,-8);p.scale(.46,.46);shield(p,colors[team]);p.restore() }
}

export function hero(p: Pen, team: number, x: number, y: number, size: number, time: number, run: boolean, celebrate = false, action?: { facing: number; reach: number; grip?: { x: number; y: number } }) {
  p.save();p.translate(x,y);p.scale(size,size)
  oval(p,0,1,13,4,"#233e4847")
  if (action) { p.scale(action.facing,1); if (run && !action.grip) p.rotate(.15) }
  if (celebrate) p.translate(0,-Math.abs(Math.sin(time*7))*8)
  ink(p,"M-7 -25Q-15 -19 -19 -3Q-14 1 -4 -5L6 -23Z",shade(p,-25,-3,lightColors[team],colors[team],"#594c8d"),"#5f5674",1.1)
  drawPerson(p,team,colors[team],Math.sin(time*(run ? 19 : 2.5)) * (run ? 1 : .12),.35,false,0,
    { reach: celebrate ? 1 : action?.reach ?? (run ? .72 : .25), blink: Math.sin(time*3)> .98, dizzy:false, grip: action?.grip })
  if (!run && !action) flag(p,12,-7,colors[team],time,.64)
  p.restore()
}

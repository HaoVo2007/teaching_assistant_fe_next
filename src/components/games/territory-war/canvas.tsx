"use client"

import { useEffect, useEffectEvent, useRef, type PointerEvent, type RefObject } from "react"
import { glint, oval } from "../knowledge-journey/scenery-shapes"
import { crystal, defenses, drawLand, flag, glyph, gold, hero, palette, polygon, wash, type Pen } from "./art"
import { difficultyColors, landDifficulty, values, type Tile } from "./board"
import { activeTeam, colors, lightColors, type Match, type Move } from "./engine"

const width = 960, height = 580
export const introMs = 1700
export const actionMs = 1950

const sceneHeight = 510
const plantAt = .54
const flightAt = .59
const landAt = .89
type Projection = { width: number; scale: number; top: number; radius: number; stretch: number }
type Point = { x: number; y: number }

function projection(w: number, h: number, size: number): Projection {
  const scale = Math.min(w / 510, h / sceneHeight) || 1
  const worldWidth = w / scale
  const radius = 452 / (size * 1.5 + .5)
  const stretch = Math.min(1.85, (worldWidth - 64) / (radius * Math.sqrt(3) * (size + .5)))
  return { width: worldWidth, scale, top: (h - sceneHeight * scale) / 2, radius, stretch }
}

function center(tile: Tile, size: number, view: Projection) {
  const { radius, stretch } = view
  return {
    x: view.width / 2 + (tile.col + .5 * (tile.row % 2) - (size - .5) / 2) * radius * Math.sqrt(3) * stretch,
    y: sceneHeight / 2 + (tile.row - (size - 1) / 2) * 1.5 * radius,
    radius,
  }
}

const angles = Array.from({ length: 6 }, (_, i) => (i / 3 - .5) * Math.PI)
function hex(p: Pen, radius: number, stretch: number, y: number, fill: string | CanvasGradient, outline: string, lineWidth = 1) {
  polygon(p, angles.map(a => [Math.cos(a) * radius * stretch, y + Math.sin(a) * radius]), fill, outline, lineWidth)
}

function background(p: Pen, time: number) {
  p.fillStyle = wash(p,0,height,"#86d4d1","#235976")
  p.fillRect(0,0,width,height)
  oval(p,85,93,49,49,"#fff2a6bb")
  for (let n=0;n<6;n++) {
    const x = (95 + n*170 + time*4) % (width+150) - 55
    const y = 85 + 85*(n%3)
    for (let i=0;i<3;i++) oval(p,x+i*24,y+(i%2)*5,32+i*2,10+i*3,"#e8fcf132")
  }
  polygon(p,[[0,396],[90,290],[203,393],[289,293],[395,433],[528,380],[705,295],[809,381],[919,308],[960,352],[960,580],[0,580]],
    wash(p,290,580,"#69bcae","#376785"))
  polygon(p,[[0,482],[110,393],[214,466],[298,432],[442,550],[591,462],[735,428],[844,458],[960,408],[960,580],[0,580]],"#376d8469")
  for (let n=0;n<16;n++) {
    const x = (Math.sin(n*4.47)*.5+.5)*width
    const y = 44+(n*91)%491
    glint(p,x,y,1.4+Math.sin(time*2+n)*.6,"#d7fff1a3")
  }
}

function paintTile(p: Pen, tile: Tile, size: number, view: Projection, time: number, enabled: boolean, hovered: boolean, rise: number, showFlag: boolean) {
  const { x,y,radius } = center(tile,size,view)
  const [high,low,deep] = palette[tile.land]
  const team = tile.owner
  const trim = team === null ? "#3c6b5d" : colors[team]
  p.save();p.translate(x,y)
  hex(p,radius*.965,view.stretch,6,deep,"#234b534f")
  hex(p,radius*.965,view.stretch,0,wash(p,-radius,radius,high,low),trim,team === null ? 1 : 2.5)
  if (team !== null) {
    p.globalAlpha = .39
    hex(p,radius*.9,view.stretch,0,lightColors[team],lightColors[team])
    p.globalAlpha = 1
  }
  p.save();p.scale(radius/31,radius/31)
  drawLand(p,tile,time)
  const level = landDifficulty[tile.land]
  if (level) {
    oval(p,19,14,8,6.6,difficultyColors[level],"#fff5d8",.85)
    p.fillStyle="#fffdf4";p.font="900 9px system-ui";p.textAlign="center";p.textBaseline="middle"
    p.fillText(String(values[tile.land]),19,14)
  }
  if (team !== null && tile.land !== "base") {
    defenses(p,tile,team,rise)
    if (showFlag) flag(p,-17,12,colors[team],time,.77)
    if (tile.defense > 1) {
      p.fillStyle="#352d48";p.font="950 8px system-ui";p.textAlign="center";p.textBaseline="middle";p.fillText(String(tile.defense),0,10.5)
    }
  }
  p.restore()
  if (enabled) {
    p.save()
    p.globalAlpha = hovered ? 1 : .76 + Math.sin(time*6)*.2
    hex(p,radius*.96,view.stretch,0,hovered ? "#fff5ba48" : "#fff2a519",hovered ? "#fffdeb" : "#ffe583",hovered ? 4 : 2)
    p.restore()
  }
  p.restore()
}

function drawBoard(p: Pen, view: Projection, s: Match, allowed: Set<number>, hover: number | undefined, time: number, t: number, reduced: boolean) {
  p.save();p.scale(view.width/width,sceneHeight/height);background(p,time);p.restore()
  const { size,tiles,bases }=s.board
  const team=activeTeam(s)
  const effect=s.phase === "animation" ? s.effect : undefined
  const u = Math.min(1,t/actionMs)
  const impact = reduced || u >= plantAt
  const win=s.phase === "result"
  const zoom = reduced ? 0 : s.phase === "intro" ? .1 * Math.sin(Math.PI * Math.min(1,t/introMs))
    : win ? .12 * (1 - Math.min(1,t/950)) ** 2 : 0
  const base = center(tiles[bases[s.phase === "intro" ? Math.min(bases.length-1,Math.floor(t/introMs*bases.length)) : team]],size,view)

  p.save()
  if (zoom) {p.translate(-base.x*zoom,-base.y*zoom);p.scale(1+zoom,1+zoom)}
  oval(p,view.width/2,468,Math.min(view.width*.46,540),34,"#173c5b53")
  const locked = s.phase === "question" || s.phase === "answer" ? s.challenge?.target.id : undefined
  for (const tile of tiles) {
    const building = !reduced && effect?.to === tile.id && (effect.move === "build" || effect.move === "fort")
    const rise = building && impact ? Math.min(1,(u-plantAt)/.28) : 1
    const planting = !reduced && effect?.to === tile.id && effect.changed
    paintTile(p,effect?.to === tile.id && !impact ? effect.previous : tile,size,view,time,allowed.has(tile.id) || tile.id === locked,tile.id === hover || tile.id === locked,rise,!planting)
  }
  for (const [id,baseId] of bases.entries()) {
    const pt=center(tiles[baseId],size,view)
    if (id === team && !win) {
      p.save();p.translate(pt.x,pt.y);p.globalAlpha=.72+Math.sin(time*5)*.21;hex(p,pt.radius*.94,view.stretch,0,"#fff7b120","#fff4b5",2.6);p.restore()
    }
    if (!effect || id !== team) hero(p,id,pt.x-pt.radius*.82,pt.y+pt.radius*.55,pt.radius/37,time,false,win)
  }
  if (effect) {
    const from=center(tiles[effect.from],size,view), to=center(tiles[effect.to],size,view)
    const moving = effect.from !== effect.to
    const walk = reduced ? 1 : Math.min(1, u / .35)
    const distance = walk * walk * (3 - 2 * walk)
    const dx = to.x - from.x, dy = to.y - from.y
    const heroSize = to.radius / 24
    const flagX = to.x - 17 * to.radius / 31
    const flagY = to.y + 12 * to.radius / 31
    const facing = dx < 0 ? -1 : 1
    const x = from.x + dx * distance
    const y = from.y + dy * distance + to.radius * .58
    const hop = !reduced && moving ? Math.abs(Math.sin(walk * Math.PI * 4)) * 8 * Math.sin(walk * Math.PI) : 0
    const windup = Math.max(0, Math.min(1, (u - .35) / (plantAt - .35)))

    if (!reduced && moving && walk > 0 && walk < 1) {
      p.save();p.strokeStyle=lightColors[team];p.lineWidth=2.5;p.setLineDash([6,5])
      p.globalAlpha=.73;p.beginPath();p.moveTo(from.x,from.y+to.radius*.6);p.lineTo(x,y);p.stroke();p.restore()
      for (let i=1;i<=6;i++) {
        const trail = Math.max(0, distance - i * .045)
        oval(p,from.x+dx*trail,from.y+dy*trail+to.radius*.63,2+i*.85,1.5+i*.4,"#fff2c878")
      }
    }
    const running = moving && walk < 1
    const heroX = x - 11 * heroSize * facing
    const heroY = y - hop
    const lift = Math.sin(windup * Math.PI) * heroSize * 24
    const poleX = running ? heroX + facing * heroSize * 13 : flagX
    const poleY = running ? heroY - heroSize * 10 : flagY - (1 - windup) * heroSize * 16 - lift
    const holdingFlag = effect.changed && !impact
    if (holdingFlag) flag(p,poleX,poleY,colors[team],time,(1+.26*windup)*heroSize)
    hero(p,team,heroX,heroY,heroSize,time,running,impact && effect.changed && u > .7, {
      facing,
      reach: effect.changed ? .45 + .55 * windup : .65,
      grip: holdingFlag ? {
        x: (poleX-heroX) * facing / heroSize,
        y: Math.max(-27, (poleY-heroY)/heroSize - 8),
      } : undefined,
    })
    if (effect.changed && impact && !reduced) {
      const plantedSize = (1.12 + .35 * Math.exp(-(u-plantAt)*14)) * to.radius / 31
      flag(p,flagX,flagY,colors[team],time,plantedSize)
    }
    if (impact && !reduced) {
      const v=(u-plantAt)/(1-plantAt)
      p.save();p.globalAlpha=1-v
      if (effect.changed || effect.move === "attack" || effect.move === "power") {
        oval(p,effect.changed ? flagX : to.x,effect.changed ? flagY : to.y,12+v*39,5+v*17,"#ffe7bd55",effect.blocked ? "#b0f2ff" : "#fff7b0",2.4)
      }
      for (let i=0;i<(effect.blocked ? 7 : 16);i++) {
        const a=i*2.4
        const spread=(9+i*1.9)*v*1.9
        glint(p,to.x+Math.cos(a)*spread,to.y+Math.sin(a)*spread-13*v,2+i%3, effect.blocked ? "#a7f8ff" : ["#fff1a2","#fffcee",lightColors[team]][i%3])
      }
      if (effect.move !== "claim" && effect.move !== "attack" && effect.move !== "build") {
        p.translate(to.x,to.y-30-v*21);p.scale(.75,.75);glyph(p,effect.move)
      }
      p.restore()
    }
  }
  if (s.phase === "answer" && s.answers.at(-1)?.correct && !reduced && t < 1250) {
    const progress = t / 1250
    p.save();p.globalAlpha=1-progress
    for (let i=0;i<21;i++) {
      const angle=i*2.4
      const length=30+progress*(65+i*7)
      glint(p,base.x+Math.cos(angle)*length,base.y+Math.sin(angle)*length,3+i%4,i%3 ? "#fff4a2" : lightColors[team])
    }
    p.restore()
  }
  if (win && !reduced) {
    for (let burst=0;burst<3;burst++) {
      const age=(t/1350+burst*.31)%1
      p.save();p.globalAlpha=1-age
      for (let i=0;i<12;i++) {
        const a=i*Math.PI/6, dist=12+age*86
        glint(p,view.width*(.17+burst*.33)+Math.cos(a)*dist,92+35*(burst%2)+Math.sin(a)*dist,2+i%3,lightColors[(burst+i)%4])
      }
      p.restore()
    }
    for (let i=0;i<36;i++) {
      const offset=(time*.34+i*.073)%1
      const x=(Math.sin(i*8.2)*.5+.5)*view.width
      const y=offset*sceneHeight
      glint(p,x+Math.sin(time+i)*18,y,2+i%4,lightColors[i%4])
    }
  }
  p.restore()
}

function drawFlight(p: Pen, from: Point, end: Point, land: "gold" | "diamond", u: number, view: Projection) {
  const progress = Math.min(1, (u - flightAt) / (landAt - flightAt))
  const controlX = (from.x + end.x) / 2 + (end.x < from.x ? -1 : 1) * Math.min(86, Math.abs(end.x - from.x) * .25 + 32)
  const controlY = Math.min(from.y, end.y) - 18
  const point = (t: number) => ({
    x: (1-t)**2 * from.x + 2*t*(1-t)*controlX + t*t*end.x,
    y: (1-t)**2 * from.y + 2*t*(1-t)*controlY + t*t*end.y,
  })
  const color = land === "gold" ? "#ffe27b" : "#9df9ff"
  if (progress < 1) {
    const size = Math.max(1, view.scale * 1.38)
    for (let i=7;i>=1;i--) {
      const at = point(Math.max(0, progress - i*.044))
      p.save();p.globalAlpha=(1-i/8)*.85;glint(p,at.x,at.y,(8-i)*size*.85,color);p.restore()
    }
    const at = point(progress)
    p.save()
    p.shadowColor=color;p.shadowBlur=14
    if (land === "diamond") crystal(p,at.x,at.y,size*1.3)
    else gold(p,at.x,at.y,size*1.35)
    p.shadowBlur=0
    p.font=`900 ${Math.round(size*16)}px system-ui`;p.textAlign="center"
    p.strokeStyle="#25394b";p.lineWidth=4;p.strokeText("+"+values[land],at.x,at.y-19*size)
    p.fillStyle=color;p.fillText("+"+values[land],at.x,at.y-19*size)
    p.restore()
  } else {
    const fade = (u-landAt)/(1-landAt)
    p.save();p.globalAlpha=1-fade
    oval(p,end.x,end.y,23+32*fade,9+15*fade,"#fff5ba25",color,2.8)
    for (let i=0;i<7;i++) {
      const a=i*2*Math.PI/7
      glint(p,end.x+Math.cos(a)*(22+fade*43),end.y+Math.sin(a)*(7+fade*19),4,color)
    }
    p.restore()
  }
}

function resizeLayer(canvas: HTMLCanvasElement, p: Pen, dpr: number) {
  canvas.width = Math.max(1, Math.round(canvas.clientWidth * dpr))
  canvas.height = Math.max(1, Math.round(canvas.clientHeight * dpr))
  p.setTransform(dpr,0,0,dpr,0,0)
}

export function TerritoryCanvas({ state, valid, onPick, label, flight, scoreboard, phaseElapsed }: {
  state: Match; valid: number[]; onPick: (id: number) => void; label: string
  flight: RefObject<HTMLCanvasElement | null>; scoreboard: RefObject<HTMLDivElement | null>; phaseElapsed: RefObject<number>
}) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const hover = useRef<number | undefined>(undefined)
  const metrics = useRef(projection(960, 510, state.board.size))
  const elapsed = useRef(0)
  const boardSize = state.board.size
  const scene = state.phase
  const turn = state.turn
  const getView = useEffectEvent(() => ({ state, valid }))
  useEffect(() => { elapsed.current = 0; hover.current = undefined }, [scene,turn])
  useEffect(() => {
    const element = canvas.current
    const p = element?.getContext("2d")
    const overlay = flight.current
    const fx = overlay?.getContext("2d")
    if (!element || !p || !overlay || !fx) return
    const media=window.matchMedia("(prefers-reduced-motion: reduce)")
    let frame = 0, prior = 0, painted = 0, time = 0
    const resize = () => {
      const { clientWidth: w, clientHeight: h } = element
      const dpr = Math.min(2, window.devicePixelRatio || 1)
      metrics.current=projection(w,h,boardSize)
      resizeLayer(element,p,dpr)
      resizeLayer(overlay,fx,dpr)
    }
    const observer = new ResizeObserver(resize)
    resize();observer.observe(element);observer.observe(overlay)
    const step = (now: number) => {
      const delta = prior ? Math.min(80,now-prior) : 0
      prior = now
      const { state,valid } = getView()
      if (!state.paused) { elapsed.current += delta; time += delta / 1000 }
      if (now-painted >= 32) {
        painted=now
        const view=metrics.current
        const effectTime = state.phase === "animation" || state.phase === "intro" ? phaseElapsed.current : elapsed.current
        p.clearRect(0,0,element.clientWidth,element.clientHeight)
        p.save();p.translate(0,view.top);p.scale(view.scale,view.scale)
        drawBoard(p,view,state,new Set(valid),hover.current,media.matches ? 0 : time,effectTime,media.matches)
        p.restore()

        fx.clearRect(0,0,overlay.clientWidth,overlay.clientHeight)
        const effect = state.phase === "animation" ? state.effect : undefined
        const u = Math.min(1,effectTime/actionMs)
        if (!media.matches && effect?.changed && u >= flightAt) {
          const tile = state.board.tiles[effect.to]
          if (tile.land === "gold" || tile.land === "diamond") {
            const score = scoreboard.current?.querySelector(`[data-score-team="${activeTeam(state)}"]`)
            if (score) {
              const field = element.getBoundingClientRect(), layer = overlay.getBoundingClientRect(), target = score.getBoundingClientRect()
              const origin = center(tile,boardSize,view)
              drawFlight(fx,
                { x: field.left-layer.left+origin.x*view.scale, y: field.top-layer.top+view.top+(origin.y-8)*view.scale },
                { x: target.left-layer.left+target.width/2, y: target.top-layer.top+target.height/2 },
                tile.land,u,view)
            }
          }
        }
      }
      frame=requestAnimationFrame(step)
    }
    frame=requestAnimationFrame(step)
    return () => {cancelAnimationFrame(frame);observer.disconnect()}
  },[boardSize,flight,scoreboard,phaseElapsed])
  function locate(event: PointerEvent<HTMLCanvasElement>) {
    const rect=event.currentTarget.getBoundingClientRect()
    const view=metrics.current
    const mx=(event.clientX-rect.left)/view.scale
    const my=(event.clientY-rect.top-view.top)/view.scale
    return state.board.tiles.find(tile => {
      const pt=center(tile,state.board.size,view)
      const dx=Math.abs(mx-pt.x)/view.stretch, dy=Math.abs(my-pt.y)
      return dx<=pt.radius*Math.sqrt(3)/2 && dy+dx/Math.sqrt(3)<=pt.radius
    })?.id
  }
  return <canvas ref={canvas} role="img" aria-label={label}
    onPointerMove={event => {
      hover.current=locate(event)
      event.currentTarget.style.cursor=hover.current !== undefined && valid.includes(hover.current) ? "pointer" : "default"
    }} onPointerLeave={() => {hover.current=undefined}}
    onPointerUp={event => { if (event.button !== 0) return; const id=locate(event); if (id !== undefined && valid.includes(id)) onPick(id) }}/>
}

export function MoveArt({ move }: { move: Move | "trophy" }) {
  const canvas=useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const p=canvas.current?.getContext("2d")
    if (!p) return
    p.setTransform(2,0,0,2,0,0);p.clearRect(0,0,52,42);p.translate(26,22)
    oval(p,0,12,20,5,"#27173736");glyph(p,move)
  },[move])
  return <canvas ref={canvas} width={104} height={84} aria-hidden="true"/>
}

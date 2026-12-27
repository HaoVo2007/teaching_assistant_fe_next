"use client"

import { useEffect, useEffectEvent, useRef } from "react"
import { drawPerson, fitStage, glow, ink, shade } from "../cartoon-art"
import { glint, oval } from "../knowledge-journey/scenery-shapes"
import type { Cue } from "../use-game-audio"
import { atmosphere, line, makeArena } from "./arena"
import { sideAt, type Side, type State, type Teams } from "./engine"

type Pen = CanvasRenderingContext2D
const limit = (x: number) => Math.max(0, Math.min(1, x))
const ease = (x: number) => { const p = limit(x); return p * p * (3 - 2 * p) }
const skin = ["#ffd5ac", "#e8a977", "#b87655", "#f5c598", "#95573f"]
const hair = ["#59384a", "#2f3346", "#6f422e", "#5c392d", "#322c47"]
const turf = 422
const pullDuration = 2.05
const skinOutline = "#5b3a45"
const haircuts = [
  "M-14 -8Q-17 -25 1 -25Q17 -27 18 -13Q14 -8 7 -12L8 -17Q4 -9 -3 -9L-3 -14L-12 -7Z",
  "M-14 -8Q-21 -18 -13 -21Q-16 -29 -5 -26Q1 -34 9 -26Q20 -29 20 -16Q17 -9 10 -11L10 -17Q4 -10 -2 -12L-9 -9Z",
  "M-15 -7Q-24 -14 -18 -24Q-8 -31 -4 -22Q7 -29 17 -20Q21 -12 15 -11L10 -16L4 -10L-3 -16L-11 -7Z",
]

function knot(p: Pen, x: number, y: number) {
  oval(p, x, y + 1, 8, 8, "#8e5b34", "#68412e", 1.6)
  line(p, [[x - 5, y - 3], [x + 4, y + 4]], "#efbb67", 2)
  line(p, [[x + 4, y - 4], [x - 4, y + 5]], "#e0a854", 2)
}

function rope(p: Pen, center: number, height: (x: number) => number, wind: number) {
  const left = center - 353, right = center + 353
  for (const [color, weight, dy] of [["#442e4b49", 14, 6], ["#855337", 12, 0], ["#cf9557", 8, 0], ["#fce0a2", 2, -2.6]] as const) {
    p.beginPath()
    for (let x = left; x <= right; x += 4) p.lineTo(x, height(x) + dy)
    p.strokeStyle = color; p.lineWidth = weight; p.lineCap = "round"; p.stroke()
  }
  for (let x = left + 8; x < right; x += 10) {
    line(p, [[x - 2, height(x) + 4], [x + 3, height(x) - 4]], "#98633f", 1.45)
  }
  knot(p, left, height(left)); knot(p, right, height(right))
  const y = height(center)
  p.save(); p.translate(center, y); p.rotate(wind)
  ink(p, "M-5 -1Q10 6 35 4Q30 18 37 32Q18 31 -2 39Z",
    shade(p, 0, 40, "#fffab2", "#ffd557", "#f29935"), "#ad6629", 2.3)
  ink(p, "M2 7Q17 10 30 8M3 32Q14 28 28 27", "transparent", "#fff0a0", 1.8)
  glint(p, 16, 17, 6, "#fff6c4")
  p.restore()
  knot(p, center, y)
}

function markers(p: Pen, teams: Teams, distance: number, position: number) {
  for (const side of [0, 1] as const) {
    const x = 480 + (side === 0 ? -distance : distance)
    const team = teams[side]
    p.save(); p.translate(x, 0)
    const alert = sideAt(position) === side && Math.abs(position) > 68
    if (alert) oval(p, 0, 412, 46, 70, glow(p,0,412,65,"#fff8bc8f",team.color+"5a",team.color+"00"))
    ink(p, "M-27 320H24L35 472H-32Z", team.color + "24")
    line(p, [[-3, 319], [0, 472]], "#fff4d7", 7)
    line(p, [[-3, 319], [0, 472]], team.color, 4)
    line(p, [[-4, 345], [-4, 287]], "#774d49", 3)
    ink(p, "M-4 287Q11 291 28 286L22 301Q10 307 -4 300Z", team.color, "#fff1bc", 1.5)
    oval(p, -4, 286, 3, 3, "#ffdf77")
    p.restore()
  }
  for (let i = -2; i <= 2; i++) {
    const x = 480 + i * distance / 3
    line(p, [[x, 330], [x, i ? 347 : 471]], i ? "#ffe6bca8" : "#fff8e5", i ? 2 : 4)
    line(p, [[x, 451], [x, 468]], "#fff8e5b0", 2)
  }
}

function face(p: Pen, id: number, color: string, x: number, y: number, direction: number, effort: number, blink: boolean, mood: "ready" | "sad" | "win") {
  p.save(); p.translate(x,y); p.scale(direction, 1);p.rotate(-effort * .09)
  const shadeSkin = skin[id % skin.length]
  ink(p, "M-14 -10Q-14 -24 2 -23Q17 -24 20 -9Q23 -5 20 4Q16 15 4 15Q-9 16 -14 7Q-23 5 -20 -4Q-18 -9 -14 -10Z",
    shade(p, -23, 16, "#ffe6bf", shadeSkin, shadeSkin), skinOutline, 1.8)
  ink(p, haircuts[id % haircuts.length], shade(p,-28,-7,"#865f58",hair[id%hair.length],hair[id%hair.length]), skinOutline,1.5)
  ink(p, "M-14 -13Q2 -17 18 -13L19 -8Q3 -10 -14 -7Z", color, "#453b58", 1)
  ink(p, "M-12 -12Q3 -15 13 -12", "transparent", "#ffffff92", 1.5)
  for (const e of [1, 12]) {
    oval(p,e,-3,3.7,blink ? .75 : 4.35,"#fff8e9","#7e5360",.8)
    if(!blink){oval(p,e+1,-2.5,1.75,2.7,"#312f44");oval(p,e+1.7,-3.3,.65,.65,"#fff")}
  }
  oval(p, -4, 3, 4, 2.1, "#ed9b8b9e")
  ink(p, mood === "sad" ? "M4 9Q9 5 13 9" : mood === "win" ? "M3 5Q13 7 17 3Q16 14 9 13Q4 12 3 5Z" :
    effort > .36 ? "M5 6L15 6L13 10H6Z" : "M5 6Q10 10 15 5", mood === "win" ? "#a84e57" : "transparent", "#8f4b51", 1.4)
  p.restore()
}

function athlete(p: Pen, id: number, color: string, side: Side, grip: number, ropeY: (x: number) => number,
  time: number, brace: number, drag: number, step: number, entry: number, released: boolean, winner: boolean, sad: boolean) {
  const dir = side ? -1 : 1
  const moving = Math.sin(time * 4 + id * .79)
  const run = entry === 1 ? 0 : Math.sin(time * 17 + id) * (1 - entry)
  const bounce = winner ? Math.abs(Math.sin(time * 5.5 + id * .61)) * 16 : Math.abs(run) * 8
  const x = grip - dir * (21 + brace * 12 - drag * 9 - 7 * run)
  const y = turf + (id % 2) * 5 - bounce
  const knee = 8 + brace * 14
  const hipY = y - 35 + brace * 11 + drag * 4
  const shoulder = x - dir * (4 + brace * 18) + dir * drag * 21
  const shoulderY = y - 57 + brace * 15 + drag * 3
  oval(p, x, turf + 6, 26 - bounce * .35, 6, "#523c4154")
  for (const leg of [-1, 1]) {
    const front = leg === 1
    const footX = x + dir * leg * (12 + knee * .45) + dir * (step * 12 + run * 10) * leg + dir * drag * (front ? 13 : 5)
    const footY = y - Math.max(0, leg * step) * 5 - Math.max(0, leg * run) * 9 - drag * (front ? 6 : 0)
    const joints = [[x + dir * leg * 5, hipY], [footX + dir * (brace * 8 + leg * 2), y - 19 + brace * 3], [footX, footY - 3]] as const
    line(p,joints,"#343951",9.4);line(p,joints,front ? "#475779" : "#3e4969",6.3)
    p.save();p.translate(footX,footY);p.scale(dir,1);p.rotate(drag * (front ? -.44 : -.17))
    ink(p,"M-6 -6L1 -7L5 -3L11 -1Q15 1 10 4H-7Z",front ? "#fff7e4" : "#d8e2e8","#494659",1.4)
    ink(p,"M-6 1H11", "transparent", color,1.8);p.restore()
  }
  p.save();p.translate(x, hipY);p.rotate((shoulder - x) / 49)
  ink(p, "M-16 -24Q-11 -30 9 -29L18 -22L16 -12L13 4Q0 10 -14 4L-13 -13L-18 -17Z",
    shade(p,-30,6,"#fff2c0",color,color), "#42415b",2)
  ink(p,"M-9 -24L0 -17L8 -24M-10 -2Q0 3 11 -2", "transparent", "#fff2dfb5", 2)
  ink(p,"M-5 -12H5V-6H-5Z", "#ffffff75")
  p.restore()
  face(p,id,color,shoulder + dir * (2 + drag * 4),shoulderY - 13 + (sad ? 5 : 0),dir,brace, moving > .987,sad ? "sad" : winner ? "win" : "ready")

  for (const arm of [-1, 1]) {
    const handX = grip + arm * 5
    const handY = ropeY(handX)
    const palmX = released && winner ? shoulder + arm * (23 + moving * 4) : released ? shoulder + dir * (13 + arm * 4) : handX
    const palmY = released && winner ? shoulderY - 29 - Math.max(0, moving) * 8 : released ? shoulderY - 4 + arm * 3 : handY
    const elbowX = shoulder + dir * (7 + brace * 9 - drag * 3) + arm * 4
    const elbowY = released && winner ? shoulderY - 3 : shoulderY + 17 + brace * 6
    const armPose = [[shoulder, shoulderY], [elbowX, elbowY], [palmX, palmY]] as const
    line(p, armPose, skinOutline, 7.7)
    line(p, armPose, skin[id % skin.length], 5.4)
    oval(p, palmX, palmY, 4.2, 3.2, skin[id % skin.length], skinOutline, 1)
    if (!released) line(p,[[palmX - 1,palmY - 2],[palmX + 1,palmY + .8]],"#fff1cb96",1)
  }
}

function referee(p: Pen, time: number, active?: Side, winner?: Side, whistle = false, flag = "#ffe5a0") {
  p.save();p.translate(480, 298 - (whistle ? 3 : 0));p.scale(1.04,1.04)
  oval(p,0,3,15,4,"#46354b49")
  drawPerson(p,1,"#454459",Math.sin(time * 3) * .12,active === 0 ? -.8 : .8,false,undefined,
    {reach: whistle ? 1 : .45,blink: Math.sin(time*2)>.98,dizzy:false})
  for(let i=-4;i<=4;i+=4) line(p,[[i,-20],[i,-9]],"#fff7e5",2)
  ink(p,"M-13 -36Q-11 -45 2 -45Q10 -45 13 -38L18 -35H-14Z","#434d67","#33334b",1.35)
  oval(p, 7,-21,3,1.6,"#f6bf58")
  const direction=(winner ?? active ?? 1) === 0 ? -1 : 1
  p.scale(direction,1)
  line(p,[[8,-17],[20,-22],[29,-33]],"#f4c295",3.6)
  if (winner !== undefined) ink(p,"M29 -33H52L47 -23L29 -21Z",flag,"#fff0cb",1)
  p.restore()
}

function dust(p: Pen, x: number, y: number, progress: number, direction: number) {
  const strength = ease(progress * 10) * (1 - progress)
  p.save()
  for (let i = 0; i < 13; i++) {
    const spread = 9 + i * 6
    const rise = 9 + i % 5 * 6
    p.globalAlpha = strength * (i % 3 === 0 ? .9 : .66)
    oval(p, x + direction * spread * progress, y - rise * Math.sin(progress * 2.1),
      3 + i % 4 + progress * 9, 2 + i % 3 + progress * 5, i % 3 === 0 ? "#fff0ce" : i % 3 === 1 ? "#d99968" : "#edc396")
  }
  for (let i = 0; i < 4; i++) {
    const drift = direction * (progress * (30 + i * 15))
    p.globalAlpha = strength * .74
    line(p, [[x + drift, y + i * 2], [x + drift + direction * 20, y + i * 2]], "#ffe2a6", 2 - i * .25)
  }
  p.restore()
}

function render(p: Pen, background: HTMLCanvasElement, teams: Teams, state: State | undefined, time: number, t: number, reduced: boolean, labels: string[]) {
  const phase = state?.phase
  const intro = phase === "intro"
  const pull = state?.pull
  const pulling = Boolean(pull)
  const direction = pull?.reply.side === 0 ? -1 : 1
  const celebration = phase === "victory" || phase === "result" && state?.result?.kind !== "stopped"
  const winner = celebration ? state?.result?.winner : undefined
  const u = pulling ? limit(t / pullDuration) : 1
  const windup = pulling ? ease(u / .34) * (1 - ease((u - .37) / .25)) : 0
  const skid = pulling ? ease((u - .34) / .10) * (1 - ease((u - .55) / .36)) : 0
  const release = ease((u - .34) / .24)
  const ringing = pulling && u > .34 ? ease((u - .34) / .08) * (1 - ease((u - .55) / .45)) : 0
  const effort = Math.max(windup, skid)
  const motion = reduced ? 0 : time
  const logical = pull ? pull.from + (pull.to - pull.from) * release : state?.position ?? 0
  const distance = 103 / (state?.match.rules.field ?? 1)
  const center = 480 + logical * distance / 100 + (reduced ? 0 : direction * Math.sin((u - .34) * 35) * ringing * 5)
  const ropeHeight = (x: number) => 371 + (1 - Math.min(1, Math.abs(x - center) / 355) ** 2) * (8 - effort * 9)
    + Math.sin(motion * 8 + x * .041) * (1 - effort * .7)
    + (reduced ? 0 : Math.sin((u - .34) * 61 - Math.abs(x - center) * .047) * ringing * 5)
  const arrival = intro ? ease(t / 1.5) : 1

  p.drawImage(background, 0, 0, 960, 540)
  atmosphere(p,motion,teams,winner ?? pull?.reply.side, effort)
  markers(p,teams,distance,logical)
  referee(p,motion,pull?.reply.side,winner,intro && t > 3.8 || phase === "victory" && t < .45,winner === undefined ? undefined : teams[winner].color)
  if (arrival > .45) {
    p.save(); p.globalAlpha = ease((arrival - .45) / .45)
    const flagSwing = direction * (-windup * .07 + skid * .33 + Math.sin((u - .34) * 48) * ringing * .36)
    rope(p, center, ropeHeight, Math.sin(motion * 4) * .05 + (reduced ? 0 : flagSwing))
    p.restore()
  }
  for (const side of [0, 1] as const) {
    const dx = side ? 1 : -1
    const teamPull = pulling && pull?.reply.side === side
    const teamDrag = pulling && !teamPull
    for (let i = 4; i >= 0; i--) {
      const grip = center + dx * (74 + i * 52) + dx * (1 - arrival) * 265
      const dustProgress = limit((u - .39 - i * .019) / .52)
      if (teamDrag && !reduced && dustProgress > 0 && dustProgress < 1) dust(p, grip + dx * 26, turf + 4, dustProgress, dx)
      athlete(p, i + side * 3, teams[side].color, side, grip, ropeHeight, motion,
        teamPull ? .12 + windup * .87 + skid * .2 : .12, teamDrag ? skid : 0,
        teamDrag ? Math.sin((u - .32) * 23 - i * .48) * skid : teamPull ? skid * .38 : 0, arrival,
        celebration || intro && arrival < .78, winner === side, Boolean(state?.roundReplies[side] && !state.roundReplies[side]?.correct))
    }
  }
  if ((pulling && u > .32 && u < .73 || celebration) && !reduced) {
    const start = winner === undefined ? center : winner === 0 ? center - 140 : center + 140
    const progress = celebration ? limit(t / 3) : u
    for (let i = 0; i < (celebration ? 42 : 14); i++) {
      const x = start + Math.sin(i * 2.4) * (30 + progress * (i % 11) * 17)
      const y = 350 - (i % 13) * 12 * Math.sin(Math.PI * progress) + progress * progress * (i % 7) * 10
      p.save();p.globalAlpha = celebration ? 1 - progress * .7 : 1 - u
      glint(p,x,y,3 + i % 5,i % 3 === 0 ? "#fff5ae" : i % 2 ? teams[0].color : teams[1].color)
      p.restore()
    }
  }
  if (intro && t > 1.47) {
    const count = Math.max(1, Math.ceil(4.47 - t))
    p.textAlign="center";p.textBaseline="middle";p.font="1000 83px system-ui"
    p.lineWidth=8;p.strokeStyle="#563451";p.fillStyle="#fff29c";p.strokeText(String(count),480,235);p.fillText(String(count),480,235)
  }
  if (!state && labels[0]) {
    p.textAlign="center";p.textBaseline="middle";p.font="950 29px system-ui";p.strokeStyle="#3e5368";p.lineWidth=5
    p.fillStyle="#fff9dc";p.strokeText(labels[0],480,213,370);p.fillText(labels[0],480,213,370)
  }
}

export function TugStage({ teams, state, label, complete, sound, tick }: {
  teams: Teams; state?: State; label: string;
  complete?: (scene: "intro" | "victory" | number) => void; sound?: (cue: Cue) => void; tick?: (seconds: number, round: number) => void;
}) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const elapsed = useRef(0)
  const roundElapsed = useRef(0)
  const ambient = useRef(0)
  const played = useRef(new Set<string>())
  const onComplete = useEffectEvent((scene: "intro" | "victory" | number) => complete?.(scene))
  const play = useEffectEvent((cue: Cue) => sound?.(cue))
  const onTick = useEffectEvent((seconds: number, round: number) => tick?.(seconds, round))
  const theme = useRef<{ teams: Teams; image: HTMLCanvasElement } | null>(null)
  const phase = state?.phase
  const round = state?.round
  const scene = state?.pull?.id ?? (phase === "intro" || phase === "victory" ? phase : undefined)
  useEffect(() => { elapsed.current = 0; played.current.clear() }, [scene])
  useEffect(() => { roundElapsed.current = 0 }, [round, phase])
  useEffect(() => {
    const p = canvas.current?.getContext("2d")
    if (!p) return
    if (theme.current?.teams !== teams) theme.current = { teams, image: makeArena(teams) }
    const image = theme.current.image
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const fullDuration = scene === "intro" ? 4.7 : scene === "victory" ? 3.4 : scene !== undefined ? pullDuration : 0
    const duration = reduced && fullDuration ? scene === "intro" ? .75 : .55 : fullDuration
    const awaiting = state?.phase === "question" && (!state.roundReplies[0] || !state.roundReplies[1])
    let frame = 0, prior = 0, lastSecond = -1, done = false
    const cue = (key: string, name: Cue) => {
      if (!played.current.has(key)) { played.current.add(key); play(name) }
    }
    const labelList = [state ? "" : label]
    const paint = () => render(p, image, teams, state, ambient.current,
      reduced && duration ? elapsed.current / duration * fullDuration : elapsed.current, reduced, labelList)
    const disconnect = fitStage(p, paint)
    const step = (now: number) => {
      const delta = prior ? (now - prior) / 1000 : 0
      prior = now
      ambient.current += Math.min(.05, delta)
      elapsed.current += Math.min(.05, delta)
      const t = elapsed.current
      if (scene === "intro") {
        if (t < .5) cue("entry", "tugEntry")
        if (!reduced && t >= 1.5 && t < 4.5) cue(`count${Math.floor(t - 1.5)}`, "countdown")
        if (t >= duration - .23) cue("whistle", "whistle")
      }
      if (state?.pull) {
        cue("answer", "tugCorrect")
        if (t >= duration * .18) cue("tension", "tugTension")
        if (t >= duration * .34) cue("pull", "tugPull")
        if (t >= duration * .49) cue("skid", "tugSkid")
        if (t >= duration * .67) {
          cue("land", "tugLand")
          cue("cheer", "tugCrowd")
          const streak = state.scores[state.pull.reply.side].streak
          if (state.match.rules.combo && (streak === 3 || streak === 5)) cue("combo", "tugCombo")
        }
      }
      if (scene === "victory") {
        cue("whistle", "whistle")
        if (t > .26) { cue("win", "tugWin"); cue("cheer", "tugCrowd") }
      }
      if (awaiting && !state.paused && state.match.rules.seconds > 0) {
        roundElapsed.current += delta
        const left = Math.max(0, Math.ceil(state.match.rules.seconds - roundElapsed.current))
        if (lastSecond !== left) { lastSecond = left; onTick(left, state.round) }
      }
      paint()
      if (scene !== undefined && t >= duration && !done) { done = true; onComplete(scene) }
      if (!done) frame = requestAnimationFrame(step)
    }
    const visibility = () => { cancelAnimationFrame(frame); prior = 0; if (!document.hidden && !done) frame = requestAnimationFrame(step) }
    visibility()
    document.addEventListener("visibilitychange", visibility)
    return () => { disconnect(); cancelAnimationFrame(frame); document.removeEventListener("visibilitychange", visibility) }
  }, [label, scene, state, teams])
  return <canvas ref={canvas} width={960} height={540} role="img" aria-label={label}/>
}

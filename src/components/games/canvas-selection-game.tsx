"use client"

import Link from "next/link"
import { ArrowLeft, GraduationCap, Pause, Play, Trophy, Users, Volume2, VolumeX } from "lucide-react"
import { useEffect, useEffectEvent, useMemo, useRef, useState } from "react"
import { useLanguage } from "@/lib/i18n/language"
import { fitStage } from "./cartoon-art"
import { gamesCopy, type FishingCopy } from "./copy"
import { FishingSetup, type FishingSetupValues } from "./lucky-fishing/fishing-setup"
import { useGameAudio } from "./use-game-audio"
import { useGameFullscreen } from "./use-game-fullscreen"
import styles from "./lucky-fishing/fishing.module.css"
import track from "./marble-race/race.module.css"
import scene from "./hot-potato/stage.module.css"
import type { LucideIcon } from "lucide-react"
import type { Cue } from "./use-game-audio"
import { GameDialogue, type DialogueLine } from "./game-dialogue"
import { drawOrder } from "./round-plan"

export type SelectionGame<Plan extends { target: number }> = {
  game: "claw" | "octopus" | "catMouse" | "cowboy"
  icon: LucideIcon
  title: "claw" | "octopus" | "catMouse" | "cowboy"
  start: keyof FishingCopy
  next: keyof FishingCopy
  attempt: (target: number, count: number) => Plan
  timeline: (plan: Plan) => {
    revealAt: number
    cues: readonly (readonly [number, Cue])[]
    dialogue?: readonly { at: number; line: DialogueLine }[]
  }
  resultDialogue?: DialogueLine
  painter: (context: CanvasRenderingContext2D, roster: number[], names: string[]) =>
    (plan: Plan | null, time: number, celebration?: number) => void
}

export function CanvasSelectionGame<Plan extends { target: number }>({ game }: { game: SelectionGame<Plan> }){
  const Icon = game.icon
  const {locale}=useLanguage()
  const copy=gamesCopy[locale]
  const [config,setConfig]=useState<FishingSetupValues>()
  const [playing,setPlaying]=useState(false)
  const {screen,presenting,screenButton}=useGameFullscreen(copy)
  const sound=useGameAudio(game.game)
  return <main ref={screen} data-racing={playing||undefined} data-presenting={presenting||undefined} className={`${styles.game} ${track.game} ${scene.game}`}>
    <header className={`${styles.header} ${track.header}`}>
      <Link className={styles.back} href="/dashboard/games" aria-label={copy.back}><ArrowLeft/><span>{copy.back}</span></Link>
      <h1 className={styles.plaque}><Icon aria-hidden="true"/>{copy[game.title]}</h1>
      {playing && config && <div className={`${styles.classStatus} ${track.classStatus}`}><span><GraduationCap/>{config.className}</span><span><Users/>{config.students.length}</span></div>}
      <div className={styles.headerActions}>
        <button className={styles.sound} aria-label={sound.enabled?copy.soundOff:copy.soundOn} aria-pressed={sound.enabled} onClick={sound.toggle}>{sound.enabled?<Volume2/>:<VolumeX/>}</button>{screenButton}
      </div>
    </header>
    {playing && config ? <Table game={game} config={config} sound={sound.play} stop={sound.stop} settings={()=>setPlaying(false)}/> :
      <FishingSetup initial={config} game={game.game} onStart={value=>{sound.unlock();setConfig(value);setPlaying(true)}}/>}
  </main>
}

type Phase="ready"|"running"|"paused"|"result"|"summary"
function Table<Plan extends { target: number }>({game,config,sound,stop,settings}:{game:SelectionGame<Plan>;stop:()=>void;config:FishingSetupValues;sound:ReturnType<typeof useGameAudio>["play"];settings:()=>void}){
  const {locale}=useLanguage(), copy=gamesCopy[locale]
  const [picked,setPicked]=useState<number[]>([])
  const [phase,setPhase]=useState<Phase>("ready")
  const [dialogue,setDialogue]=useState<DialogueLine>()
  const caption = phase === "result" ? game.resultDialogue?.[locale] ?? "" :
    phase === "running" || phase === "paused" ? dialogue?.[locale] ?? "" : ""
  const [roster,setRoster]=useState(()=>config.students.map((_,i)=>i))
  const names=useMemo(()=>roster.map(i=>config.students[i].name),[config.students,roster])
  const ref=useRef<HTMLCanvasElement>(null)
  const plan=useRef<Plan|null>(null), elapsed=useRef(0), committed=useRef(false)
  const timeline = useRef<ReturnType<SelectionGame<Plan>["timeline"]> | null>(null)
  const play=useEffectEvent(sound)
  const order=useRef<number[]>([])
  function start(){
    const remaining=config.students.map((_,i)=>i).filter(i=>!picked.includes(i))
    if(!remaining.length || picked.length>=config.target)return
    if(!order.current.length)order.current=drawOrder(config.students.length,config.target)
    plan.current=game.attempt(remaining.indexOf(order.current[picked.length]),remaining.length)
    timeline.current = game.timeline(plan.current)
    setDialogue(timeline.current.dialogue?.[0]?.line)
    elapsed.current=0;committed.current=false
    setRoster(remaining);setPhase("running")
    sound("go")
  }
  function reveal(){
    if(!plan.current || !timeline.current || committed.current)return
    stop()
    committed.current=true
    elapsed.current=timeline.current.revealAt
    const winner=roster[plan.current.target]
    setPicked(old=>[...old,winner]);setPhase("result");sound("catch")
  }
  const onReveal=useEffectEvent(reveal)
  useEffect(()=>{
    const p=ref.current?.getContext("2d")
    if(!p)return
    let ambient=0
    const draw = game.painter(p, roster, names)
    let celebration = 0
    const paint = () => draw(plan.current, phase === "ready" ? ambient : elapsed.current, celebration)
    const disconnect=fitStage(p,paint)
    let id=0,last:number|null=null, celebrationStart:number|null=null
    function frame(now:number){
      if(phase==="ready"){
        ambient=now/1000
        paint()
        id=requestAnimationFrame(frame)
        return
      }
      if (phase === "result") {
        celebrationStart ??= now
        celebration = (now - celebrationStart) / 1000
        paint()
        if (celebration < 2.5) id = requestAnimationFrame(frame)
        return
      }
      const schedule = timeline.current
      if (!schedule) return
      const before=elapsed.current
      elapsed.current=Math.min(schedule.revealAt,before+(last===null?0:(now-last)/1000))
      last=now
      const t=elapsed.current
      for (const [at, cue] of schedule.cues) {
        if (before < at && t >= at) play(cue)
      }
      const stage = schedule.dialogue?.findLast(({ at }) => before < at && t >= at)
      if (stage) setDialogue(stage.line)
      paint()
      if(t>=schedule.revealAt)onReveal()
      else id=requestAnimationFrame(frame)
    }
    const requestPause=()=>{if(document.hidden && phase==="running")setPhase("paused")}
    document.addEventListener("visibilitychange",requestPause)
    if(phase==="running" || phase==="ready" || (phase==="result" && game.resultDialogue))id=requestAnimationFrame(frame)
    return ()=>{cancelAnimationFrame(id);disconnect();document.removeEventListener("visibilitychange",requestPause)}
  },[phase,names,roster,game])
  useEffect(()=>{
    if(phase!=="result" || picked.length!==config.target || picked.length<2)return
    const timer=window.setTimeout(()=>setPhase("summary"),3200)
    return ()=>window.clearTimeout(timer)
  },[phase,picked.length,config.target])
  const winner=picked.at(-1)
  return <div className={track.layout}><section className={track.board}>
    <div className={track.actions}>
      {phase==="ready" && <button className={styles.goldButton} onClick={start}><Play/>{copy[game.start]}</button>}
      {(phase==="running"||phase==="paused") && <>
        <button className={styles.blueButton} onClick={()=>{stop();setPhase(phase==="running"?"paused":"running")}}>{phase==="running"?<Pause/>:<Play/>}{phase==="running"?copy.potatoPause:copy.potatoResume}</button>
        <button className={styles.quietButton} onClick={reveal}>{copy.skip}</button>
      </>}
      {phase==="result" && picked.length<config.target && <button className={styles.goldButton} onClick={start}>{copy[game.next]}</button>}
      {phase!=="summary" ? <button className={styles.quietButton} onClick={()=>{stop();setPhase("summary")}}>{copy.finish}</button> :
        <>{picked.length<config.target && <button className={styles.blueButton} onClick={start}>{copy.replay}</button>}
        <button className={styles.quietButton} onClick={settings}>{copy.settings}</button></>}
    </div>
    <div className={scene.stage}>
      <canvas ref={ref} width="960" height="540" role="img" aria-label={copy[game.title]}/>
      <GameDialogue text={caption}/>
      {(phase==="summary" || phase==="result") && <div className={scene.overlay}><section className={styles.resultCard} aria-live="polite">
        <h2 className={styles.ribbon}><Trophy/>{phase==="summary" ? (game.game==="claw" ? copy.clawSummary : copy.picked) : (game.game==="claw" ? `${copy.selected} #${picked.length}` : copy.selected)}</h2>
        {phase==="result" && winner!==undefined ? <p className={styles.studentName}>{config.students[winner].name}</p> :
          picked.length ? <ol className={scene.list}>{picked.map((id,index)=><li key={id}>{game.game==="claw" && `#${index+1} · `}{config.students[id].name}</li>)}</ol> : <p>{copy.nonePicked}</p>}
      </section></div>}
    </div>
  </section></div>
}

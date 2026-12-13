"use client"

import { fitStage } from "../cartoon-art"
import Link from "next/link"
import { ArrowLeft, Compass, Footprints, GraduationCap, RotateCcw, Settings, Trophy, Users, Volume2, VolumeX } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { useLanguage } from "@/lib/i18n/language"
import { gamesCopy, type FishingCopy } from "../copy"
import { FishingSetup, type FishingSetupValues } from "../lucky-fishing/fishing-setup"
import styles from "../lucky-fishing/fishing.module.css"
import track from "../marble-race/race.module.css"
import { useGameFullscreen } from "../use-game-fullscreen"
import { advance, endChase, expedition, start, settleChase, type Phase } from "./chase"
import { drawValley } from "./art"
import valley from "./valley.module.css"

export function DinoPreview() {
  const ref=useRef<HTMLCanvasElement>(null)
  useEffect(()=>{
    const ctx=ref.current?.getContext("2d")
    if(!ctx)return
    const s=expedition(8,1)
    Object.assign(s,{phase:"run",rexX:250,rexY:385,time:3.5,distance:380})
    return fitStage(ctx,()=>drawValley(ctx,s,[]),true)
  },[])
  return <canvas ref={ref} width={960} height={540} className="block h-full w-full object-cover" aria-hidden="true"/>
}

function sound(ctx: AudioContext, roar: boolean, close: boolean) {
  const osc=ctx.createOscillator(), gain=ctx.createGain(), now=ctx.currentTime
  osc.type=roar?"triangle":"sine"
  osc.frequency.setValueAtTime(roar?147:93,now)
  const duration=roar?.65:.15
  osc.frequency.exponentialRampToValueAtTime(roar?47:34,now+duration)
  gain.gain.setValueAtTime(.001,now)
  gain.gain.exponentialRampToValueAtTime(close?.13:.065,now+.025)
  gain.gain.exponentialRampToValueAtTime(.001,now+duration)
  osc.connect(gain);gain.connect(ctx.destination);osc.start(now);osc.stop(now+duration+.01)
}

function victory(ctx: AudioContext) {
  for (const [i,hz] of [523,659,784,1047].entries()) {
    const start = ctx.currentTime+i*.105
    const note = ctx.createOscillator(), gain = ctx.createGain()
    note.frequency.value = hz
    gain.gain.setValueAtTime(.001,start)
    gain.gain.exponentialRampToValueAtTime(.08,start+.02)
    gain.gain.exponentialRampToValueAtTime(.001,start+.25)
    note.connect(gain).connect(ctx.destination)
    note.start(start);note.stop(start+.26)
  }
}

export default function DinoGame(){
  const {locale}=useLanguage()
  const copy=gamesCopy[locale]
  const [config,setConfig]=useState<FishingSetupValues>()
  const [setup,setSetup]=useState(true), [round,setRound]=useState(0), [mute,setMute]=useState(false)
  const {screen,presenting,screenButton}=useGameFullscreen(copy)
  return <main ref={screen} data-presenting={presenting||undefined} data-racing={!setup||undefined} className={`${styles.game} ${track.game} ${valley.game}`}>
    {setup && <div className={styles.scene}><DinoPreview/></div>}
    <header className={`${styles.header} ${track.header}`}>
      <Link href="/dashboard/games" className={styles.back} aria-label={copy.back}><ArrowLeft/><span>{copy.back}</span></Link>
      <h1 className={styles.plaque}><Footprints aria-hidden="true"/>{copy.dino}</h1>
      {!setup && config && <div className={`${styles.classStatus} ${track.classStatus}`}><span><GraduationCap/>{config.className}</span><span><Users/>{copy.studentsLabel} <strong>{config.students.length}</strong></span></div>}
      <div className={styles.headerActions}>
        <button className={styles.sound} aria-label={mute?copy.soundOn:copy.soundOff} title={mute?copy.soundOn:copy.soundOff} aria-pressed={!mute} onClick={()=>setMute(v=>!v)}>{mute?<VolumeX/>:<Volume2/>}</button>
        {screenButton}
      </div>
    </header>
    {setup || !config ? <FishingSetup game="dino" initial={config} onStart={value=>{setConfig(value);setSetup(false)}}/> :
      <Round key={round} config={config} copy={copy} mute={mute} replay={()=>setRound(v=>v+1)} settings={()=>setSetup(true)}/>}
  </main>
}

function Round({config,copy,mute,replay,settings}:{config:FishingSetupValues;copy:FishingCopy;mute:boolean;replay:()=>void;settings:()=>void}){
  const [scene]=useState(()=>expedition(config.students.length,config.target))
  const [phase,setPhase]=useState<Phase>("ready")
  const ref=useRef<HTMLCanvasElement>(null), audio=useRef<AudioContext|null>(null)
  const launch=()=>{
    if(!mute && window.AudioContext){
      audio.current??=new AudioContext()
      void audio.current.resume().catch(()=>{})
    }
    start(scene);setPhase(scene.phase)
  }
  useEffect(()=>{
    const context = audio.current
    if (context) void (mute ? context.suspend() : context.resume()).catch(()=>{})
  },[mute])
  useEffect(()=>()=>{void audio.current?.close().catch(()=>{});audio.current=null},[])
  useEffect(()=>{
    const ctx=ref.current?.getContext("2d")
    if(!ctx)return
    const disconnect=fitStage(ctx)
    let frame=0,last=0,nextBeat=0
    const names=config.students.map(s=>s.name)
    const render=(now:number)=>{
      const old=scene.phase
      advance(scene,last?Math.min(.065,(now-last)/1000):0)
      last=now
      if(old!==scene.phase) {
        setPhase(scene.phase)
        if(scene.phase==="caught" && audio.current && !mute) victory(audio.current)
      }
      if(!mute && audio.current && ["roar","run","pounce","hold"].includes(scene.phase) && scene.time>=nextBeat){
        sound(audio.current,scene.phase==="roar"&&scene.age>1.7,scene.phase==="pounce")
        nextBeat=scene.time+(scene.phase==="pounce"?.28:.6)
      }
      drawValley(ctx,scene,names)
      frame=requestAnimationFrame(render)
    }
    frame=requestAnimationFrame(render)
    return ()=>{ cancelAnimationFrame(frame); disconnect() }
  },[config.students,scene,mute])
  const complete=scene.picked.length>=config.target
  const summary=()=>{endChase(scene);setPhase("summary")}
  return <div className={track.layout}><section className={track.board}>
    <div className={track.actions}>
      {!["ready","caught","summary","retry"].includes(phase) && <button className={styles.blueButton} onClick={()=>{settleChase(scene);setPhase(scene.phase)}}>{copy.skip}</button>}
      {phase==="retry" && <><strong role="status">{copy.dinoEscaped}</strong><button className={styles.blueButton} onClick={launch}>{copy.dinoNext}</button></>}
      {!["caught","summary","ready"].includes(phase) && <button className={styles.quietButton} onClick={summary}>{copy.finish}</button>}
      {phase==="ready" && <button className={styles.goldButton} onClick={launch}><Compass/>{copy.dinoStart}</button>}
      {phase==="caught" && <>{!complete && <button className={styles.blueButton} onClick={launch}>{copy.dinoNext}</button>}<button className={styles.greenButton} onClick={summary}>{copy.finish}</button></>}
      {phase==="summary" && <button className={styles.blueButton} onClick={replay}><RotateCcw/>{copy.replay}</button>}
      {(phase==="summary"||phase==="ready") && <button className={styles.quietButton} onClick={settings}><Settings/>{copy.settings}</button>}
    </div>
    <div className={valley.stage}>
      <canvas ref={ref} width={960} height={540} role="img" aria-label={copy.dino}/>
      {(phase==="caught"||phase==="summary") && <div className={valley.overlay}><section className={styles.resultCard} aria-live="polite">
        <h2 className={styles.ribbon}><Trophy/>{phase==="caught"?copy.dinoCaught:copy.dinoSummary}</h2>
        {phase==="caught"? <p className={styles.studentName}>{config.students[scene.focus].name}</p> :
        <ol className={valley.list}>{scene.picked.map((id,i)=><li key={id}><b>#{i+1}</b> {config.students[id].name}</li>)}</ol>}
      </section></div>}
    </div>
  </section></div>
}

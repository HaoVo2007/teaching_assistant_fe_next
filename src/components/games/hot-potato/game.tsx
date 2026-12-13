"use client"

import Link from "next/link"
import { ArrowLeft, Bomb, GraduationCap, Pause, Play, Trophy, Users, Volume2, VolumeX } from "lucide-react"
import { useEffect, useEffectEvent, useMemo, useRef, useState } from "react"
import { useLanguage } from "@/lib/i18n/language"
import { fitStage } from "../cartoon-art"
import { gamesCopy } from "../copy"
import { FishingSetup, type FishingSetupValues } from "../lucky-fishing/fishing-setup"
import { useGameAudio } from "../use-game-audio"
import { useGameFullscreen } from "../use-game-fullscreen"
import styles from "../lucky-fishing/fishing.module.css"
import track from "../marble-race/race.module.css"
import scene from "./stage.module.css"
import { arrange, drawStage } from "./art"
import { fuseSeconds, planRound, revealAt, type Round } from "./round"

export function PotatoPreview(){
  const ref=useRef<HTMLCanvasElement>(null)
  useEffect(()=>{
    const p=ref.current?.getContext("2d")
    if(!p)return
    const ids=[0,1,2,3,4,5,6,7]
    const ring=arrange(p,ids.map(()=>""),ids)
    const pass={from:6,to:2,start:0,end:4,trick:"lob" as const}
    return fitStage(p,()=>drawStage(p,ring,{target:2,passes:[pass],routes:[]},2,true),true)
  },[])
  return <canvas ref={ref} width={960} height={540} className="block h-full w-full object-cover" aria-hidden="true"/>
}

export default function HotPotato(){
  const {locale}=useLanguage()
  const copy=gamesCopy[locale]
  const [config,setConfig]=useState<FishingSetupValues>()
  const [playing,setPlaying]=useState(false)
  const {screen,presenting,screenButton}=useGameFullscreen(copy)
  const sound=useGameAudio()
  return <main ref={screen} data-racing={playing||undefined} data-presenting={presenting||undefined} className={`${styles.game} ${track.game} ${scene.game}`}>
    {!playing && <div className={styles.scene}><PotatoPreview/></div>}
    <header className={`${styles.header} ${track.header}`}>
      <Link className={styles.back} href="/dashboard/games" aria-label={copy.back}><ArrowLeft/><span>{copy.back}</span></Link>
      <h1 className={styles.plaque}><Bomb/>{copy.potato}</h1>
      {playing && config && <div className={`${styles.classStatus} ${track.classStatus}`}><span><GraduationCap/>{config.className}</span><span><Users/>{config.students.length}</span></div>}
      <div className={styles.headerActions}>
        <button className={styles.sound} aria-label={sound.enabled?copy.soundOff:copy.soundOn} aria-pressed={sound.enabled} onClick={sound.toggle}>{sound.enabled?<Volume2/>:<VolumeX/>}</button>{screenButton}
      </div>
    </header>
    {playing && config ? <Table config={config} sound={sound.play} settings={()=>setPlaying(false)}/> :
      <FishingSetup initial={config} game="potato" onStart={value=>{setConfig(value);setPlaying(true)}}/>}
  </main>
}

type Phase="ready"|"running"|"paused"|"result"|"summary"
function Table({config,sound,settings}:{config:FishingSetupValues;sound:ReturnType<typeof useGameAudio>["play"];settings:()=>void}){
  const {locale}=useLanguage(), copy=gamesCopy[locale]
  const [picked,setPicked]=useState<number[]>([])
  const [phase,setPhase]=useState<Phase>("ready")
  const [roster,setRoster]=useState(()=>config.students.map((_,i)=>i))
  const names=useMemo(()=>roster.map(i=>config.students[i].name),[config.students,roster])
  const ref=useRef<HTMLCanvasElement>(null)
  const plan=useRef<Round|null>(null), elapsed=useRef(0), committed=useRef(false)
  const play=useEffectEvent(sound)
  function start(){
    const remaining=config.students.map((_,i)=>i).filter(i=>!picked.includes(i))
    if(!remaining.length || picked.length>=config.target)return
    plan.current=planRound(remaining.length)
    elapsed.current=0;committed.current=false
    setRoster(remaining);setPhase("running")
    sound("cast")
  }
  function reveal(){
    if(!plan.current || committed.current)return
    committed.current=true
    elapsed.current=revealAt
    const winner=roster[plan.current.target]
    setPicked(old=>[...old,winner]);setPhase("result");sound("catch")
  }
  const onReveal=useEffectEvent(reveal)
  useEffect(()=>{
    const p=ref.current?.getContext("2d")
    if(!p)return
    const ring=arrange(p,names,roster)
    let ambient=0
    const paint=()=>drawStage(p,ring,plan.current,elapsed.current,false,phase==="ready"?ambient:elapsed.current,locale)
    const disconnect=fitStage(p,paint)
    let id=0,last:number|null=null,beat=-1
    function frame(now:number){
      if(phase==="ready"){
        ambient=now/1000
        paint()
        id=requestAnimationFrame(frame)
        return
      }
      const before=elapsed.current
      elapsed.current=Math.min(revealAt,before+(last===null?0:(now-last)/1000))
      last=now
      const t=elapsed.current
      const tick=Math.floor(t*(t<10?2:t<17?3:4))
      if(t>=fuseSeconds && before<fuseSeconds)play("splash")
      else if(t<fuseSeconds && tick!==beat){beat=tick;play(t<15 && tick%4===0?"melody":tick%3===0?"bounce":"click")}
      paint()
      if(t>=revealAt)onReveal()
      else id=requestAnimationFrame(frame)
    }
    const requestPause=()=>{if(document.hidden && phase==="running")setPhase("paused")}
    document.addEventListener("visibilitychange",requestPause)
    if(phase==="running" || phase==="ready")id=requestAnimationFrame(frame)
    return ()=>{cancelAnimationFrame(id);disconnect();document.removeEventListener("visibilitychange",requestPause)}
  },[phase,names,roster,locale])
  const winner=picked.at(-1)
  return <div className={track.layout}><section className={track.board}>
    <div className={track.actions}>
      {phase==="ready" && <button className={styles.goldButton} onClick={start}><Play/>{copy.potatoStart}</button>}
      {(phase==="running"||phase==="paused") && <>
        <button className={styles.blueButton} onClick={()=>setPhase(phase==="running"?"paused":"running")}>{phase==="running"?<Pause/>:<Play/>}{phase==="running"?copy.potatoPause:copy.potatoResume}</button>
        <button className={styles.quietButton} onClick={reveal}>{copy.skip}</button>
      </>}
      {phase==="result" && picked.length<config.target && <button className={styles.goldButton} onClick={start}>{copy.potatoNext}</button>}
      {phase!=="summary" ? <button className={styles.quietButton} onClick={()=>setPhase("summary")}>{copy.finish}</button> :
        <><button className={styles.blueButton} onClick={()=>{setPicked([]);setRoster(config.students.map((_,i)=>i));plan.current=null;elapsed.current=0;setPhase("ready")}}>{copy.replay}</button>
        <button className={styles.quietButton} onClick={settings}>{copy.settings}</button></>}
    </div>
    <div className={scene.stage}>
      <canvas ref={ref} width="960" height="540" role="img" aria-label={copy.potato}/>
      {(phase==="summary" || phase==="result") && <div className={scene.overlay}><section className={styles.resultCard} aria-live="polite">
        <h2 className={styles.ribbon}><Trophy/>{phase==="summary"?copy.potatoSummary:`${copy.selected} #${picked.length}`}</h2>
        {phase==="result" && winner!==undefined ? <p className={styles.studentName}>{config.students[winner].name}</p> :
          <ol className={scene.list}>{picked.map((id,i)=><li key={id}>#{i+1} · {config.students[id].name}</li>)}</ol>}
      </section></div>}
    </div>
  </section></div>
}

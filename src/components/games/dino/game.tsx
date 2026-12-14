"use client"

import { useGameAudio, type GameAudio } from "../use-game-audio"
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
import { GameDialogue, type DialogueLine } from "../game-dialogue"
import { valleyPainter } from "./art"
import valley from "./valley.module.css"

const dialogue = {
  explore: { vi: "Cùng khám phá thung lũng khủng long nào!", en: "Let's explore the dinosaur valley!" },
  roar: { vi: "Gầm! T-Rex xuất hiện sau tảng đá!", en: "Roar! T-Rex is behind the rock!" },
  run: { vi: "T-Rex đang đuổi theo! Chạy mau!", en: "T-Rex is chasing us! Run!" },
  pounce: { vi: "Cẩn thận! T-Rex sắp vồ tới!", en: "Look out! T-Rex is about to pounce!" },
  hold: { vi: "Bắt được rồi!", en: "Got one!" },
  escape: { vi: "Vồ hụt rồi! Bạn ấy chạy thoát!", en: "A near miss! The explorer got away!" },
  search: { vi: "T-Rex quay lại tìm mục tiêu tiếp theo!", en: "T-Rex is looking for another explorer!" },
  caught: { vi: "Cùng xem T-Rex tìm được bạn nào nhé!", en: "Let's see who T-Rex found!" },
} satisfies Partial<Record<Phase, DialogueLine>>

export default function DinoGame(){
  const {locale}=useLanguage()
  const copy=gamesCopy[locale]
  const [config,setConfig]=useState<FishingSetupValues>()
  const [setup,setSetup]=useState(true), [round,setRound]=useState(0)
  const audio=useGameAudio("dino",true), mute=!audio.enabled
  const {screen,presenting,screenButton}=useGameFullscreen(copy)
  return <main ref={screen} data-presenting={presenting||undefined} data-racing={!setup||undefined} className={`${styles.game} ${track.game} ${valley.game}`}>
    <header className={`${styles.header} ${track.header}`}>
      <Link href="/dashboard/games" className={styles.back} aria-label={copy.back}><ArrowLeft/><span>{copy.back}</span></Link>
      <h1 className={styles.plaque}><Footprints aria-hidden="true"/>{copy.dino}</h1>
      {!setup && config && <div className={`${styles.classStatus} ${track.classStatus}`}><span><GraduationCap/>{config.className}</span><span><Users/>{copy.studentsLabel} <strong>{config.students.length}</strong></span></div>}
      <div className={styles.headerActions}>
        <button className={styles.sound} aria-label={mute?copy.soundOn:copy.soundOff} title={mute?copy.soundOn:copy.soundOff} aria-pressed={!mute} onClick={audio.toggle}>{mute?<VolumeX/>:<Volume2/>}</button>
        {screenButton}
      </div>
    </header>
    {setup || !config ? <FishingSetup game="dino" initial={config} onStart={value=>{setConfig(value);setSetup(false)}}/> :
      <Round key={round} config={config} copy={copy} audio={audio} replay={()=>setRound(v=>v+1)} settings={()=>setSetup(true)}/>}
  </main>
}

function Round({config,copy,audio,replay,settings}:{config:FishingSetupValues;copy:FishingCopy;audio:GameAudio;replay:()=>void;settings:()=>void}){
  const {locale}=useLanguage()
  const [scene]=useState(()=>expedition(config.students.length,config.target))
  const [phase,setPhase]=useState<Phase>("ready")
  const caption = phase === "ready" || phase === "summary" ? "" : dialogue[phase][locale]
  const ref=useRef<HTMLCanvasElement>(null)
  const {play,stop}=audio
  const launch=()=>{audio.unlock(); start(scene);setPhase(scene.phase)}
  useEffect(()=>stop,[stop])
  useEffect(()=>{
    const ctx=ref.current?.getContext("2d")
    if(!ctx)return
    const disconnect=fitStage(ctx)
    let frame=0,last=0,nextBeat=0,foot=0
    const drawValley = valleyPainter(ctx, config.students.map(student => student.name))
    const render=(now:number)=>{
      const old=scene.phase
      advance(scene,last?Math.min(.065,(now-last)/1000):0)
      last=now
      if(old!==scene.phase) {
        setPhase(scene.phase)
        if(scene.phase==="roar")play("roar")
        if(scene.phase==="escape")play("escape")
        if(scene.phase==="caught")play("catch")
      }
      if((scene.phase==="run" || scene.phase==="pounce" || scene.phase==="escape" || scene.phase==="search" || scene.phase==="explore") && scene.time>=nextBeat){
        const sprint=scene.phase==="pounce" || scene.phase==="escape"
        play(++foot%3===0 && scene.phase!=="explore" ? "stomp" : foot%2 ? "left" : "right")
        nextBeat=scene.time+(sprint?.24:scene.phase==="explore"?.76:.48)
      }
      drawValley(scene)
      frame=requestAnimationFrame(render)
    }
    frame=requestAnimationFrame(render)
    return ()=>{ cancelAnimationFrame(frame); disconnect() }
  },[config.students,scene,play])
  const complete=scene.picked.length>=config.target
  const summary=()=>{stop();endChase(scene);setPhase("summary")}
  return <div className={track.layout}><section className={track.board}>
    <div className={track.actions}>
      {!["ready","caught","summary"].includes(phase) && <button className={styles.blueButton} onClick={()=>{stop();settleChase(scene);play("catch");setPhase(scene.phase)}}>{copy.skip}</button>}
      {!["caught","summary","ready"].includes(phase) && <button className={styles.quietButton} onClick={summary}>{copy.finish}</button>}
      {phase==="ready" && <button className={styles.goldButton} onClick={launch}><Compass/>{copy.dinoStart}</button>}
      {phase==="caught" && <>{!complete && <button className={styles.blueButton} onClick={launch}>{copy.dinoNext}</button>}<button className={styles.greenButton} onClick={summary}>{copy.finish}</button></>}
      {phase==="summary" && <button className={styles.blueButton} onClick={replay}><RotateCcw/>{copy.replay}</button>}
      {(phase==="summary"||phase==="ready") && <button className={styles.quietButton} onClick={settings}><Settings/>{copy.settings}</button>}
    </div>
    <div className={valley.stage}>
      <canvas ref={ref} width={960} height={540} role="img" aria-label={copy.dino}/>
      <GameDialogue text={caption}/>
      {(phase==="caught"||phase==="summary") && <div className={valley.overlay}><section className={styles.resultCard} aria-live="polite">
        <h2 className={styles.ribbon}><Trophy/>{phase==="caught"?copy.dinoCaught:copy.dinoSummary}</h2>
        {phase==="caught"? <p className={styles.studentName}>{config.students[scene.focus].name}</p> :
        <ol className={valley.list}>{scene.picked.map((id,i)=><li key={id}><b>#{i+1}</b> {config.students[id].name}</li>)}</ol>}
      </section></div>}
    </div>
  </section></div>
}

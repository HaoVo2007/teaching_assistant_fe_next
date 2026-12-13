"use client"

import { fitStage } from "../cartoon-art"
import Link from "next/link"
import { ArrowLeft, GraduationCap, Orbit, RotateCcw, Settings, Sparkles, Users, Volume2, VolumeX } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { useLanguage } from "@/lib/i18n/language"
import { gamesCopy } from "../copy"
import { FishingSetup, type FishingSetupValues } from "../lucky-fishing/fishing-setup"
import styles from "../lucky-fishing/fishing.module.css"
import { useGameFullscreen } from "../use-game-fullscreen"
import track from "../marble-race/race.module.css"
import city from "./ufo.module.css"
import { drawCity } from "./art"
import { enter, launch, settleMission, mission, tick, type Phase } from "./mission"

export function UfoPreview() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const p = ref.current?.getContext("2d")
    if (!p) return
    const scene = mission([],0)
    enter(scene,"scan")
    scene.ship = 360
    return fitStage(p,()=>drawCity(p,scene),true)
  }, [])
  return <canvas ref={ref} width={960} height={540} aria-hidden="true" className="block h-full w-full object-cover"/>
}

const lines = {
  vi: { city:"Bắt đầu chuyến săn", blackout:"Thành phố mất điện…", arrival:"UFO xuất hiện!", scan:"UFO đang quét tìm mục tiêu…", lock:"Đã khóa mục tiêu!", lift:"Tia sáng đang nâng bạn lên!", struggle:"Đang cố gắng thoát khỏi UFO!", escape:"Thoát rồi! Hạ cánh an toàn!", beamUp:"UFO bắt được rồi!", caught:"UFO đã tìm thấy bạn!", end:"Kết quả chuyến săn", capture:"UFO bắt giữ", resistance:"Khả năng thoát", next:"UFO tiếp tục săn" },
  en: { city:"Start the mission", blackout:"The city lights are going out…", arrival:"Here comes the UFO!", scan:"Scanning the city…", lock:"Target locked!", lift:"The beam is lifting you!", struggle:"Trying to escape the UFO!", escape:"Escaped! A safe landing!", beamUp:"Got you!", caught:"The UFO found you!", end:"Mission results", capture:"UFO capture", resistance:"Chance to escape", next:"Find the next student" },
}

function cue(audio: AudioContext, phase: Phase) {
  if(phase==="blackout" || phase==="arrival"){
    const engine=audio.createOscillator(), envelope=audio.createGain(), now=audio.currentTime
    engine.type="triangle"
    engine.frequency.setValueAtTime(phase==="blackout"?136:62,now)
    engine.frequency.exponentialRampToValueAtTime(phase==="blackout"?48:144,now+1.9)
    envelope.gain.setValueAtTime(.001,now)
    envelope.gain.exponentialRampToValueAtTime(.055,now+.18)
    envelope.gain.exponentialRampToValueAtTime(.001,now+2.1)
    engine.connect(envelope);envelope.connect(audio.destination);engine.start(now);engine.stop(now+2.15)
  }
  const notes = phase==="caught" ? [523,659,784,1046] : phase==="escape" ? [493,392,294] : phase==="blackout" ? [330,210,130] : phase==="arrival" ? [165,247,196] : phase==="lock" ? [660,880] : phase==="scan" ? [830,415] : phase==="lift" ? [244,366,488] : []
  notes.forEach((hz,i)=>{
    const source=audio.createOscillator(), gain=audio.createGain(), at=audio.currentTime+i*.14
    source.type="sine"; source.frequency.value=hz
    gain.gain.setValueAtTime(.001,at);gain.gain.exponentialRampToValueAtTime(.065,at+.04);gain.gain.exponentialRampToValueAtTime(.001,at+.23)
    source.connect(gain);gain.connect(audio.destination);source.start(at);source.stop(at+.24)
  })
}

export default function UfoGame() {
  const { locale } = useLanguage()
  const copy=gamesCopy[locale], words=lines[locale]
  const [config,setConfig]=useState<FishingSetupValues>()
  const [setup,setSetup]=useState(true)
  const [round,setRound]=useState(0)
  const [muted,setMuted]=useState(false)
  const { screen, presenting, screenButton } = useGameFullscreen(copy)
  const soundLabel = muted ? copy.soundOn : copy.soundOff
  return <main ref={screen} data-presenting={presenting || undefined} data-racing={!setup || undefined} className={`${styles.game} ${track.game} ${city.game}`}>
    {setup && <div className={styles.scene}><UfoPreview/></div>}
    <header className={`${styles.header} ${track.header}`}>
      <Link className={styles.back} href="/dashboard/games" aria-label={copy.back}><ArrowLeft/><span>{copy.back}</span></Link>
      <h1 className={styles.plaque}><Orbit aria-hidden="true"/>{copy.ufo}</h1>
      {!setup && config && <div className={`${styles.classStatus} ${track.classStatus}`}><span><GraduationCap/>{config.className}</span><span><Users/>{copy.studentsLabel} <strong>{config.students.length}</strong></span></div>}
      <div className={styles.headerActions}>
        <button type="button" className={styles.sound} aria-label={soundLabel} title={soundLabel} aria-pressed={!muted} onClick={()=>setMuted(value=>!value)}>
        {muted ? <VolumeX aria-hidden="true"/> : <Volume2 aria-hidden="true"/>}
        </button>
        {screenButton}
      </div>
    </header>
    {setup || !config ? <FishingSetup game="ufo" initial={config} onStart={value=>{setConfig(value);setSetup(false)}}/> :
      <Round key={round} muted={muted} config={config} words={words} copy={copy} replay={()=>setRound(n=>n+1)} settings={()=>setSetup(true)}/>}
  </main>
}

function Round({config,words,copy,replay,settings,muted}:{muted:boolean;config:FishingSetupValues;words:typeof lines.vi;copy:typeof gamesCopy.vi | typeof gamesCopy.en;replay:()=>void;settings:()=>void}) {
  const [scene]=useState(()=>mission(config.students.map(s=>s.name),config.target))
  const [phase,setPhase]=useState<Phase>("city")
  const [meters,setMeters]=useState([0,0])
  const ref=useRef<HTMLCanvasElement>(null)
  const sound=useRef<AudioContext|null>(null)
  const choose=(next:Phase)=>{
    if(!muted && !sound.current && window.AudioContext) sound.current=new AudioContext()
    if(!muted && sound.current) { void sound.current.resume().catch(()=>{});cue(sound.current,next) }
    if(next==="blackout" || next==="scan") launch(scene,next==="blackout")
    else enter(scene,next)
    setPhase(scene.phase)
  }
  useEffect(()=>{
    const context = sound.current
    if (context) void (muted ? context.suspend() : context.resume()).catch(()=>{})
  },[muted])
  useEffect(()=>()=>{void sound.current?.close().catch(()=>{});sound.current=null},[])
  useEffect(()=>{
    const p=ref.current?.getContext("2d")
    if(!p)return
    const disconnect=fitStage(p)
    let frame=0,last=0,update=0
    const render=(now:number)=>{
      const dt=last?Math.min(.06,(now-last)/1000):0
      last=now
      const prev=scene.phase
      tick(scene,dt)
      if(scene.phase!==prev){
        setPhase(scene.phase)
        if(!muted && sound.current)cue(sound.current,scene.phase)
      }
      if(scene.phase==="struggle" && now>=update){setMeters([Math.round(scene.capture*100),Math.round(scene.escape*100)]);update=now+70}
      if(prev==="struggle" && scene.phase!==prev)setMeters([Math.round(scene.capture*100),Math.round(scene.escape*100)])
      drawCity(p,scene)
      frame=requestAnimationFrame(render)
    }
    frame=requestAnimationFrame(render)
    return ()=>{ cancelAnimationFrame(frame); disconnect() }
  },[scene,muted])
  const person=config.students[scene.focus]
  const complete=scene.picked.length>=config.target
  return <div className={track.layout}>
    <section className={track.board}>
      <div className={track.actions}>
        {!["city","end","caught"].includes(phase) && <>
          {phase!=="escape" && <button className={styles.blueButton} onClick={()=>{settleMission(scene);setPhase(scene.phase)}}>{copy.skip}</button>}
          <button className={styles.quietButton} onClick={()=>choose("end")}>{copy.finish}</button>
        </>}
        {phase==="city" && <button type="button" className={styles.goldButton} onClick={()=>choose("blackout")}><Orbit/>{words.city}</button>}
        {phase==="caught" && <>
          {!complete && <button type="button" className={styles.blueButton} onClick={()=>choose("scan")}>{words.next}</button>}
          <button type="button" className={styles.greenButton} onClick={()=>choose("end")}>{copy.finish}</button>
        </>}
        {phase==="end" && <button type="button" className={styles.blueButton} onClick={replay}><RotateCcw/>{copy.replay}</button>}
        {(phase==="city" || phase==="end") && <button type="button" className={styles.quietButton} onClick={settings}><Settings/>{copy.settings}</button>}
      </div>
      <div className={city.stage}>
      <canvas ref={ref} width={960} height={540} aria-label={copy.ufo} role="img"/>
      {(phase==="caught" || phase==="end") ? <div className={city.result}><section className={styles.resultCard}>
        <h2 className={styles.ribbon}><Sparkles/>{words[phase]}</h2>
        {phase==="caught" ? <p className={styles.studentName}>{person?.name}</p> : <ul className={city.list}>{scene.picked.map(i=><li key={i}>{config.students[i].name}</li>)}</ul>}
      </section></div> : phase!=="city" && <div className={city.status}>
        <strong role="status">{words[phase]}</strong>
        
        {["struggle","escape","beamUp"].includes(phase) && <div className={city.meters}>{[words.capture,words.resistance].map((text,i)=><label key={text}>{text} · {meters[i]}%<progress value={meters[i]} max={100}/></label>)}</div>}
      </div>}
      </div>
    </section>
  </div>
}

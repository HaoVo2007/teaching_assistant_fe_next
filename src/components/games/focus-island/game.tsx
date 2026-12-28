"use client"

import Link from "next/link"
import {useEffect,useEffectEvent,useMemo,useState} from "react"
import {useLanguage} from "@/lib/i18n/language"
import {gamesCopy} from "../copy"
import {useGameFullscreen} from "../use-game-fullscreen"
import common from "../lucky-fishing/fishing.module.css"
import styles from "./island.module.css"
import {islandCopy} from "./copy"
import {advance,clock,newSession,stageAt} from "./engine"
import {useMicrophone,type MicStatus} from "./use-microphone"
import {IslandStage} from "./stage"
import {defaults,type SceneOptions} from "./scene"
import type {Environment} from "./environment"
import type {Noise} from "./animals"

type Copy=typeof islandCopy.vi|typeof islandCopy.en
type Mode="setup"|"play"|"paused"|"result"
function Meter({t,level,threshold,status,noise}:{t:Copy;level:number;threshold:number;status:MicStatus;noise:Noise}){
  const percent=(v:number)=>Math.min(100,Math.max(0,(v+90)/90*100))
  return <div className={styles.meter} data-noise={noise}>
    <div><b>{t.noise}</b><strong>{status==="ready"?t[noise]:t[status]}</strong></div>
    <div className={styles.meterTrack} role="meter" aria-label={t.noise} aria-valuemin={0} aria-valuemax={100} aria-valuenow={status==="ready"?Math.round(percent(level)):0}>
      <i style={{width:`${status==="ready"?percent(level):0}%`}}/><span style={{left:`${percent(threshold)}%`}}/>
    </div>
  </div>
}
export default function FocusIslandGame(){
  const {locale}=useLanguage(),t=islandCopy[locale],copy=gamesCopy[locale]
  const {screen,presenting,screenButton}=useGameFullscreen(copy)
  const [mode,setMode]=useState<Mode>("setup"),[minutes,setMinutes]=useState(10),[threshold,setThreshold]=useState(-42)
  const [environment,setEnvironment]=useState<Environment>("day"),[quality,setQuality]=useState<SceneOptions["quality"]>("auto"),[penalty,setPenalty]=useState(.25)
  const [seed,setSeed]=useState(417),[session,setSession]=useState(newSession)
  const mic=useMicrophone(threshold),result=session.complete||mode==="result"
  const valid=Number.isFinite(minutes)&&minutes>=1&&minutes<=120
  const running=mode==="play"&&mic.status==="ready"&&!result
  const tick=useEffectEvent((dt:number)=>setSession(old=>advance(old,dt,mic.current.current.state,minutes*60,penalty)))
  const stop=mic.stop
  useEffect(()=>{
    if(!running)return
    let previous=performance.now()
    const timer=window.setInterval(()=>{const now=performance.now();if(!document.hidden)tick(Math.min(.25,(now-previous)/1000));previous=now},100)
    return()=>window.clearInterval(timer)
  },[running])
  useEffect(()=>{
    function hide(){if(document.hidden){stop();setMode(old=>old==="play"?"paused":old)}}
    document.addEventListener("visibilitychange",hide)
    return()=>document.removeEventListener("visibilitychange",hide)
  },[stop])
  useEffect(()=>{if(session.complete)stop()},[session.complete,stop])
  const stage=stageAt(session.developed)
  const options=useMemo<SceneOptions>(()=>({...defaults,progress:mode==="setup"?0:session.developed,noise:running?mic.reading.state:"quiet",environment,quality,celebrate:session.complete}),[mode,session.developed,session.complete,running,mic.reading.state,environment,quality])
  function begin(){if(valid&&mic.status==="ready"){setSession(newSession());setMode("play")}}
  function pause(){stop();setMode("paused")}
  async function resume(){if(await mic.start())setMode("play")}
  function finish(){if(window.confirm(t.confirm)){stop();setMode("result")}}
  async function reset(replay:boolean){stop();setSession(newSession());setMode("setup");if(replay){setSeed(v=>(v+7919)%1000000);if(await mic.start()&&valid)setMode("play")}}
  const meter=<Meter t={t} level={mic.reading.level} threshold={threshold} status={mic.status} noise={mic.reading.state}/>
  return <main ref={screen} className={`${common.game} ${styles.game}`} data-presenting={presenting||undefined}>
    <header className={`${common.header} ${styles.header}`}>
      <Link href="/dashboard/games?tab=focus" className={`${common.back} ${styles.back}`}>{copy.back}</Link>
      <h1 className={common.plaque}>{t.title}</h1>
      <div className={`${common.headerActions} ${styles.headerActions}`}>{screenButton}</div>
    </header>
    {mode==="setup"?<section className={styles.setupLayout}>
      <div className={styles.stagePanel}>
        <div className={styles.stage}><IslandStage seed={seed} options={options} label={t.title}/></div>
        <div className={styles.setupIntro}><h2>{t.stages[0]}</h2><p>{t.quietHint}</p></div>
      </div>
      <div className={styles.controlPanel}>
        <h2 className={styles.setupHeading}>{t.setup}</h2>
        <label className={styles.field}>{t.duration}<input type="number" min={1} max={120} value={minutes||""} onChange={e=>setMinutes(e.target.valueAsNumber||0)}/></label>
        <p className={styles.hint}>{valid?t.durationHint:t.invalid}</p>
        <div className={styles.preset}>{[5,10,15,20,30].map(n=><button type="button" key={n} className={minutes===n?common.blueButton:common.quietButton} aria-pressed={minutes===n} onClick={()=>setMinutes(n)}>{n}</button>)}</div>
        <label className={styles.field}>{t.environment}<select value={environment} onChange={e=>setEnvironment(e.target.value as Environment)}>{(["auto","morning","day","sunset","night"] as const).map(v=><option key={v} value={v}>{t[v]}</option>)}</select></label>
        <label className={styles.field}>{t.quality}<select value={quality} onChange={e=>setQuality(e.target.value as SceneOptions["quality"])}>{(["auto","high","medium","low"] as const).map(v=><option key={v} value={v}>{t[v]}</option>)}</select></label>
        <label className={styles.field}>{t.penalty}<select value={penalty} onChange={e=>setPenalty(Number(e.target.value))}><option value={0}>{t.none}</option><option value={.25}>{t.gentle}</option><option value={.5}>{t.normal}</option></select></label>
        <div className={styles.micPanel}>
          <div className={styles.micHeader}><b>{t.mic}</b><button type="button" className={mic.status==="ready"?common.greenButton:common.blueButton} disabled={mic.status==="ready"||mic.status==="opening"} onClick={()=>void mic.start()}>{mic.status==="ready"?t.ready:mic.status==="opening"?t.opening:t.open}</button></div>
          {meter}
          {["denied","unavailable","lost"].includes(mic.status)&&<p role="alert" className={styles.error}>{t[mic.status]}</p>}
          <label className={styles.field}><span>{t.threshold}<b>{threshold} dBFS</b></span><input type="range" min={-75} max={-12} value={threshold} onChange={e=>setThreshold(Number(e.target.value))}/></label>
          <button type="button" className={common.quietButton} disabled={mic.status!=="ready"} onClick={()=>setThreshold(Math.max(-75,Math.min(-12,Math.round(mic.reading.level+7))))}>{t.calibrate}</button>
          <p className={styles.hint}>{t.privacy}</p>
        </div>
        <button type="button" className={common.goldButton} disabled={!valid||mic.status!=="ready"} onClick={begin}>{t.start}</button>
        <Link className={styles.previewLink} href="/dashboard/games/focus-island/preview">{t.preview}</Link>
      </div>
    </section>:<section className={styles.playLayout}>
      <div className={styles.playToolbar}>
        <div><span>{t.stage} {stage+1}/6</span><h2>{t.stages[stage]}</h2></div>
        <div className={styles.playButtons}>
          {!result&&(mode==="paused"||mic.status!=="ready"?<button className={common.greenButton} disabled={mic.status==="opening"} onClick={()=>void resume()}>{t.resume}</button>:<button className={common.blueButton} onClick={pause}>{t.pause}</button>)}
          {!result&&<button className={common.quietButton} onClick={finish}>{t.finish}</button>}
        </div>
        <div className={styles.playClock}><span>{t.elapsed}</span><b>{clock(session.elapsed)}</b></div>
      </div>
      <div className={styles.arena}>
        <IslandStage seed={seed} options={options} label={t.title}/>
        {!result&&mode!=="paused"&&session.elapsed-session.stageSince<4.5&&<div className={styles.hudEvent}>{t.events[stage]}</div>}
        {!result&&(mode==="paused"||mic.status!=="ready")&&<div className={styles.gameOverlay}><div className={styles.dialog}><h2>{mode==="paused"?t.paused:t.waiting}</h2>{mic.status!=="idle"&&mic.status!=="ready"&&<p>{t[mic.status]}</p>}<button className={common.greenButton} disabled={mic.status==="opening"} onClick={()=>void resume()}>{t.resume}</button></div></div>}
      </div>
      {result?<div className={styles.resultPanel}><h2>{session.complete?t.complete:t.early}</h2><p>{session.complete?t.congrats:t.encourage}</p><div className={styles.resultStats}><span>{t.developed}<b>{Math.floor(session.developed)}%</b></span><span>{t.elapsed}<b>{clock(session.elapsed)}</b></span><span>{t.quietTime}<b>{clock(session.quietTime)}</b></span><span>{t.best}<b>{clock(session.best)}</b></span></div><div className={styles.playButtons}><button className={common.goldButton} onClick={()=>reset(true)}>{t.replay}</button><button className={common.blueButton} onClick={()=>reset(false)}>{t.change}</button></div></div>:<div className={styles.playHud}>
        <div className={styles.focusProgress}>
          <div><b>{t.progress}</b><strong>{Math.floor(session.progress)}%</strong></div>
          <progress max={100} value={session.progress} aria-label={t.progress}/>
          <small>{t.developed}: {Math.floor(session.developed)}%</small>
          <p data-noise={mic.reading.state}>{t[running?mic.reading.state==="quiet"?"quietHint":mic.reading.state==="noisy"?"noisyHint":"loudHint":"paused"]}</p>
        </div>
        {meter}
        <div className={styles.focusStats}><span>{t.quietTime} <b>{clock(session.quietTime)}</b></span><span>{t.streak} <b>{clock(session.streak)}</b></span></div>
      </div>}
    </section>}
  </main>
}

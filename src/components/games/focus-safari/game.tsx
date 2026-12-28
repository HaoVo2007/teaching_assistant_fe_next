"use client"
import Link from "next/link"
import {useEffect,useEffectEvent,useMemo,useState} from "react"
import {useLanguage} from "@/lib/i18n/language"
import {gamesCopy} from "../copy"
import {useGameFullscreen} from "../use-game-fullscreen"
import common from "../lucky-fishing/fishing.module.css"
import ui from "../focus-island/island.module.css"
import {islandCopy} from "../focus-island/copy"
import {useMicrophone} from "../focus-island/use-microphone"
import {clock} from "../focus-island/engine"
import type {Environment} from "../focus-island/environment"
import {SafariStage} from "./stage"
import {defaults,type SceneOptions} from "./scene"
import {advance,newFocus,newSession,settle,type Focus} from "./engine"
import {byId,commons,rares,animals} from "./species"
import {safariCopy} from "./copy"
import {DiscoveryBook} from "./book"
import styles from "./safari.module.css"
type Mode="setup"|"play"|"paused"|"result"
const freshSeed=()=>{const values=new Uint32Array(2);window.crypto.getRandomValues(values);return values}

export default function FocusSafariGame(){
  const {locale}=useLanguage(),t=safariCopy[locale],shared=islandCopy[locale],games=gamesCopy[locale]
  const {screen,presenting,screenButton}=useGameFullscreen(games)
  const [mode,setMode]=useState<Mode>("setup"),[minutes,setMinutes]=useState(10),[threshold,setThreshold]=useState(-42)
  const [environment,setEnvironment]=useState<Environment>("day"),[quality,setQuality]=useState<SceneOptions["quality"]>("auto")
  const [seed,setSeed]=useState(735),[session,setSession]=useState(()=>newSession()),[book,setBook]=useState(false)
  const mic=useMicrophone(threshold),stop=mic.stop
  const result=session.complete||mode==="result",running=mode==="play"&&mic.status==="ready"&&!result,valid=Number.isFinite(minutes)&&minutes>=1&&minutes<=120
  const tick=useEffectEvent((dt:number)=>setSession(s=>advance(s,dt,mic.current.current,threshold,minutes*60)))
  useEffect(()=>{
    if(!running)return
    let previous=performance.now()
    const timer=window.setInterval(()=>{const now=performance.now();if(!document.hidden)tick(Math.min(.25,(now-previous)/1000));previous=now},100)
    return()=>window.clearInterval(timer)
  },[running])
  useEffect(()=>{
    function hide(){if(document.hidden){stop();setMode(s=>s==="play"?"paused":s);setSession(s=>s.complete?s:{...s,streak:0,gap:0,focus:newFocus()})}}
    document.addEventListener("visibilitychange",hide)
    return()=>document.removeEventListener("visibilitychange",hide)
  },[stop])
  useEffect(()=>{if(session.complete)stop()},[session.complete,stop])
  const ids=useMemo(()=>session.discoveries.map(d=>d.id),[session.discoveries])
  const commonCount=ids.filter(id=>byId[id].rarity==="common").length,rareCount=ids.length-commonCount
  const focus:Focus=running?session.focus.state:"quiet"
  const options=useMemo<SceneOptions>(()=>({...defaults,progress:mode==="setup"?0:session.progress,discovered:mode==="setup"?[]:ids,arrivals:mode!=="setup",focus,environment,quality,event:session.event?.id??null}),[mode,session.progress,ids,focus,environment,quality,session.event])
  const begin=()=>{if(!valid||mic.status!=="ready")return;const r=freshSeed();setSeed(r[0]);setSession(newSession(r[1]));setBook(false);setMode("play")}
  const pause=()=>{stop();setMode("paused");setSession(s=>({...s,streak:0,gap:0,focus:newFocus()}))}
  async function resume(){if(await mic.start()){setSession(s=>({...s,streak:0,gap:0,focus:newFocus()}));setMode("play")}}
  function finish(){if(window.confirm(t.confirm)){stop();setSession(s=>settle(s));setMode("result")}}
  const reset=()=>{stop();setSession(newSession());setBook(false);setMode("setup")}
  const percent=(n:number)=>Math.max(0,Math.min(100,(n+90)/90*100))
  const meter=<div className={ui.meter} data-noise={mic.reading.state}><div><b>{shared.noise}</b><strong>{mic.status==="ready"?mode==="setup"?shared[mic.reading.state]:t[focus]:shared[mic.status]}</strong></div><div className={ui.meterTrack} role="meter" aria-label={shared.noise} aria-valuemin={0} aria-valuemax={100} aria-valuenow={mic.status==="ready"?Math.round(percent(mic.reading.level)):0}><i style={{width:`${mic.status==="ready"?percent(mic.reading.level):0}%`}}/><span style={{left:`${percent(threshold)}%`}}/></div></div>
  const counters=<div className={styles.collection}><span>{t.common} <b>{commonCount}/{commons.length}</b></span><span>{t.rareCount} <b>{rareCount}/{rares.length}</b></span><span>{t.total} <b>{ids.length}/{animals.length}</b></span></div>
  return <main ref={screen} className={`${common.game} ${ui.game} ${styles.game}`} data-presenting={presenting||undefined}>
    <header className={`${common.header} ${ui.header} ${styles.header}`}><Link href="/dashboard/games?tab=focus" className={`${common.back} ${ui.back}`}>{games.back}</Link><h1 className={common.plaque}>{t.title}</h1><div className={`${common.headerActions} ${ui.headerActions}`}>{screenButton}</div></header>
    {mode==="setup"?<section className={ui.setupLayout}>
      <div className={ui.stagePanel}><div className={ui.stage}><SafariStage seed={seed} options={options} label={t.title}/></div><div className={ui.setupIntro}><p>{t.intro}</p></div></div>
      <div className={ui.controlPanel}>
        <h2 className={ui.setupHeading}>{t.setup}</h2>
        <label className={ui.field}>{t.duration}<input type="number" min={1} max={120} value={minutes||""} onChange={e=>setMinutes(e.target.valueAsNumber||0)}/></label>
        <p className={ui.hint}>{valid?t.hint:shared.invalid}</p>
        <div className={ui.preset}>{[5,10,15,20,30].map(n=><button key={n} type="button" className={minutes===n?common.blueButton:common.quietButton} aria-pressed={minutes===n} onClick={()=>setMinutes(n)}>{n}</button>)}</div>
        <label className={ui.field}>{shared.environment}<select value={environment} onChange={e=>setEnvironment(e.target.value as Environment)}>{(["auto","morning","day","sunset","night"] as const).map(v=><option key={v} value={v}>{shared[v]}</option>)}</select></label>
        <label className={ui.field}>{shared.quality}<select value={quality} onChange={e=>setQuality(e.target.value as SceneOptions["quality"])}>{(["auto","high","low"] as const).map(v=><option key={v} value={v}>{shared[v]}</option>)}</select></label>
        <div className={ui.micPanel}><div className={ui.micHeader}><b>{shared.mic}</b><button className={mic.status==="ready"?common.greenButton:common.blueButton} disabled={mic.status==="ready"||mic.status==="opening"} onClick={()=>void mic.start()}>{mic.status==="ready"?shared.ready:mic.status==="opening"?shared.opening:shared.open}</button></div>{meter}
          {["denied","unavailable","lost"].includes(mic.status)&&<p className={ui.error} role="alert">{shared[mic.status]}</p>}
          <label className={ui.field}><span>{shared.threshold}<b>{threshold} dBFS</b></span><input type="range" min={-75} max={-12} value={threshold} onChange={e=>setThreshold(Number(e.target.value))}/></label>
          <button className={common.quietButton} disabled={mic.status!=="ready"} onClick={()=>setThreshold(Math.max(-75,Math.min(-12,Math.round(mic.reading.level+7))))}>{shared.calibrate}</button><p className={ui.hint}>{shared.privacy}</p>
        </div>
        <button className={common.goldButton} disabled={!valid||mic.status!=="ready"} onClick={begin}>{t.start}</button><Link href="/dashboard/games/focus-safari/preview" className={ui.previewLink}>{t.inspect}</Link>
      </div>
    </section>:<section className={ui.playLayout}>
      <div className={ui.playToolbar}><div><span>{t.focus}</span><h2>{result?(session.elapsed+1e-8>=minutes*60||session.progress>=100?t.complete:t.early):running?t[focus]:shared.paused}</h2></div>
        <div className={ui.playButtons}>{!result&&(running?<button className={common.blueButton} onClick={pause}>{shared.pause}</button>:<button className={common.greenButton} disabled={mic.status==="opening"} onClick={()=>void resume()}>{shared.resume}</button>)}{!result&&<button className={common.quietButton} onClick={finish}>{shared.finish}</button>}<button className={book?common.blueButton:common.quietButton} aria-expanded={book||result} onClick={()=>setBook(v=>!v)} disabled={result}>{t.book}</button></div>
        <div className={ui.playClock}><span>{t.remaining}</span><b>{clock(Math.max(0,Math.ceil(minutes*60-session.elapsed)))}</b></div>
      </div>
      <div className={ui.arena}><SafariStage seed={seed} options={options} label={t.title}/>
        {!result&&session.event&&<div className={ui.hudEvent} role="status" data-rare={byId[session.event.id].rarity!=="common"}>{byId[session.event.id].rarity==="common"?t.new:t.rareEvent} · {byId[session.event.id][locale]}{byId[session.event.id].rarity!=="common"?` · ${t[byId[session.event.id].rarity]}`:""}</div>}
        {!result&&!running&&<div className={ui.gameOverlay}><div className={ui.dialog}><h2>{mode==="paused"?shared.paused:shared.waiting}</h2>{["denied","unavailable","lost"].includes(mic.status)&&<p role="alert">{shared[mic.status]}</p>}<button className={common.greenButton} disabled={mic.status==="opening"} onClick={()=>void resume()}>{shared.resume}</button></div></div>}
      </div>
      {result?<div className={ui.resultPanel}><h2>{session.elapsed+1e-8>=minutes*60||session.progress>=100?t.complete:t.early}</h2><p>{t.encourage}</p><div className={ui.resultStats}><span>{t.progress}<b>{Math.floor(session.progress)}%</b></span><span>{t.elapsed}<b>{clock(session.elapsed)}</b></span><span>{t.focused}<b>{clock(session.focused)}</b></span><span>{t.best}<b>{clock(session.best)}</b></span></div>{counters}<button className={common.blueButton} onClick={reset}>{shared.change}</button></div>:<div className={ui.playHud}><div className={ui.focusProgress}><div><b>{t.progress}</b><strong>{Math.floor(session.progress)}%</strong></div><progress max={100} value={session.progress}/><p>{running?t[(focus+"Hint") as "deepHint"|"quietHint"|"moderateHint"|"loudHint"]:shared.paused}</p></div>{meter}<div className={ui.focusStats}><span>{t.streak} <b>{clock(session.streak)}</b></span><span>{t.best} <b>{clock(session.best)}</b></span></div>{counters}</div>}
      {(book||result)&&<DiscoveryBook ids={ids} locale={locale}/>}
    </section>}
  </main>
}

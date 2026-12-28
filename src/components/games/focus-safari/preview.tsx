"use client"
import Link from "next/link"
import {useMemo,useState} from "react"
import {useLanguage} from "@/lib/i18n/language"
import {gamesCopy} from "../copy"
import {islandCopy} from "../focus-island/copy"
import type {Environment} from "../focus-island/environment"
import {useGameFullscreen} from "../use-game-fullscreen"
import common from "../lucky-fishing/fishing.module.css"
import styles from "./safari.module.css"
import {SafariStage,type RenderStats} from "./stage"
import {defaults,type View,type SceneOptions} from "./scene"
import {species,type Action,type Species} from "./rig"
import {animals,byId,commons,rares} from "./species"
import {eligibleRare,nextRandom,type Focus} from "./engine"
import {safariCopy,actionLabels} from "./copy"
const galleryOptions=Object.fromEntries(animals.map(a=>[a.id,{...defaults,view:a.id,action:"idle",quality:"high"}])) as Record<Species,SceneOptions>
export default function FocusSafariPreview(){
  const {locale}=useLanguage(),t=safariCopy[locale],games=gamesCopy[locale],shared=islandCopy[locale]
  const {screen,presenting,screenButton}=useGameFullscreen(games)
  const [seed,setSeed]=useState(735),[view,setView]=useState<View>("safari"),[action,setAction]=useState<Action>("auto")
  const [quality,setQuality]=useState<SceneOptions["quality"]>("high"),[progress,setProgress]=useState(100),[zoom,setZoom]=useState(1)
  const [running,setRunning]=useState(true),[debug,setDebug]=useState(false),[rate,setRate]=useState(1)
  const [environment,setEnvironment]=useState<Environment>("day"),[focus,setFocus]=useState<Focus>("quiet"),[streak,setStreak]=useState(120)
  const [forced,setForced]=useState<Species[]>([]),[selected,setSelected]=useState<Species>("whiteLion"),[arrival,setArrival]=useState(false)
  const [roll,setRoll]=useState({rng:112735,value:null as number|null,id:null as Species|null,eligible:false,hit:false})
  const [gallery,setGallery]=useState(false)
  const [stats,setStats]=useState<RenderStats>({fps:0,animals:0})
  const ids=useMemo(()=>[...new Set([...commons.filter(a=>progress>=a.progress).map(a=>a.id),...forced])],[progress,forced])
  const options=useMemo<SceneOptions>(()=>({...defaults,view,action,quality,progress,zoom,debug,environment,focus,discovered:ids,arrivals:arrival,event:forced.at(-1)??null}),[view,action,quality,progress,zoom,debug,environment,focus,ids,arrival,forced])
  const optionsActions:readonly Action[]=view==="safari"?["auto","idle","walk","run","eat","drink","look","alert","rest"]:["auto",...new Set([...byId[view].actions,"blink" as const])]
  const name=(v:View)=>v==="safari"?t.safari:byId[v][locale]
  const canRoll=focus==="deep"&&eligibleRare(selected,progress,streak)
  const testRoll=()=>setRoll(s=>{const draw=canRoll?nextRandom(s.rng):{seed:s.rng,value:0};return {rng:draw.seed,id:selected,value:canRoll?draw.value:null,eligible:canRoll,hit:canRoll&&draw.value<byId[selected].chance}})
  return <main ref={screen} className={`${common.game} ${styles.game}`} data-presenting={presenting||undefined}>
    <header className={`${common.header} ${styles.header}`}><Link href="/dashboard/games/focus-safari" className={common.back}>{games.back}</Link><h1 className={common.plaque}>{t.title}</h1><div className={common.headerActions}>{screenButton}</div></header>
    <section className={styles.workspace}>
      <div className={styles.panel}>
        <div className={styles.top}><div><h2>{t.preview}</h2><p>{locale==="vi"?"Mô phỏng riêng, không sử dụng microphone.":"Independent simulation, no microphone."}</p></div><div className={styles.stats}><span>{running&&stats.fps?stats.fps+" FPS":shared.paused}</span><span>{stats.animals} {t.animals}</span></div></div>
        <div className={styles.canvas}><SafariStage options={options} seed={seed} animate={running} speed={rate} label={name(view)} onStats={setStats}/></div>
        <div className={styles.buttonRow}><button className={common.blueButton} onClick={()=>setGallery(v=>!v)} aria-expanded={gallery}>{locale==="vi"?"Bộ sưu tập kiểm định động vật":"Animal Preview Gallery"} · {animals.length}</button>{view!=="safari"&&["idle","walk"].map(v=><button key={v} className={common.quietButton} onClick={()=>setAction(v as Action)}>{actionLabels[locale][v as Action]}</button>)}</div>
        {gallery&&<div className={styles.gallery}>{animals.map(a=><button type="button" className={styles.animalCard} data-rarity={a.rarity} key={a.id} onClick={()=>{setView(a.id);setAction("idle");setZoom(1)}} aria-pressed={view===a.id}><div className={styles.portrait}><SafariStage label={a[locale]} seed={seed} animate={false} options={galleryOptions[a.id]}/></div><div className={styles.animalMeta}><b>{a[locale]}</b><span>{t[a.rarity]}</span></div></button>)}</div>}
        {view==="safari"&&<div className={styles.progress}><span>{t.simulate}</span><progress value={progress} max={100}/><b>{progress}%</b></div>}
        <div className={styles.testPanel}>
          <h2>{t.check}</h2>
          <div className={styles.rareGrid}>{rares.map(a=><div key={a.id} className={styles.rareInfo}><b>{a[locale]}</b><small>{a.progress}% · {a.streak} {t.seconds} · {a.chance*100}%</small><span>{focus==="deep"&&eligibleRare(a.id,progress,streak)?t.eligible:t.notEligible}</span></div>)}</div>
          <label className={styles.field}>{t.force}<select value={selected} onChange={e=>setSelected(e.target.value as Species)}>{animals.map(a=><option key={a.id} value={a.id}>{a[locale]} · {t[a.rarity]}</option>)}</select></label>
          <div className={styles.buttonRow}><button className={common.blueButton} onClick={()=>{setView("safari");setForced(s=>s.includes(selected)?s:[...s,selected])}}>{t.force}</button><button className={common.quietButton} onClick={()=>setForced([])}>{t.clear}</button><button className={common.greenButton} disabled={byId[selected].rarity==="common"} onClick={testRoll}>{t.testRoll}</button></div>
          {roll.id&&<p role="status" className={styles.hint}>{byId[roll.id][locale]} · {roll.eligible?roll.hit?t.hit:t.miss:t.notEligible}{roll.value!==null?` (${(roll.value*100).toFixed(2)}% / ${byId[roll.id].chance*100}%)`:""}</p>}
        </div>
      </div>
      <aside className={styles.panel}>
        <label className={styles.field}>{t.view}<select value={view} onChange={e=>{setView(e.target.value as View);setAction("auto");setZoom(1)}}>{(["safari",...species] as const).map(v=><option value={v} key={v}>{name(v)}</option>)}</select></label>
        <label className={styles.field}>{t.action}<select value={action} onChange={e=>setAction(e.target.value as Action)}>{optionsActions.map(v=><option value={v} key={v}>{actionLabels[locale][v]}</option>)}</select></label>
        {view==="safari"?<label className={styles.field}><span>{t.simulate}<b>{progress}%</b></span><input type="range" min={0} max={100} value={progress} onChange={e=>setProgress(Number(e.target.value))}/></label>:<label className={styles.field}><span>{t.zoom}<b>{zoom.toFixed(2)}×</b></span><input type="range" min={.65} max={1.25} step={.05} value={zoom} onChange={e=>setZoom(Number(e.target.value))}/></label>}
        <label className={styles.field}><span>{t.speed}<b>{rate.toFixed(2)}×</b></span><input type="range" min={.25} max={2} step={.25} value={rate} onChange={e=>setRate(Number(e.target.value))}/></label>
        <label className={styles.field}>{t.focus}<select value={focus} onChange={e=>setFocus(e.target.value as Focus)}>{(["deep","quiet","moderate","loud"] as const).map(v=><option key={v} value={v}>{t[v]}</option>)}</select></label>
        <label className={styles.field}><span>{t.streak}<b>{streak} {t.seconds}</b></span><input type="range" min={0} max={180} value={streak} onChange={e=>setStreak(Number(e.target.value))}/></label>
        <label className={styles.field}>{shared.environment}<select value={environment} onChange={e=>setEnvironment(e.target.value as Environment)}>{(["auto","morning","day","sunset","night"] as const).map(v=><option key={v} value={v}>{shared[v]}</option>)}</select></label>
        <label className={styles.check}><input type="checkbox" checked={debug} onChange={e=>setDebug(e.target.checked)}/>{t.joints}</label>
        <label className={styles.check}><input type="checkbox" checked={arrival} onChange={e=>setArrival(e.target.checked)}/>{locale==="vi"?"Thử animation xuất hiện":"Animate new arrivals"}</label>
        <label className={styles.field}>{shared.quality}<select value={quality} onChange={e=>setQuality(e.target.value as SceneOptions["quality"])}>{(["auto","high","low"] as const).map(v=><option value={v} key={v}>{shared[v]}</option>)}</select></label>
        <button type="button" className={common.quietButton} onClick={()=>setSeed(n=>n+7919)}>{t.seed}</button>
        <button type="button" className={running?common.blueButton:common.greenButton} onClick={()=>setRunning(v=>!v)}>{running?shared.pause:shared.resume}</button>
      </aside>
    </section>
  </main>
}

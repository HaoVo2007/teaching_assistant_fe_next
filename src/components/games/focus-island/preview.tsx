"use client"

import Link from "next/link"
import { useMemo,useState } from "react"
import { useLanguage } from "@/lib/i18n/language"
import { gamesCopy } from "../copy"
import { useGameFullscreen } from "../use-game-fullscreen"
import common from "../lucky-fishing/fishing.module.css"
import styles from "./island.module.css"
import { IslandStage,type RenderStats } from "./stage"
import type { RabbitAction } from "./rabbit"
import { defaults,views,type SceneOptions,type View } from "./scene"
import {islandCopy} from "./copy"
import type {Environment} from "./environment"
import type {Noise,Behavior} from "./animals"

const copy={
 vi:{title:"Hòn đảo tập trung",note:"Phòng kiểm định đồ họa",hint:"Điều chỉnh để kiểm tra cảnh và chuyển động. Chưa sử dụng microphone.",progress:"Mô phỏng sinh trưởng",wind:"Sức gió",seed:"Seed hòn đảo",view:"Góc kiểm định",island:"Toàn cảnh",tree:"Cây táo",flowers:"Cụm hoa",rabbit:"Thỏ",animation:"Chuyển động",play:"Chạy animation",pause:"Dừng animation",newSeed:"Đổi seed",quality:"Chất lượng",high:"Cao",low:"Thấp",action:"Hành vi thỏ",auto:"Tự động",rest:"Nghỉ",hop:"Nhảy",eat:"Ăn cỏ",look:"Nhìn quanh",objects:"Đối tượng",preview:"Xem toàn cảnh",still:"Tĩnh",orange:"Cây cam",cherry:"Anh đào",pine:"Cây thông",palm:"Cây dừa",sunflower:"Hướng dương",lotus:"Hoa sen",squirrel:"Sóc",bird:"Chim",butterfly:"Bướm",bee:"Ong",dragonfly:"Chuồn chuồn",fish:"Cá",dolphin:"Cá heo",celebrate:"Thử hiệu ứng hoàn thành"},
 en:{title:"Focus Island",note:"Artwork inspection",hint:"Adjust the scene and motion for review. Microphone is not enabled yet.",progress:"Growth simulation",wind:"Wind strength",seed:"Island seed",view:"Inspection view",island:"Full island",tree:"Apple tree",flowers:"Flowers",rabbit:"Rabbit",animation:"Motion",play:"Play animation",pause:"Pause animation",newSeed:"New seed",quality:"Quality",high:"High",low:"Low",action:"Rabbit behavior",auto:"Automatic",rest:"Rest",hop:"Hop",eat:"Graze",look:"Look around",objects:"Objects",preview:"Full island",still:"Still",orange:"Orange tree",cherry:"Cherry blossom",pine:"Pine",palm:"Coconut palm",sunflower:"Sunflower",lotus:"Lotus",squirrel:"Squirrel",bird:"Bird",butterfly:"Butterfly",bee:"Bee",dragonfly:"Dragonfly",fish:"Fish",dolphin:"Dolphin",celebrate:"Test completion effect"}
} as const
export default function FocusIslandPreview(){
  const {locale}=useLanguage(),t=copy[locale],games=gamesCopy[locale],labels=islandCopy[locale]
  const {screen,presenting,screenButton}=useGameFullscreen(games)
  const [seed,setSeed]=useState(417),[progress,setProgress]=useState(100),[wind,setWind]=useState(1)
  const [view,setView]=useState<View>("island"),[animate,setAnimate]=useState(true),[action,setAction]=useState<RabbitAction>("auto"),[quality,setQuality]=useState<SceneOptions["quality"]>("high")
  const [environment,setEnvironment]=useState<Environment>("day"),[noise,setNoise]=useState<Noise>("quiet"),[celebrate,setCelebrate]=useState(false)
  const [behavior,setBehavior]=useState<Behavior|"auto">("auto")
  const [stats,setStats]=useState<RenderStats>({fps:0,objects:0})
  const behaviors:readonly (Behavior|"auto")[]=view==="squirrel"?["auto","rest","wander","eat","climb","sleep"]:view==="bird"?["auto","fly","land","perch","sleep","flee"]:view==="fish"?["auto","swim"]:["auto","fly","perch","flee"]
  const behaviorLabels:Record<Behavior|"auto",string>=locale==="vi"?{auto:"Tự động",rest:"Nghỉ",wander:"Đi lại",eat:"Ăn",climb:"Leo cây",fly:"Bay",perch:"Đậu",land:"Hạ cánh",swim:"Bơi",flee:"Cảnh giác",sleep:"Ngủ"}:{auto:"Automatic",rest:"Rest",wander:"Wander",eat:"Eat",climb:"Climb",fly:"Fly",perch:"Perch",land:"Land",swim:"Swim",flee:"Alert",sleep:"Sleep"}
  const options=useMemo<SceneOptions>(()=>({...defaults,progress,wind,view,action,quality,environment,noise,celebrate,behavior}),[progress,wind,view,action,quality,environment,noise,celebrate,behavior])
  return <main ref={screen} className={`${common.game} ${styles.game}`} data-presenting={presenting||undefined}>
    <header className={`${common.header} ${styles.header}`}>
      <Link href="/dashboard/games/focus-island" className={`${common.back} ${styles.back}`} aria-label={games.back}>{games.back}</Link>
      <h1 className={common.plaque}>{t.title}</h1>
      <div className={`${common.headerActions} ${styles.headerActions}`}>{screenButton}</div>
    </header>
    <div className={styles.workspace}>
      <div className={styles.stagePanel}>
        <div className={styles.stageTop}><div><h2>{t.note}</h2><p>{t.hint}</p></div><div className={styles.stats}><span>{animate&&stats.fps?stats.fps+" FPS":t.still}</span><span>{stats.objects} {t.objects}</span></div></div>
        <div className={styles.stage}><IslandStage seed={seed} options={options} animate={animate} label={`${t.title} · ${t[view]}`} onStats={setStats}/></div>
        <div className={styles.stageBottom}><span>{t.progress}</span><progress max={100} value={progress}/><b>{progress}%</b></div>
      </div>
      <aside className={styles.controlPanel} aria-label={t.note}>
        <label className={styles.field}>{t.view}<select value={view} onChange={e=>{setView(e.target.value as View);setBehavior("auto")}}>{views.map(v=><option key={v} value={v}>{t[v]}</option>)}</select></label>
        <label className={styles.field}><span>{t.progress} <b>{progress}%</b></span><input type="range" min={0} max={100} value={progress} onChange={e=>setProgress(Number(e.target.value))}/></label>
        <div className={styles.preset}>{[0,10,25,45,65,85,100].map(n=><button key={n} type="button" className={progress===n?common.blueButton:common.quietButton} onClick={()=>setProgress(n)} aria-pressed={progress===n}>{n}%</button>)}</div>
        <label className={styles.field}><span>{t.wind} <b>{Math.round(wind*100)}%</b></span><input type="range" min={0} max={2} step={.05} value={wind} onChange={e=>setWind(Number(e.target.value))}/></label>
        {(view==="island"||view==="rabbit")&&<label className={styles.field}>{t.action}<select value={action} onChange={e=>setAction(e.target.value as RabbitAction)}>{(["auto","rest","hop","eat","look"] as const).map(a=><option key={a} value={a}>{t[a]}</option>)}</select></label>}
        {(["squirrel","bird","butterfly","bee","dragonfly","fish"] as View[]).includes(view)&&<label className={styles.field}>{locale==="vi"?"Hành vi sinh vật":"Animal behavior"}<select value={behavior} onChange={e=>setBehavior(e.target.value as Behavior|"auto")}>{behaviors.map(v=><option key={v} value={v}>{behaviorLabels[v]}</option>)}</select></label>}
        <label className={styles.field}>{t.quality}<select value={quality} onChange={e=>setQuality(e.target.value as SceneOptions["quality"])}>{(["auto","high","medium","low"] as const).map(v=><option key={v} value={v}>{labels[v]}</option>)}</select></label>
        <label className={styles.field}>{labels.environment}<select value={environment} onChange={e=>setEnvironment(e.target.value as Environment)}>{(["auto","morning","day","sunset","night"] as const).map(v=><option key={v} value={v}>{labels[v]}</option>)}</select></label>
        <label className={styles.field}>{labels.noise}<select value={noise} onChange={e=>setNoise(e.target.value as Noise)}>{(["quiet","noisy","loud"] as const).map(v=><option key={v} value={v}>{labels[v]}</option>)}</select></label>
        <label className={styles.field}><span>{t.celebrate}<input type="checkbox" checked={celebrate} onChange={e=>setCelebrate(e.target.checked)}/></span></label>
        <label className={styles.field}>{t.seed}<input type="number" min={0} max={999999} value={seed} onChange={e=>setSeed(Math.max(0,Math.min(999999,Math.round(Number(e.target.value)||0))))}/></label>
        <button type="button" className={common.quietButton} onClick={()=>setSeed(n=>(n+7919)%1000000)}>{t.newSeed}</button>
        <button type="button" className={animate?common.blueButton:common.greenButton} onClick={()=>setAnimate(v=>!v)}>{animate?t.pause:t.play}</button>
      </aside>
    </div>
  </main>
}

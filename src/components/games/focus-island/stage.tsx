"use client"

import { useEffect,useEffectEvent,useRef } from "react"
import { W,H } from "./art"
import { defaults,makeScene,renderIsland,type SceneOptions } from "./scene"

export type RenderStats={fps:number;objects:number}
type Props={seed?:number;options?:SceneOptions;animate?:boolean;label:string;className?:string;onStats?:(stats:RenderStats)=>void}
export function IslandStage({seed=417,options=defaults,animate=true,label,className,onStats}:Props){
  const ref=useRef<HTMLCanvasElement>(null)
  const clock=useRef(0)
  const scene=useRef<ReturnType<typeof makeScene>|null>(null)
  const paint=useEffectEvent((p:CanvasRenderingContext2D,island:ReturnType<typeof makeScene>,t:number,adaptive: "high"|"medium"|"low")=>renderIsland(p,island,t,{...options,quality:options.quality==="auto"?adaptive:options.quality}))
  const stats=useEffectEvent((value:RenderStats)=>onStats?.(value))
  useEffect(()=>{
    const canvas=ref.current,ctx=canvas?.getContext("2d")
    if(!canvas||!ctx)return
    if(scene.current?.seed!==seed)clock.current=0
    const island=scene.current?.seed===seed?scene.current:makeScene(seed)
    scene.current=island
    let frame=0,previous=0,frames=0,began=0,last=0
    let adaptive:"high"|"medium"|"low"="high",slowFrames=0,fastFrames=0
    const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const resize=()=>{
      const {width,height}=canvas.getBoundingClientRect()
      if(!width||!height)return
      const resolution=Math.min(2.5,(window.devicePixelRatio||1)*Math.min(width/W,height/H))
      const pw=Math.max(1,Math.round(W*resolution)),ph=Math.max(1,Math.round(H*resolution))
      if(canvas.width!==pw||canvas.height!==ph){canvas.width=pw;canvas.height=ph}
      ctx.setTransform(pw/W,0,0,ph/H,0,0)
      const objects=paint(ctx,island,clock.current,adaptive)
      if(!animate||reduced)stats({fps:0,objects})
    }
    const observer=new ResizeObserver(resize);observer.observe(canvas)
    window.addEventListener("resize",resize);resize()
    function loop(now:number){
      if(document.hidden){previous=0;frame=requestAnimationFrame(loop);return}
      if(!previous){previous=now;began=now;frames=0}
      if(now-last>=1000/60-2){
        clock.current+=Math.min(.05,(now-previous)/1000);previous=now;last=now
        const objects=paint(ctx!,island,clock.current,adaptive);frames++
        if(now-began>1000){
          const fps=Math.round(frames*1000/(now-began))
          stats({fps,objects})
          if(fps<42){slowFrames++;fastFrames=0}else if(fps>55){fastFrames++;slowFrames=0}else{slowFrames=0;fastFrames=0}
          if(slowFrames>=3){adaptive=adaptive==="high"?"medium":"low";slowFrames=0}
          if(fastFrames>=7){adaptive=adaptive==="low"?"medium":"high";fastFrames=0}
          began=now;frames=0
        }
      }
      frame=requestAnimationFrame(loop)
    }
    if(animate&&!reduced)frame=requestAnimationFrame(loop)
    return()=>{cancelAnimationFrame(frame);observer.disconnect();window.removeEventListener("resize",resize)}
  },[seed,animate])
  useEffect(()=>{
    if(animate&&!window.matchMedia("(prefers-reduced-motion: reduce)").matches)return
    const ctx=ref.current?.getContext("2d"),island=scene.current
    if(ctx&&island)stats({fps:0,objects:paint(ctx,island,clock.current,"high")})
  },[options,animate])
  return <canvas ref={ref} width={W} height={H} className={className} role="img" aria-label={label}/>
}

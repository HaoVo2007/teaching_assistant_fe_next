"use client"
import {useEffect,useEffectEvent,useRef} from "react"
import {W,H} from "./rig"
import {defaults,makeScene,renderSafari,type SceneOptions} from "./scene"

export type RenderStats={fps:number;animals:number}
type Props={seed?:number;options?:SceneOptions;animate?:boolean;speed?:number;label:string;className?:string;onStats?:(stats:RenderStats)=>void}
export function SafariStage({seed=735,options=defaults,animate=true,speed=1,label,className,onStats}:Props){
  const ref=useRef<HTMLCanvasElement>(null),clock=useRef(0),world=useRef<ReturnType<typeof makeScene>|null>(null)
  const render=useEffectEvent((p:CanvasRenderingContext2D,s:ReturnType<typeof makeScene>,t:number,adaptive:"high"|"low"="high",reduced=false)=>renderSafari(p,s,t,{...options,quality:options.quality==="auto"?adaptive:options.quality,arrivals:reduced?false:options.arrivals}))
  const update=useEffectEvent((stats:RenderStats)=>onStats?.(stats))
  const rate=useEffectEvent(()=>speed)
  useEffect(()=>{
    const canvas=ref.current,p=canvas?.getContext("2d");if(!canvas||!p)return
    if(world.current?.seed!==seed){world.current=makeScene(seed);clock.current=0}
    const scene=world.current
    let frame=0,previous=0,windowStart=0,frames=0,adaptive:"high"|"low"="high",slow=0,fast=0
    const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const resize=()=>{
      const bounds=canvas.getBoundingClientRect();if(!bounds.width||!bounds.height)return
      const scale=Math.min(2.5,(window.devicePixelRatio||1)*Math.min(bounds.width/W,bounds.height/H))
      const w=Math.max(1,Math.round(W*scale)),h=Math.max(1,Math.round(H*scale))
      if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
      p.setTransform(w/W,0,0,h/H,0,0)
      const animals=render(p,scene,clock.current,adaptive,reduced);if(!animate||reduced)update({fps:0,animals})
    }
    const observer=new ResizeObserver(resize);observer.observe(canvas);resize()
    const loop=(now:number)=>{
      if(document.hidden){previous=0;windowStart=0;frames=0;frame=requestAnimationFrame(loop);return}
      if(previous===0){previous=now;windowStart=now}
      if(now-previous>=1000/60-2){
        clock.current+=Math.min(.05,(now-previous)/1000)*rate();previous=now;frames++
        const animals=render(p,scene,clock.current,adaptive)
        if(now-windowStart>=1000){const fps=Math.round(frames*1000/(now-windowStart));update({fps,animals});if(fps<40){slow++;fast=0}else if(fps>55){fast++;slow=0}else{slow=0;fast=0}if(slow>=3)adaptive="low";if(fast>=7)adaptive="high";frames=0;windowStart=now}
      }
      frame=requestAnimationFrame(loop)
    }
    if(animate&&!reduced)frame=requestAnimationFrame(loop)
    return()=>{cancelAnimationFrame(frame);observer.disconnect()}
  },[seed,animate])
  useEffect(()=>{
    if(animate&&!window.matchMedia("(prefers-reduced-motion: reduce)").matches)return
    const p=ref.current?.getContext("2d"),scene=world.current
    if(p&&scene)update({fps:0,animals:render(p,scene,clock.current,"high",!animate||window.matchMedia("(prefers-reduced-motion: reduce)").matches)})
  },[options,animate])
  return <canvas ref={ref} width={W} height={H} className={className} role="img" aria-label={label}/>
}

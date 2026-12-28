import {encounterEffects,heavyFootfalls} from "./encounterEffects"
import {buffalo} from "./buffalo"
import {camel} from "./camel"
import {whiteTiger} from "./whiteTiger"
import {snowLeopard} from "./snowLeopard"
import {wolf} from "./wolf"
import {bear} from "./bear"
import {flamingo} from "./flamingo"
import {phoenix} from "./phoenix"
import {W,H,type Pen,type Species,type Action,pose,local,shadow,radial,linear,oval,clamp,speed,stride,groundRing,waterDrops} from "./rig"
import {elephant,whiteElephant} from "./elephant"
import {zebra,goldenZebra} from "./zebra"
import {giraffe} from "./giraffe"
import {antelope} from "./antelope"
import {ostrich} from "./ostrich"
import {hippo} from "./hippo"
import {rhino} from "./rhino"
import {lion,whiteLion} from "./lion"
import {panther} from "./panther"
import {makeLandscape,landscape,foreground,type Quality} from "./landscape"
import {timeOfDay,type Environment} from "../focus-island/environment"
import {byId,commons} from "./species"
import {makeWorld,syncWorld,updateWorld,inWater,type Animal} from "./world"
import type {Focus} from "./engine"
export type View="safari"|Species
export type SceneOptions={view:View;action:Action;progress:number;zoom:number;debug:boolean;quality:Quality|"auto";environment:Environment;focus:Focus;discovered?:readonly Species[];arrivals?:boolean;event?:Species|null}
export const defaults:SceneOptions={view:"safari",action:"auto",progress:100,zoom:1,debug:false,quality:"high",environment:"day",focus:"quiet"}
export const renderers:Record<Species,(p:Pen,a:ReturnType<typeof pose>)=>void>={elephant,zebra,giraffe,antelope,ostrich,hippo,rhino,lion,whiteLion,panther,goldenZebra,whiteElephant,buffalo,camel,whiteTiger,snowLeopard,wolf,bear,flamingo,phoenix}
export const makeScene=(seed:number)=>({...makeLandscape(seed),world:makeWorld(seed),encounter:{id:null as Species|null,waiting:new Map<Species,number|null>()}})
export type Scene=ReturnType<typeof makeScene>
const proportions:Record<Species,{width:number;preview:number}>={
  elephant:{width:112,preview:2.05},whiteElephant:{width:112,preview:2.05},zebra:{width:68,preview:2.15},goldenZebra:{width:68,preview:2.15},
  giraffe:{width:58,preview:1.42},antelope:{width:57,preview:1.85},ostrich:{width:55,preview:1.75},hippo:{width:106,preview:2.05},rhino:{width:112,preview:2},
  lion:{width:79,preview:2.3},whiteLion:{width:79,preview:2.3},panther:{width:98,preview:1.95},buffalo:{width:91,preview:1.95},camel:{width:77,preview:1.35},whiteTiger:{width:107,preview:1.92},snowLeopard:{width:98,preview:1.9},wolf:{width:80,preview:2.15},bear:{width:106,preview:2},flamingo:{width:50,preview:1.55},phoenix:{width:100,preview:1.42}
}
export function drawAnimal(p:Pen,kind:Species,x:number,y:number,s:number,direction:number,t:number,action:Action,debug=false,motion=1,offset=0,gaitTime?:number,shadowLength=1,detail=true){
  const a=pose(kind,t,kind==="phoenix"?"fly":action,debug,offset,motion);a.detail=detail
  if(gaitTime!==undefined)a.gait=gaitTime*speed[kind]/stride[kind]*.64
  if(action==="alert"){a.look=Math.sin(t*3)*.8;a.blink=1}
  const climbing=action==="climb"&&kind==="panther",flying=kind==="phoenix",rise=flying?(s<1?198:60)*s+Math.sin((t+offset)*3.3)*7*s:climbing?Math.sin(t*.7)**2*42*s:0
  if(action!=="swim")shadow(p,x-5*s*shadowLength,y+3*s,proportions[kind].width*s*shadowLength,10*s,flying?.10:climbing?.14:.26)
  local(p,x,y-rise,()=>{p.scale(direction,1);renderers[kind](p,a)},s,s,climbing?-.36*direction:0)
}
function actionFor(a:Animal,opts:SceneOptions):Action{
  if(opts.action!=="auto"&&byId[a.kind].actions.includes(opts.action))return opts.action
  return a.action
}
function particles(p:Pen,a:Animal,t:number,action:Action,quality:Quality){
  if((action==="run"||action==="trot")&&quality==="high")for(let i=0;i<5;i++){const u=(t*1.7+i*.2)%1;p.save();p.globalAlpha=.28*(1-u);oval(p,a.x-a.direction*(13+u*27)*a.scale,a.y-u*12,3+u*4,2+u*2,"#dac28d");p.restore()}
  if(action==="swim"&&inWater(a.x,a.y))groundRing(p,a.x,a.y-23*a.scale,t)
  if(action==="bathe"&&(a.kind==="elephant"||a.kind==="whiteElephant"))waterDrops(p,a.x+25*a.direction,a.y-95*a.scale,t)
  if(action==="bathe"&&a.kind==="rhino"&&quality==="high")for(let i=0;i<5;i++){const u=(t*.65+i*.2)%1;p.save();p.globalAlpha=.30*(1-u);oval(p,a.x+(i-2)*8,a.y-5-u*25,2+u*4,2+u*3,"#b59b77");p.restore()}
}
export function renderSafari(p:Pen,scene:Scene,t:number,opts:SceneOptions){
  p.clearRect(0,0,W,H)
  if(opts.view!=="safari"){
    p.fillStyle=linear(p,0,0,0,H,"#e9e2c6","#e6d9af","#c2c58b");p.fillRect(0,0,W,H)
    oval(p,480,407,340,77,radial(p,480,405,340,"#d7cc9b","#d4c79a55","#d4c79a00"))
    if(opts.action==="swim"||opts.view==="hippo"&&opts.action==="auto"){p.fillStyle=linear(p,0,350,0,500,"#b2dcd1","#73b5b3","#49939b");p.fillRect(0,350,W,150)}
    const scale=proportions[opts.view].preview*opts.zoom
    drawAnimal(p,opts.view,440,440,scale,1,t,opts.action,opts.debug,1,0,undefined,1,opts.quality!=="low")
    return 1
  }
  if(scene.encounter.id!==(opts.event??null)){
    scene.encounter.id=opts.event??null
    if(opts.event&&byId[opts.event].rarity!=="common")scene.encounter.waiting.set(opts.event,null)
  }
  const quality=opts.quality==="low"?"low":"high",part=timeOfDay(opts.environment,t)
  landscape(p,scene,t,quality,part)
  const ids=opts.discovered??commons.filter(a=>opts.progress>=a.progress).map(a=>a.id)
  // Preview changes immediately; actual session discoveries arrive from the scene edges.
  const instantly=!opts.arrivals
  syncWorld(scene.world,ids,t,instantly)
  for(const id of scene.encounter.waiting.keys())if(!ids.includes(id))scene.encounter.waiting.delete(id)
  updateWorld(scene.world,t,opts.focus,part==="night",opts.action)
  const animals=scene.world.animals.filter(a=>t>=a.born).sort((a,b)=>a.y-b.y)
  for(const a of animals){
    const action=actionFor(a,opts),moving=a.state!=="settled",m=clamp(Math.hypot(a.vx,a.vy)/(speed[a.kind]*a.scale),0,1)
    const motion=opts.action!=="auto"?1:moving?m:clamp((t-a.since)/.75,0,1)
    const dir=a.direction,scale=a.scale
    if(scene.encounter.waiting.has(a.kind)&&a.x>25&&a.x<W-25){
      const start=scene.encounter.waiting.get(a.kind)??t
      scene.encounter.waiting.set(a.kind,start)
      if(t-start>=7)scene.encounter.waiting.delete(a.kind)
      else encounterEffects(p,a.kind,a.x,a.y,scale,t,t-start,quality==="high")
    }
    if(a.kind==="bear"&&moving)heavyFootfalls(p,a.x,a.y,scale,t)
    particles(p,a,t,action,quality)
    drawAnimal(p,a.kind,a.x,a.y,scale,dir,t,action,opts.debug,motion,a.offset,moving?a.gaitTime:undefined,part==="sunset"?1.45:part==="night"?.8:1,quality==="high")
  }
  foreground(p,scene,t,quality,part)
  return animals.length
}

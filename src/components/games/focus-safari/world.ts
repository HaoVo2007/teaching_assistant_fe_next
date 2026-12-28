import {type Species,type Action,random,speed,clamp,smooth} from "./rig"
import {byId} from "./species"
import type {Focus} from "./engine"
import {trees} from "./landscape"
import {LAKE,BANK,inLake,inBank,rocks} from "./habitat"
export type Point={x:number;y:number}
type Zone={x:number;y:number;rx:number;ry:number;scale:number}
export const WORLD_ANIMAL_SCALE=.64
// Four depth bands, with separate roaming ranges and an open corridor to the lake.
const zones:Record<Species,Zone>={
  camel:{x:145,y:191,rx:54,ry:15,scale:.59},
  giraffe:{x:365,y:210,rx:58,ry:14,scale:.60},
  panther:{x:535,y:203,rx:55,ry:16,scale:.52},
  phoenix:{x:826,y:215,rx:73,ry:15,scale:.54},
  lion:{x:105,y:281,rx:53,ry:20,scale:.63},
  whiteLion:{x:286,y:286,rx:50,ry:18,scale:.65},
  snowLeopard:{x:454,y:294,rx:44,ry:16,scale:.52},
  flamingo:{x:575,y:317,rx:28,ry:14,scale:.43},
  hippo:{x:775,y:349,rx:80,ry:18,scale:.75},
  antelope:{x:86,y:375,rx:44,ry:20,scale:.55},
  zebra:{x:245,y:385,rx:53,ry:21,scale:.68},
  bear:{x:400,y:389,rx:45,ry:18,scale:.64},
  elephant:{x:550,y:414,rx:49,ry:18,scale:.84},
  rhino:{x:855,y:421,rx:56,ry:16,scale:.71},
  wolf:{x:103,y:488,rx:46,ry:17,scale:.50},
  ostrich:{x:240,y:491,rx:48,ry:17,scale:.59},
  buffalo:{x:385,y:490,rx:47,ry:17,scale:.71},
  goldenZebra:{x:530,y:493,rx:43,ry:16,scale:.65},
  whiteElephant:{x:684,y:493,rx:43,ry:16,scale:.75},
  whiteTiger:{x:852,y:499,rx:44,ry:15,scale:.63},
}
const groundRocks=rocks.map(r=>({...r,r:22*r.s}))
export const inWater=inLake
const waterBand=inBank
export const perspectiveScale=(y:number)=>.75+.25*clamp((y-185)/325,0,1)
export type Animal={id:string;kind:Species;x:number;y:number;tx:number;ty:number;vx:number;vy:number;scale:number;baseScale:number;direction:number;offset:number;born:number;state:"arriving"|"moving"|"settled";action:Action;until:number;since:number;serial:number;gaitTime:number;visit:"home"|"drink"}
export type World={seed:number;animals:Animal[];last:number}
export const makeWorld=(seed:number):World=>({seed,animals:[],last:-1})
function target(kind:Species,serial:number,seed:number):Point{
  const z=zones[kind],r=random(seed+serial*1169+kind.charCodeAt(0)*419)
  return {x:clamp(z.x+(r()-.5)*z.rx*.65,65,895),y:z.y+(r()-.5)*z.ry}
}
function chooseBehavior(a:Animal,focus:Focus,night:boolean):Action{
  if(a.kind==="phoenix")return "fly"
  if(focus==="loud"||focus==="moderate")return "alert"
  if(a.kind==="hippo")return "swim"
  if(a.kind==="wolf"&&a.serial%3===1)return "howl"
  if(a.visit==="drink")return "drink"
  if(a.kind==="panther"&&a.serial%4===1)return "climb"
  if(night&&["lion","whiteLion","panther","rhino"].includes(a.kind))return "sleep"
  const choices=byId[a.kind].actions.filter(x=>!["walk","run","trot","hop","climb","alert","drink"].includes(x))
  return choices[a.serial%choices.length]??"idle"
}
const size=(a:Animal)=>a.scale*(["elephant","whiteElephant","hippo","rhino","bear","whiteTiger","buffalo"].includes(a.kind)?83:64)
function avoid(a:Animal,others:Animal[],dx:number,dy:number){
  let x=dx,y=dy
  for(const b of others){
    if(a===b)continue
    const ax=a.x-b.x,ay=(a.y-b.y)*2.7,d=Math.hypot(ax,ay),min=size(a)+size(b)
    if(d<min&&d>.1){const strength=(min-d)/min*40;x+=ax/d*strength;y+=ay/d*strength*.65}
  }
  for(const b of [...trees.map(t=>({x:t.x,y:t.y,r:15*t.s})),...groundRocks]){
    const ax=a.x-b.x,ay=(a.y-b.y)*2,d=Math.hypot(ax,ay),min=b.r+size(a)*.48
    if(d<min&&d>.1){x+=ax/d*(min-d)*1.5;y+=ay/d*(min-d)}
  }
  return {x,y}
}
export function syncWorld(world:World,ids:readonly Species[],t:number,instant:boolean){
  const wanted=new Set(ids)
  world.animals=world.animals.filter(a=>wanted.has(a.kind))
  for(const kind of wanted){
    // Every discovered species has exactly one resident, even if an ID is repeated.
    if(world.animals.some(a=>a.kind===kind))continue
    const z=zones[kind],r=random(world.seed+kind.charCodeAt(0)*123+kind.length*1259)
    const q=target(kind,0,world.seed),side=q.x<480?-1:1
    const entry=kind==="hippo"?{x:1000,y:LAKE.y+8}:{x:side<0?-95:1055,y:q.y}
    const baseScale=z.scale*WORLD_ANIMAL_SCALE*(.91+r()*.15)
    world.animals.push({id:kind,kind,x:instant?q.x:entry.x,y:instant?q.y:entry.y,tx:q.x,ty:q.y,vx:0,vy:0,baseScale,scale:baseScale*perspectiveScale(q.y),direction:side<0?1:-1,offset:r()*13,born:t,state:instant?"settled":"arriving",action:kind==="phoenix"?"fly":kind==="hippo"&&instant?"swim":"idle",until:t+5+r()*5,since:t,serial:0,gaitTime:0,visit:"home"})
  }
}
// Liang–Barsky segment/rectangle intersection. A direct line stays unobstructed
// unless it would enter the conservative water-bank rectangle.
function clearRoute(a:Point,b:Point){
  const dx=b.x-a.x,dy=b.y-a.y
  let lo=0,hi=1
  for(const [v,d] of [[-dx,a.x-BANK.left],[dx,BANK.right-a.x],[-dy,a.y-BANK.top],[dy,BANK.bottom-a.y]]){
    if(Math.abs(v)<1e-7){if(d<0)return true;continue}
    const u=d/v
    if(v<0)lo=Math.max(lo,u);else hi=Math.min(hi,u)
    if(lo>hi)return true
  }
  return false
}
function routeAroundBank(a:Point,b:Point):Point{
  if(clearRoute(a,b))return b
  const nodes=[a,b,{x:BANK.left-9,y:BANK.top-9},{x:BANK.right+9,y:BANK.top-9},{x:BANK.left-9,y:BANK.bottom+9},{x:BANK.right+9,y:BANK.bottom+9}]
  const costs=nodes.map((_,i)=>i===0?0:Infinity),first=nodes.map(()=>-1),visited=new Set<number>()
  for(let i=0;i<nodes.length;i++){
    let cur=-1
    for(let j=0;j<nodes.length;j++)if(!visited.has(j)&&(cur<0||costs[j]<costs[cur]))cur=j
    if(cur<0||!Number.isFinite(costs[cur]))break
    if(cur===1)return nodes[first[1]]??b
    visited.add(cur)
    for(let j=1;j<nodes.length;j++){
      if(visited.has(j)||!clearRoute(nodes[cur],nodes[j]))continue
      const cost=costs[cur]+Math.hypot(nodes[cur].x-nodes[j].x,nodes[cur].y-nodes[j].y)
      if(cost<costs[j]){costs[j]=cost;first[j]=cur===0?j:first[cur]}
    }
  }
  return b
}
export function updateWorld(world:World,t:number,focus:Focus,night:boolean,override:Action="auto"){
  const dt=world.last<0?0:clamp(t-world.last,0,.07);world.last=t;if(!dt)return
  for(const a of world.animals){
    if(t<a.born)continue
    const aquatic=a.kind==="hippo",z=zones[a.kind]
    if(a.state==="settled"&&t>=a.until){
      a.serial++;a.since=t
      const drinks=["elephant","whiteElephant","giraffe"].includes(a.kind)
      if(drinks&&a.serial%6===3&&a.visit==="home"&&focus!=="loud"){
        a.visit="drink";a.tx=BANK.left-12;a.ty=a.kind==="giraffe"?310:a.kind==="whiteElephant"?370:343;a.state="moving";a.action=a.kind==="phoenix"?"fly":"walk"
      }else if(a.visit==="drink"||a.serial%3===0&&focus!=="loud"){
        const q=target(a.kind,a.serial,world.seed)
        a.visit="home";a.tx=q.x;a.ty=q.y;a.state="moving";a.action=a.kind==="phoenix"?"fly":"walk"
        if(aquatic){a.tx=clamp(a.tx,LAKE.x-76,LAKE.x+76);a.ty=clamp(a.ty,LAKE.y-13,LAKE.y+21)}
      }else{
        a.action=chooseBehavior(a,focus,night);a.until=t+5+(a.offset%5)
      }
    }
    if(a.state==="settled"){
      if(a.visit==="drink")a.direction=1
      if(a.kind==="phoenix")a.action="fly"
      else if(focus==="loud"||focus==="moderate")a.action=aquatic?"swim":"alert"
      else if(a.action==="alert"){a.action="look";a.until=t+3}
      if(focus==="loud"&&!aquatic&&a.serial%2===0&&t-a.since>2){
        a.visit="home";a.tx=clamp(z.x+(z.x<480?-35:35),65,895);a.ty=z.y;a.state="moving";a.since=t;a.serial++
      }
      a.vx*=.7;a.vy*=.7
      continue
    }
    const destination={x:a.tx,y:a.ty}
    const waypoint=aquatic?destination:routeAroundBank(a,destination)
    const tx=waypoint.x,ty=waypoint.y
    const finalTarget=tx===destination.x&&ty===destination.y
    const dx=tx-a.x,dy=ty-a.y,d=Math.hypot(dx,dy)
    const fast=focus!=="loud"&&a.state==="moving"&&a.visit==="home"&&a.serial%6===0
    const locomotion:Action=(override==="run"||override==="trot"||override==="hop")&&byId[a.kind].actions.includes(override)?override:fast&&["antelope","ostrich"].includes(a.kind)?"run":fast&&["zebra","goldenZebra"].includes(a.kind)?"trot":"walk"
    const v=speed[a.kind]*a.scale*(a.state==="arriving"?1.42:locomotion==="run"?2.3:locomotion==="trot"?1.5:locomotion==="hop"?1.6:1)
    if((d<4||d<16&&Math.hypot(a.vx,a.vy)<1.5&&t-a.since>5)&&finalTarget&&(aquatic||!waterBand(tx,ty))){if(d<4){a.x=tx;a.y=ty}a.vx=0;a.vy=0;a.state="settled";a.since=t;a.until=t+4+a.offset%5;a.action=chooseBehavior(a,focus,night);continue}
    const move=avoid(a,world.animals,dx/Math.max(d,.01)*v,dy/Math.max(d,.01)*v)
    const alpha=smooth(dt*9);a.vx+=(move.x-a.vx)*alpha;a.vy+=(move.y-a.vy)*alpha
    const nx=a.x+a.vx*dt,ny=a.y+a.vy*dt
    if(aquatic||!waterBand(nx,ny)){a.x=nx;a.y=ny}
    else {
      if(!waterBand(nx,a.y))a.x=nx;else a.vx=0
      if(!waterBand(a.x,ny))a.y=ny;else a.vy=0
    }
    a.scale=a.baseScale*perspectiveScale(a.y)
    if(Math.abs(a.vx)>3)a.direction=a.vx>0?1:-1
    a.gaitTime+=Math.hypot(a.vx,a.vy)*dt/(speed[a.kind]*a.scale)
    a.action=aquatic&&inWater(a.x,a.y)?"swim":a.kind==="phoenix"?"fly":locomotion
  }
}

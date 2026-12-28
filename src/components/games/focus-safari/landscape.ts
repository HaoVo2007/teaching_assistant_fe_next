import {W,H,TAU,type Pen,fill,stroke,linear,radial,oval,local,shadow,random,wind} from "./rig"

import {HORIZON,LAKE,inBank,rocks} from "./habitat"
import type {Environment} from "../focus-island/environment"
export type DayPart=Exclude<Environment,"auto">
export type Quality="high"|"low"
export const lake="M599 328 C619 305 650 304 678 306 C720 309 729 291 775 294 C818 295 822 311 860 315 C898 321 914 341 900 360 C880 382 840 379 809 388 C772 397 746 383 715 389 C680 393 650 383 622 374 C596 365 586 347 599 328Z"
export const trees=[{x:29,y:253,s:.35},{x:938,y:245,s:.33},{x:237,y:173,s:.17},{x:606,y:179,s:.16},{x:344,y:140,s:.095},{x:755,y:153,s:.11}]
type Grass={x:number;y:number;size:number;phase:number;hue:number}
const palettes=[["#acb568","#7a9250","#55723b"],["#d9c578","#a7a05b","#7d8545"],["#d0d78b","#9aa75c","#718849"]]
export function makeLandscape(seed:number){
  const rng=random(seed),grass:Grass[]=[],tufts:Grass[]=[]
  for(let i=0;i<282;i++){
    const x=rng()*W,y=HORIZON+4+rng()**.78*(H-HORIZON-4),depth=(y-HORIZON)/(H-HORIZON)
    if(inBank(x,y))continue
    const g={x,y,size:(.075+depth*.81)*(.72+rng()*.48),phase:rng()*TAU,hue:Math.floor(rng()*3)}
    if(y>510&&i%4===0)tufts.push(g);else grass.push(g)
  }
  return {seed,grass,tufts,cache:null as HTMLCanvasElement|OffscreenCanvas|null}
}
export type Landscape=ReturnType<typeof makeLandscape>
function hills(p:Pen,part:DayPart){
  const sky=part==="night"?["#344c76","#627f9a","#bec2b5"]:part==="sunset"?["#b995ad","#efaf82","#ffe4a9"]:part==="morning"?["#a7cbd5","#d7e5ce","#f7e2b8"]:["#8ccbdc","#bbdfd4","#f7eac2"]
  p.fillStyle=linear(p,0,0,0,130,...sky);p.fillRect(0,0,W,H)
  if(part==="night"){for(let i=0;i<29;i++){const x=(i*137.9+53)%960,y=8+(i*41.3)%95;oval(p,x,y,i%5===0?1.6:.8,i%5===0?1.6:.8,"#fff2cbad")}oval(p,770,45,45,45,radial(p,770,45,45,"#edf8e94c","#edf8e900"));oval(p,770,45,18,18,radial(p,770,45,18,"#fff6d9","#d3e4df"));oval(p,777,40,16,16,"#536f91")}else{
  oval(p,770,45,82,82,radial(p,770,45,82,"#fff1b590","#fff5c633","#fff1b500"))
  oval(p,770,45,25,25,radial(p,768,43,26,"#fffbed","#fff3be","#ffebaeaa"))
  }
  local(p,0,0,()=>{
  fill(p,"M0 160 Q82 106 144 118 Q192 82 227 104 Q284 73 319 112 Q386 116 431 151 Q482 145 538 101 Q572 68 612 104 Q670 104 708 136 Q768 114 818 129 Q893 102 960 144 V215 H0Z",linear(p,0,75,0,215,"#92afaa","#a4bdb1","#cad1ac"))
  fill(p,"M0 174 Q110 151 196 162 Q266 132 333 150 Q399 174 470 160 Q522 144 576 161 Q636 125 710 151 Q778 151 839 140 Q920 152 960 170 V225 H0Z",linear(p,0,130,0,220,"#a2b49b","#b3bda0","#cfd09a"))
  stroke(p,"M518 129 Q550 104 572 95 L600 114 Q640 111 658 125","#e0dbb67a",2)
  },1,.66)
}
function grass(p:Pen,g:Grass,t:number,animated:boolean){
  const [light,mid,dark]=palettes[g.hue],sway=animated?wind(t,g.phase,1)*3:0
  local(p,g.x,g.y,()=>{
    fill(p,new Path2D(`M0 1 Q-12 -1 -15 -15 Q-7 -13 -3 -6 Q-6 -18 ${sway-3} -23 Q4 -17 3 -6 Q7 -15 13 -17 Q11 -4 4 1Z`),linear(p,0,-23,1,2,light,mid,dark))
    stroke(p,"M0 0 Q-2 -9 -3 -16","#f4e3a36b",.6)
  },g.size)
}
function ground(p:Pen,land:Landscape,quality:Quality){
  p.fillStyle=linear(p,0,HORIZON,0,H,"#e5d6a6","#cbd68e","#aab96e","#8c9f59");p.fillRect(0,HORIZON,W,H-HORIZON)
  fill(p,"M0 141 C180 120 280 156 420 138 Q620 123 755 154 Q865 126 960 139 V196 Q804 164 646 189 Q424 157 254 191 Q107 164 0 180Z","#b9c48b60")
  fill(p,"M0 221 C152 201 277 235 461 213 Q678 191 960 220 L960 242 Q750 218 511 242 Q277 257 125 235 L0 251Z","#d6d69735")
  fill(p,"M0 465 Q117 442 208 452 Q352 472 462 425 Q562 382 648 371 Q581 405 479 440 Q354 482 207 467 Q95 455 0 478Z",linear(p,0,350,0,490,"#e8d6a05c","#d9bd8664","#c7ad7750"))
  stroke(p,"M0 456 Q138 439 208 453 Q350 477 465 431 Q560 395 638 372","#f2dfac60",1.2)
  const rng=random(land.seed+8)
  for(let i=0;i<70;i++){const x=rng()*W,y=HORIZON+rng()*(H-HORIZON),rx=18+rng()*58
    local(p,x,y,()=>oval(p,0,0,rx,rx,radial(p,0,0,rx,i%2?"#eff0b048":"#597d4135","#adc17b00")),1,.17+rng()*.13)
  }
  for(let i=0;i<land.grass.length;i++){const g=land.grass[i];if(i% (quality==="low"?6:4)===0)grass(p,g,0,false)}
  for(const {x,y,s} of rocks){
    shadow(p,x,y,22*s,5*s,.22);local(p,x,y,()=>{fill(p,"M-19 -2 Q-17 -13 -6 -17 L7 -15 Q19 -12 21 -2 Q10 5 -12 3Z",linear(p,-10,-18,7,4,"#e1d5b4","#b9ac8a","#8e9274"),"#8b8c6e",.9);stroke(p,"M-16 -8 Q-10 -16 -1 -15","#f7e9c1a8",1.3)},s)
  }
}
function clouds(p:Pen,t:number){
  for(let i=0;i<3;i++){
    const x=((145+i*319+t*(3+i))%1200)-100,y=37+(i%2)*43
    local(p,x,y,()=>{
      fill(p,"M-80 8 C-102 1 -77 -20 -54 -17 C-48 -37 -22 -40 -6 -23 C9 -37 43 -30 53 -12 Q82 -17 92 4 Q99 23 63 24 Q-9 32 -59 23 Q-82 23 -80 8Z",linear(p,0,-40,0,32,"#fff9e8df","#fff8e2bc","#e5eddbc0"))
      fill(p,"M-60 16 Q-20 8 7 18 Q46 5 80 11 Q67 25 15 25 Q-39 27 -60 16Z","#c9dfd74f")
    },.7+i*.12,.66+i*.10)
  }
}
function acacia(p:Pen,x:number,y:number,s:number,t:number,reflection=false){
  local(p,x,y,()=>{
    if(!reflection)shadow(p,18,4,96,12,.24)
    fill(p,"M-13 2 C-6 -28 -10 -61 -7 -87 Q-8 -112 -25 -132 L-51 -150 L-48 -159 Q-20 -140 -7 -130 Q3 -143 13 -163 L24 -170 Q15 -138 10 -119 Q28 -132 59 -146 L65 -138 Q32 -118 11 -96 Q9 -48 15 -1 Q4 5 -13 2Z",linear(p,-18,-100,18,0,"#a88654","#805a35","#5a4a2e"),"#644d33",1.2)
    stroke(p,"M-5 -6 Q2 -49 -1 -80 Q-3 -119 -23 -138 M6 -112 Q21 -127 44 -135","#d8ba7790",2.2)
    stroke(p,"M-7 -10 Q-3 -7 4 -10 M7 -60 Q4 -54 7 -43","#543e327a",1.4)
    local(p,0,-151,()=>{
      const sway=wind(t,x,.7)*.018
      const layers=[[-58,0,.8],[-11,-17,1.08],[46,-5,.94],[85,6,.52],[-94,8,.51]]
      for(const [xx,yy,ss] of layers)local(p,xx,yy,()=>{
        fill(p,"M-67 8 C-79 -1 -66 -14 -48 -17 Q-48 -29 -22 -25 Q-8 -39 15 -29 Q37 -31 47 -18 Q68 -18 73 -4 Q81 6 57 14 Q28 20 3 16 Q-25 21 -49 15Z",radial(p,-20,-22,79,"#c4d27e","#8ba95c","#5c8747","#41653b"),"#6a8745",.65)
        for(let i=0;i<7;i++){const a=-47+i*15,b=-9+Math.sin(i*1.8+xx)*5;fill(p,`M${a-12} ${b} q5 -12 16 -8 q10 -3 14 7 q-9 10 -30 1Z`,"#d9e39d40")}
        stroke(p,"M-49 9 Q-22 16 0 11 Q25 19 54 11","#41633d55",1.3)
      },ss,ss,sway)
    })
  },s,reflection?-s*.45:s)
}
function water(p:Pen,t:number,quality:Quality){
  local(p,LAKE.x,LAKE.y,()=>{p.translate(-750,-343)
  local(p,750,343,()=>{p.translate(-750,-343);fill(p,lake,"#b19a6b88");stroke(p,lake,"#e4d4a0",9)},1.07,1.13)
  fill(p,lake,linear(p,640,305,866,390,"#b4d6b0","#72b4ac","#5caca7","#458f9b"),"#e1e0ad",2.5)
  p.save();p.clip(new Path2D(lake))
  for(const tree of trees.filter(v=>v.x>585)){p.save();p.globalAlpha=.20;acacia(p,750+(tree.x-LAKE.x)/LAKE.scaleX,322,tree.s,t,true);p.restore()}
  for(let i=0;i<(quality==="low"?9:18);i++){
    const x=598+(i*53)%302,y=313+(i*17)%74,w=12+i%4*8,a=.24+.16*Math.sin(t*1.7+i)
    p.save();p.globalAlpha=a;stroke(p,new Path2D(`M${x-w} ${y} q${w} ${Math.sin(t+i)*3} ${w*2} 0`),"#f4fae4",1.2);p.restore()
  }
  p.restore()
  for(let i=0;i<16;i++){const x=611+i*18,y=377+6*Math.sin(i*1.1);if(i%5===0)continue;grass(p,{x,y,size:.45+(i%3)*.09,phase:i,hue:0},t,true)}
  stroke(p,"M606 348 Q600 361 632 370 M853 320 Q896 327 902 343","#ecf5d999",1.4)
  },LAKE.scaleX,LAKE.scaleY)
}
// Gentle parallax-like atmospheric movement: big low-contrast shapes add
// depth without pulling attention away from the discoveries.
function atmosphere(p:Pen,t:number,quality:Quality,part:DayPart){
  const night=part==="night",warm=part==="sunset"||part==="morning"
  p.fillStyle=linear(p,0,HORIZON-6,0,HORIZON+81,night?"#afc8d73a":warm?"#fff1c976":"#f6eec46c",night?"#afc8d700":"#f6eec400")
  p.fillRect(0,HORIZON-6,W,87)
  if(!night){
    for(let i=0;i<2;i++){
      const x=((t*(2+i)+i*520+220)%1450)-245,y=243+i*136,rx=220+i*35
      local(p,x,y,()=>oval(p,0,0,rx,rx,radial(p,0,0,rx,"#506b3b18","#506b3b00")),1,.23)
    }
    // Long soft waves of moving light mimic wind passing over grass.
    for(let i=0;i<(quality==="low"?3:6);i++){
      const x=((t*(9+i)+i*173)%1250)-110,y=208+(i*53)%290,w=32+(y-HORIZON)*.12
      local(p,x,y,()=>oval(p,0,0,w,w,radial(p,0,0,w,"#fcf1bd24","#fcf1bd00")),1,.11)
    }
  }
}
function airborne(p:Pen,t:number,quality:Quality,part:DayPart){
  // Small drifting pollen by day, subdued fireflies at night. No flashes.
  const n=quality==="low"?5:13,night=part==="night"
  for(let i=0;i<n;i++){
    const x=((97+i*137.9+t*(4+i%3))%1000)-20,y=200+(i*71)%305+Math.sin(t*.48+i)*8
    const s=.6+(y-HORIZON)/(H-HORIZON)*.7,alpha=.18+.16*(.5+.5*Math.sin(t*.65+i))
    p.save();p.globalAlpha=alpha
    oval(p,x,y,s,s,night?"#f4eebb":"#fff3cf")
    if(night&&quality==="high")oval(p,x,y,s*4,s*4,radial(p,x,y,s*4,"#fbe99556","#fbe99500"))
    p.restore()
  }
}
export function landscape(p:Pen,land:Landscape,t:number,quality:Quality,part:DayPart="day"){
  hills(p,part);p.save();p.globalAlpha=part==="night"?.38:.95;clouds(p,t);p.restore()
  // Only the terrain and fixed vegetation are cached. Clouds, water and canopy motion remain live.
  if(!land.cache&&typeof document!=="undefined"){
    land.cache=typeof OffscreenCanvas!=="undefined"?new OffscreenCanvas(W*2,H*2):document.createElement("canvas")
    land.cache.width=W*2;land.cache.height=H*2
    const ctx=land.cache.getContext("2d") as Pen|null
    if(ctx){ctx.scale(2,2);ground(ctx,land,"high")}else land.cache=null
  }
  if(land.cache)p.drawImage(land.cache,0,0,W,H);else ground(p,land,quality)
  atmosphere(p,t,quality,part)
  water(p,t,quality)
  for(const tree of [...trees].sort((a,b)=>a.y-b.y))acacia(p,tree.x,tree.y,tree.s,t)
  for(let i=0;i<land.grass.length;i+=quality==="low"?10:5){const g=land.grass[i];if(g.y>230)grass(p,g,t,true)}
}
export function foreground(p:Pen,land:Landscape,t:number,quality:Quality,part:DayPart="day"){
  land.tufts.forEach((g,i)=>{if(quality==="high"||i%2===0)grass(p,g,t,true)})
  airborne(p,t,quality,part)
  // Warm atmosphere without dimming front-facing details.
  if(part==="night"){p.fillStyle=linear(p,0,0,0,H,"#25406410","#354d784a","#303c6b69");p.fillRect(0,0,W,H)}
  else if(part==="sunset"){p.fillStyle=linear(p,0,130,0,H,"#fca25212","#d27c4b35","#a65e3630");p.fillRect(0,0,W,H)}
  else if(part==="morning"){p.fillStyle=linear(p,0,100,0,290,"#fff3da00","#fff3da42","#fff3da00");p.fillRect(0,0,W,290)}
  p.fillStyle=radial(p,785,90,780,part==="night"?"#b5d9f725":"#ffefa922","#ffebad00");p.fillRect(0,0,W,H)
}

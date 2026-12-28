import {type Pen,TAU,clamp,smooth,fill,stroke,linear,radial,oval,local,shadow} from "./art"
import {pondCenter} from "./garden"

export type AnimalKind="squirrel"|"bird"|"butterfly"|"bee"|"dragonfly"|"fish"
export type Behavior="rest"|"wander"|"eat"|"climb"|"fly"|"perch"|"land"|"swim"|"flee"|"sleep"
export type CreaturePose={x:number;y:number;angle:number;direction:number;state:Behavior;altitude:number}
export type Noise="quiet"|"noisy"|"loud"
export type FlowerTarget={x:number;y:number}
const mix=(a:number,b:number,k:number)=>a+(b-a)*k
export function squirrelPose(t:number,noise:Noise,night=false):CreaturePose{
  const n=((t%26)+26)%26,quiet=noise!=="loud"&&!night
  const walk=n<9?smooth((n-3)/6):n<19?1:1-smooth((n-19)/5)
  const x=mix(263,360,walk),climb=quiet&&n>=9&&n<19?Math.sin(clamp((n-9)/10)*Math.PI)*48:0
  return {x:quiet?x:330,y:quiet?338-climb:331,angle:climb>5?-.80:0,direction:n<19?1:-1,state:night?"sleep":noise==="loud"?"rest":climb>5?"climb":n<3||n>24?"eat":"wander",altitude:climb}
}
export function birdPose(t:number,i:number,noise:Noise,night=false):CreaturePose{
  const u=(t+i*7)%24,px=735+i*9,py=188-i*7
  if(night)return {x:px,y:py,angle:0,direction:-1,state:"sleep",altitude:110}
  if(noise!=="loud"&&u>=15&&u<22)return {x:px,y:py,angle:0,direction:-1,state:"perch",altitude:110}
  const flight=noise==="loud"?((t+i*7)%15)/15:u<15?u/15:(u-22)/2
  const a=clamp(flight)*TAU
  // Start/end at the perch; a gradual elliptical arc lands on a frond.
  const x=px-202*(1-Math.cos(a)),y=py-84*Math.sin(a*.5)+12*Math.sin(a)
  return {x,y,angle:Math.sin(a)*.14,direction:Math.sin(a)>0?-1:1,state:noise==="loud"?"flee":u>12&&u<15?"land":"fly",altitude:155}
}
export function insectPose(t:number,i:number,targets:FlowerTarget[],noise:Noise):CreaturePose{
  const n=t+i*3.41,period=7,idx=Math.floor(n/period),phase=n%period
  const a=targets[(idx+i)%targets.length],b=targets[(idx+i+1)%targets.length]
  const f=smooth(phase/4.4),land=phase>5.0&&noise==="quiet"
  return {x:mix(a.x,b.x,f)+Math.sin(n*2.8)*5*(land?0:1),y:mix(a.y,b.y,f)-Math.sin(f*Math.PI)*28+(land?0:Math.sin(n*4)*4),angle:0,direction:b.x>a.x?1:-1,state:land?"perch":noise==="loud"?"flee":"fly",altitude:land?0:25}
}
export function fishPose(t:number,i:number,g=1):CreaturePose{
  const a=t*.63+i*TAU/4
  return {x:pondCenter.x+Math.cos(a)*42*g,y:pondCenter.y+Math.sin(a)*15*g,angle:Math.cos(a)*.13,direction:Math.sin(a)>0?-1:1,state:"swim",altitude:0}
}
function eye(p:Pen,x:number,y:number,r:number,blink=false){
  if(blink){stroke(p,`M${x-r} ${y} q${r} ${r*.7} ${2*r} 0`,"#493845",1.1);return}
  oval(p,x,y,r,r*1.12,radial(p,x,y,r*1.2,"#9a7960","#5e4650","#292938"))
  oval(p,x-r*.28,y-r*.35,r*.34,r*.3,"#fff9e8");oval(p,x+r*.35,y+r*.39,r*.13,r*.13,"#fff3deac")
}
function squirrel(p:Pen,t:number,state:Behavior){
  const a=Math.sin(t*2.2)*.07
  local(p,-19,-19,()=>{
    fill(p,"M-3 15 C-37 19 -52 -3 -44 -29 C-42 -48 -24 -62 -7 -54 C8 -50 11 -32 -1 -21 C-11 -12 -4 -3 8 4Z",radial(p,-24,-31,45,"#ffd4a4","#d39668","#ac6a52","#77504a"),"#99654c",1.1)
    stroke(p,"M-11 9 C-39 -3 -40 -33 -15 -48 Q1 -53 0 -34","#f2b78a9e",2.2)
    for(let i=0;i<6;i++)stroke(p,`M${-35+i*3} ${-24+i*4} q-5 -8 0 -14`,"#f2c39870",1)
  },1,1,a)
  fill(p,"M-23 -2 C-28 -18 -17 -39 0 -38 C16 -37 23 -22 16 -7 Q9 4 -10 3Z",radial(p,-5,-20,33,"#ffdaad","#d99b68","#9a5b48"),"#875948",1)
  fill(p,"M-5 -26 C9 -30 18 -16 10 -7 Q2 2 -10 -6Z",radial(p,1,-14,18,"#fff0d5","#eac3a0","#c28c70"))
  fill(p,"M-14 -2 Q-4 -8 7 -3 Q16 1 10 5 L-19 5Z",linear(p,-10,-8,5,5,"#efbb88","#ad7156","#86544b"))
  local(p,8,-34,state==="eat"?()=>drawSquirrelHead(p,t,true,false):()=>drawSquirrelHead(p,t,false,state==="sleep"),1,1,state==="eat"?.12:0)
  if(state==="eat"){oval(p,22,-15,5,5,radial(p,21,-16,6,"#f3cf86","#c08c50","#94633e"));stroke(p,"M17 -21 Q28 -18 24 -13","#99704f",3)}
}
function drawSquirrelHead(p:Pen,t:number,eating:boolean,sleeping:boolean){
  fill(p,"M-15 -4 Q-24 -25 -8 -23 Q-2 -22 0 -13 Q9 -28 17 -20 Q19 -13 13 -7Z",linear(p,-10,-23,9,0,"#e9b57e","#bf7958","#9a6352"))
  fill(p,"M-18 -3 C-17 -19 6 -25 17 -13 C26 -7 28 4 18 9 Q4 21 -11 10 Q-18 7 -18 -3Z",radial(p,-2,-8,29,"#ffe0b0","#d99c6e","#a86751"),"#98634e",1)
  oval(p,15,4,9,6,radial(p,14,4,10,"#fff3d7","#eac6ab","#c18b71"))
  eye(p,5,-5,4.3,sleeping||t%4.8>4.6);oval(p,24,2,2.8,2,"#79504e")
  stroke(p,eating?"M22 5 Q17 10 13 6":"M22 4 Q18 8 15 6","#915d57",.9)
}
function bird(p:Pen,t:number,state:Behavior){
  const flying=state==="fly"||state==="land"||state==="flee"
  const flap=flying?Math.sin(t*19)*.8:0
  local(p,-7,-2,()=>{
    fill(p,"M0 3 Q-27 13 -38 8 Q-34 1 -25 -5 Q-13 -10 0 -4Z",linear(p,-31,-10,-5,9,"#adc7cc","#6a9bb2","#527d95"),"#557887",.7)
    stroke(p,"M-31 3 Q-16 1 -10 -1","#d9e1d783",1)
  })
  fill(p,"M-19 -5 C-13 -19 2 -22 10 -15 Q20 -13 21 -2 Q14 13 -1 12 Q-18 9 -19 -5Z",radial(p,-5,-5,27,"#edf4d9","#9fc4bc","#669aa8","#4c8295"),"#5b8690",.8)
  fill(p,"M3 -13 Q20 -11 19 2 Q9 16 -4 8 Q-3 -5 3 -13Z",radial(p,8,-3,18,"#fff4cd","#dfc99e","#b6b69e"))
  local(p,-6,-2,()=>{
    fill(p,"M0 0 C-26 -7 -28 -39 -12 -43 C1 -37 13 -10 0 0Z",linear(p,-19,-43,0,0,"#e0e5c2","#90b7ba","#5f91ab"),"#5f8a99",.8)
    for(let i=0;i<4;i++)stroke(p,`M${-15+i*4} ${-29+i*4} Q-10 -14 0 -5`,"#e4ece0a0",1)
  },flying?1:.7,flying?1:.45,flap+(flying?-.3:-1.5))
  eye(p,11,-10,3,state==="sleep"||t%5.2>5);fill(p,"M19 -10 Q31 -6 20 -2Z","#d79b51","#bd8748",.7)
  if(!flying)for(let i=0;i<2;i++)stroke(p,`M${1+i*7} 9 q-1 5 4 5`,"#b78158",1.4)
}
function butterfly(p:Pen,t:number,kind:AnimalKind,state:Behavior){
  const flap=state==="perch"?.68:.18+.82*Math.abs(Math.sin(t*(kind==="dragonfly"?28:17)))
  for(const side of [-1,1])local(p,0,0,()=>{
    p.scale(side,1)
    if(kind==="dragonfly"||kind==="bee"){
      fill(p,"M0 0 C3 -13 21 -16 22 -9 Q18 1 0 2Z",linear(p,0,-14,17,0,"#fffef2d9","#bde6e7a9","#a3cbd480"),"#a0b8c08c",.7)
      if(kind==="dragonfly")fill(p,"M0 2 Q19 3 24 12 Q13 19 0 5Z","#e1f9ed9c","#a0babd9c",.65)
      stroke(p,"M1 1 Q11 -8 20 -9","#fafff5bd",.7)
    }else{
      fill(p,"M0 4 C1 -14 13 -28 27 -21 C35 -9 19 4 0 6Z",radial(p,17,-13,23,"#fff0a7","#edb0c8","#b98fc6","#756da4"),"#946b9d",1)
      fill(p,"M0 6 Q21 -2 24 10 Q19 23 8 20 Q1 15 0 6Z",radial(p,12,10,18,"#f9deb3","#e8acd0","#a779a4"),"#946b9d",.8)
      oval(p,17,-12,5,6,radial(p,16,-12,6,"#fff8d2","#d8a0c0","#956da4"))
      stroke(p,"M0 4 Q10 -4 17 -13 M0 6 Q10 12 13 16","#fff5d9a8",.8)
    }
  },flap,1)
  if(kind==="bee"){oval(p,0,3,5.4,10,radial(p,-1,0,11,"#fff4ac","#e7b849","#a37538"));for(let i=0;i<2;i++)stroke(p,`M-4 ${i*5} Q0 ${i*5+3} 4 ${i*5}`,"#62504c",2.7)}
  else fill(p,"M-2 -8 Q-5 -2 -2 15 L2 15 Q5 -2 2 -8Z",kind==="dragonfly"?"#418d78":"#665077")
  oval(p,0,-8,3.4,3.6,"#554a57");stroke(p,"M-1 -10 Q-4 -16 -6 -17 M1 -10 Q4 -16 6 -17","#66566b",.9)
}
function fish(p:Pen,t:number,i=0){
  const c=i%2?["#fff3dc","#f4a59a","#c67481"]:["#fff2b0","#e2bd61","#be8255"]
  local(p,-15,0,()=>fill(p,"M0 0 Q-14 -16 -24 -11 L-19 1 Q-27 13 -19 15 Q-8 12 0 0Z",linear(p,-24,-12,0,15,c[0],c[1],c[2]),c[2],.65),1,1,Math.sin(t*8+i)*.24)
  fill(p,"M-16 0 C-7 -17 12 -12 19 -4 Q23 4 13 10 Q-5 16 -16 0Z",radial(p,1,-3,23,...c),c[2],.9)
  fill(p,"M-1 -5 Q-5 -17 8 -14 L11 -5Z",linear(p,0,-15,0,-3,...c))
  for(let j=0;j<3;j++)stroke(p,`M${-6+j*5} -3 q3 2 0 5`,"#fff6d380",.8)
  eye(p,13,-3,2.5)
}
export function creature(p:Pen,kind:AnimalKind,pose:CreaturePose,t:number,size=1,index=0){
  if(kind==="squirrel")shadow(p,pose.x,pose.y+pose.altitude,22*size,6*size,.20)
  local(p,pose.x,pose.y,()=>{
    p.scale(pose.direction,1)
    if(kind==="squirrel")squirrel(p,t,pose.state)
    else if(kind==="bird")bird(p,t,pose.state)
    else if(kind==="fish")fish(p,t,index)
    else butterfly(p,t,kind,pose.state)
  },size,size,pose.angle)
}

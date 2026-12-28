import {byId} from "./species"
// Shared drawing primitives are pure Canvas 2D; animal silhouettes remain species-specific.
export { W,H,TAU,clamp,smooth,fill,stroke,linear,radial,oval,local,shadow,random,organicPath,wind,path,type Pen,type Point } from "../focus-island/art"
import {type Pen,TAU,clamp,fill,stroke,linear,radial,oval,local,smooth} from "../focus-island/art"

export const species=["antelope","zebra","ostrich","giraffe","elephant","hippo","rhino","lion","whiteLion","panther","goldenZebra","whiteElephant","buffalo","camel","whiteTiger","snowLeopard","wolf","bear","flamingo","phoenix"] as const
export type Species=typeof species[number]
export const actions=["auto","idle","walk","trot","run","hop","eat","drink","look","blink","rest","sleep","alert","swim","bathe","climb","yawn","howl","fly"] as const
export type Action=typeof actions[number]
export type AnimalPose={time:number;action:Exclude<Action,"auto">;motion:number;gait:number;bend:number;blink:number;look:number;breath:number;debug:boolean;blend:number;detail?:boolean}
export const speed:Record<Species,number>={elephant:18,zebra:26,giraffe:22,antelope:31,ostrich:34,hippo:13,rhino:17,lion:23,whiteLion:23,panther:25,goldenZebra:26,whiteElephant:18,buffalo:21,camel:24,whiteTiger:27,snowLeopard:26,wolf:29,bear:18,flamingo:17,phoenix:36}
export const stride:Record<Species,number>={elephant:34,zebra:32,giraffe:42,antelope:34,ostrich:40,hippo:24,rhino:28,lion:30,whiteLion:30,panther:37,goldenZebra:32,whiteElephant:34,buffalo:32,camel:41,whiteTiger:40,snowLeopard:34,wolf:38,bear:30,flamingo:32,phoenix:44}
export function pose(kind:Species,t:number,action:Action="auto",debug=false,offset=0,blend=1):AnimalPose{
  const time=t+offset,cycle=((time%24)+24)%24
  const choices=byId[kind].actions
  const special=choices.find(v=>v==="howl"||v==="fly"||v==="swim"||v==="climb"||v==="bathe")??choices.find(v=>v==="eat"||v==="rest")??"look"
  const selected=action==="auto"?(cycle<8?"walk":cycle<13?special:cycle<17?"idle":cycle<21?(choices.includes("drink")?"drink":special):"look"):action
  const transition=action==="auto"?smooth(Math.min(cycle%24,24-cycle)/.65)*smooth(Math.min(Math.abs(cycle-8),Math.abs(cycle-13),Math.abs(cycle-17),Math.abs(cycle-21))/.75):blend
  const moving=["walk","trot","run","hop","climb"].includes(selected),pace=selected==="run"?2.3:selected==="trot"?1.5:selected==="hop"?1.6:1
  return {time,action:selected,motion:moving?transition:0,gait:time*speed[kind]/stride[kind]*.64*pace,bend:(selected==="eat"||selected==="drink"||selected==="bathe")?transition:0,blink:selected==="sleep"?.06:selected==="blink"?Math.max(.06,Math.abs(Math.cos(time*2.8))):Math.min(1,Math.abs(((time+offset)%5.7)-5.48)*11+.06),look:selected==="look"?Math.sin(time*1.5):.15*Math.sin(time*.9),breath:Math.sin(time*2.1),debug,blend:transition}
}
// During stance the hoof moves backwards at a constant speed, cancelling root translation.
// During swing it follows an eased, elevated return arc. Opposite diagonal feet are offset.
export function foot(gait:number,phase:number,range:number,lift:number,motion:number){
  const f=((gait+phase)%1+1)%1,stance=.64
  if(f<stance)return {x:(.5-f/stance)*range*motion,y:0}
  const u=(f-stance)/(1-stance)
  return {x:(smooth(u)-.5)*range*motion,y:-Math.sin(Math.PI*u)*lift*motion}
}
type LegStyle={top:number;knee:number;ankle:number;hoof:number;light:string;mid:string;dark:string;edge:string;stripes?:boolean;spots?:boolean;toe?:boolean;footKind?:"hoof"|"paw"|"elephant"|"rhino"|"hippo"|"bird"}
export function limb(p:Pen,x:number,y:number,length:number,kneeOffset:number,f:{x:number;y:number},style:LegStyle,debug:boolean){
  const end={x:x+f.x,y:y+length+f.y},knee={x:x+f.x*.56+kneeOffset,y:y+length*.53+f.y*.4}
  const {top,knee:k,ankle:a,hoof,light,mid,dark,edge}=style
  if(style.footKind==="bird"){
    local(p,end.x,end.y,()=>{
      fill(p,"M-3 -6 Q3 -6 8 -3 L17 -2 Q20 1 14 2 L3 1 Q-2 3 -5 0Z",linear(p,0,-6,0,2,light,mid,dark),edge,.8)
      fill(p,"M1 -4 Q8 -5 13 -4 L22 -3 Q25 -1 21 1 L6 1Z",linear(p,0,-5,0,2,light,mid,dark),edge,.65)
      stroke(p,"M7 -3 l-.5 3 M12 -4 l-.4 3 M18 -3 l-.4 3","#8a6a557d",.7)
      fill(p,"M19 -3 Q24 -3 25 -1 L21 1Z","#796654")
    })
  }
  const d=`M${x-top} ${y} Q${x-top-2} ${y+length*.22} ${knee.x-k} ${knee.y} C${knee.x-k} ${knee.y+9} ${end.x-a} ${end.y-12} ${end.x-a} ${end.y-4} Q${end.x-a-3} ${end.y} ${end.x-hoof} ${end.y} L${end.x+hoof} ${end.y} Q${end.x+hoof+2} ${end.y-4} ${end.x+a} ${end.y-9} Q${knee.x+k} ${knee.y+7} ${knee.x+k} ${knee.y} Q${x+top+4} ${y+length*.2} ${x+top} ${y}Z`
  fill(p,new Path2D(d),linear(p,x-top,y,x+top,y+length*.55,light,mid,dark),edge,.95)
  p.save();p.clip(new Path2D(d))
  if(style.stripes){for(let i=0;i<6;i++){const yy=y+length*(.12+i*.135),xx=i<3?x+(knee.x-x)*i/3:knee.x+(end.x-knee.x)*(i-3)/3;fill(p,new Path2D(`M${xx-26} ${yy-2} Q${xx} ${yy+7} ${xx+26} ${yy-2} L${xx+26} ${yy+3} Q${xx} ${yy+13} ${xx-26} ${yy+3}Z`),dark)}}
  if(style.spots){for(let i=0;i<4;i++){const u=i/4,xx=x+(knee.x-x)*u,yy=y+length*u*.55;fill(p,new Path2D(`M${xx-8} ${yy} l12 -4 6 13 -12 4Z`),"#986433")}}
  fill(p,new Path2D(`M${end.x-20} ${end.y-8} Q${end.x} ${end.y-10} ${end.x+20} ${end.y-7} v12 h-40Z`),style.toe?mid:"#463e36")
  const footKind=style.footKind??(style.toe?"elephant":"hoof")
  if(footKind==="bird"){
    for(let i=0;i<5;i++){const u=(i+1)/6,xx=knee.x+(end.x-knee.x)*u,yy=knee.y+(end.y-knee.y)*u;stroke(p,new Path2D(`M${xx-a} ${yy} q${a} 1 ${a*2} -.3`),"#85655480",.8)}
  }else if(footKind==="hoof"){
    stroke(p,new Path2D(`M${end.x-hoof*.72} ${end.y-6} Q${end.x} ${end.y-7.2} ${end.x+hoof*.8} ${end.y-5}`),"#e1d4b55e",.9)
    stroke(p,new Path2D(`M${end.x+hoof*.25} ${end.y-5} l.2 4`),"#282c2a90",.8)
  }else if(footKind==="paw"){
    fill(p,new Path2D(`M${end.x-hoof} ${end.y-6} Q${end.x} ${end.y-10} ${end.x+hoof} ${end.y-5} V${end.y} H${end.x-hoof}Z`),linear(p,0,end.y-8,0,end.y,light,mid,dark))
    for(const i of [-.25,.35])stroke(p,new Path2D(`M${end.x+i*hoof} ${end.y-4} q1 2 .2 4`),edge,.8)
  }else{
    const count=footKind==="hippo"?4:3
    for(let i=0;i<count;i++){const xx=end.x+(i-(count-1)/2)*hoof*1.35/count;oval(p,xx,end.y-2,Math.max(1,hoof*.55/count),2.4,radial(p,xx,end.y-3,3,"#e5d4b3","#b6a78d","#8b8373"))}
  }
  // Broad upper-leg volume and short tendon lines follow the moving joint.
  const jointShade=radial(p,knee.x-k*.4,knee.y-4,Math.max(5,k*2), "#fff2cb30","#ffffff00")
  oval(p,knee.x,knee.y,Math.max(3,k*1.15),Math.max(5,k*1.65),jointShade)
  stroke(p,new Path2D(`M${knee.x+k*.4} ${knee.y+2} Q${knee.x+k*.5} ${knee.y+length*.13} ${end.x+a*.65} ${end.y-11}`),edge,.72)
  p.restore()
  stroke(p,new Path2D(`M${x-top*.7} ${y+5} Q${knee.x-k} ${knee.y-4} ${knee.x-k*.8} ${knee.y+5}`),"#fff1ce45",1.1)
  if(debug){stroke(p,new Path2D(`M${x} ${y}L${knee.x} ${knee.y}L${end.x} ${end.y}`),"#00eaff",1.6);for(const a of [{x,y},knee,end])oval(p,a.x,a.y,2.6,2.6,"#fff")}
}
export function eye(p:Pen,x:number,y:number,r:number,a:AnimalPose,color="#9f762f"){
  local(p,x,y,()=>{
    const opening=clamp(a.blink,.06,1)
    const almond=`M${-r*1.24} 0 C${-r*.67} ${-r*1.24} ${r*.55} ${-r*1.28} ${r*1.19} ${-r*.22} Q${r*.75} ${r*.93} ${-r*.08} ${r*.83} Q${-r*.83} ${r*.69} ${-r*1.24} 0Z`
    oval(p,0,.25,r*1.55,r*1.27,radial(p,0,0,r*1.6,"#4d3c367a","#4d3c3600"))
    p.save();p.scale(1,opening)
    fill(p,new Path2D(almond),linear(p,0,-r,0,r,"#b3a28a","#ede0be","#c7b597"),"#342b29",.7)
    p.save();p.clip(new Path2D(almond))
    const gaze=r*.12+a.look*r*.19
    oval(p,gaze,0,r*.89,r*.94,radial(p,gaze,0,r,color,"#655043","#2e2927"))
    oval(p,gaze+r*.06,.04,r*.50,r*.72,"#201d20")
    if(a.detail!==false){stroke(p,new Path2D(`M${gaze-r*.57} ${r*.27} Q${gaze} ${r*.68} ${gaze+r*.51} ${r*.21}`),"#e6bb7ca8",.8)}
    oval(p,gaze-r*.28,-r*.35,r*.27,r*.24,"#fffdf4")
    oval(p,gaze+r*.35,r*.36,r*.12,r*.10,"#f2e8c9b8")
    p.restore();p.restore()
    stroke(p,new Path2D(`M${-r*1.21} 0 Q${-r*.20} ${-r*1.25*opening} ${r*1.18} ${-r*.21*opening}`),"#3b302b",Math.max(.8,r*.26))
    if(opening>.55)stroke(p,new Path2D(`M${-r*.84} ${r*.58} Q0 ${r*1.04} ${r*.72} ${r*.61}`),"#fff0c96b",.55)
  })
}
export function tail(p:Pen,x:number,y:number,t:number,length:number,color:string,tuft:string){
  const sway=Math.sin(t*2)*9,ex=x-13+sway,ey=y+length
  stroke(p,new Path2D(`M${x} ${y} Q${x-20} ${y+12} ${ex} ${ey}`),color,2.7)
  local(p,ex,ey,()=>fill(p,"M0 -5 Q-6 0 -5 7 Q-1 5 0 12 Q7 5 3 -3Z",tuft),1,1,-sway*.035)
}
export function waterDrops(p:Pen,x:number,y:number,t:number,amount=1){
  for(let i=0;i<7;i++){const u=(t*.9+i*.14)%1;p.save();p.globalAlpha=(1-u)*.75*amount;oval(p,x+u*(17+i*2),y-15*Math.sin(u*Math.PI),1.5,2.2,"#e6fbff");p.restore()}
}
export function groundRing(p:Pen,x:number,y:number,t:number){
  p.save();p.globalAlpha=.55*(1-t%1);p.beginPath();p.ellipse(x,y,8+(t%1)*20,3+(t%1)*5,0,0,TAU);p.strokeStyle="#e8f9ef";p.lineWidth=1.3;p.stroke();p.restore()
}

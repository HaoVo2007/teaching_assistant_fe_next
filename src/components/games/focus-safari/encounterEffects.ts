import {type Pen,type Species,radial,linear,oval,fill,stroke,local,clamp,TAU} from "./rig"
// Deterministic bounded particles. Each runs for one discovery event, never the lottery.
const colors:Partial<Record<Species,string>>={whiteTiger:"#65c9f5",snowLeopard:"#e7f8ff",wolf:"#b6c7ff",bear:"#b18c63",flamingo:"#ff9cbc",phoenix:"#ffb83f"}
export function encounterEffects(p:Pen,kind:Species,x:number,y:number,s:number,t:number,age:number,high:boolean){
 if(age<0||age>=7)return
 const color=colors[kind]??"#f3db93",fade=Math.sin(Math.PI*clamp(age/7,0,1)),n=high?14:6
 p.save();p.globalAlpha=.29*fade
 oval(p,x,y-40*s,85*s,60*s,radial(p,x,y-40*s,85*s,color+"b0",color+"00"))
 p.restore()
 if(kind==="wolf"){p.save();p.globalAlpha=.65*fade;local(p,x+32*s,y-137*s,()=>{fill(p,"M10 -17 A20 20 0 1 0 10 17 A17 17 0 0 1 10 -17Z","#edf1ff")},s,s);p.restore()}
 for(let i=0;i<n;i++){
  const u=(age*.39+i/n)%1,phase=i*2.399+t*.32,dx=Math.cos(phase)*(36+u*58)*s,dy=kind==="bear"?(-Math.sin(u*Math.PI)*21):(-25-u*115+Math.sin(phase)*15)
  p.save();p.globalAlpha=fade*Math.sin(u*Math.PI)*.78
  local(p,x+dx,y+dy*s,()=>{
   if(kind==="whiteTiger"){fill(p,"M0 -8 L5 -2 3 6 -3 6 -5 -2Z",linear(p,-5,-8,5,6,"#effcff","#8fd6ff","#317fa5"),"#e6faff",.65);stroke(p,"M0 -7 V5","#eaffff",.7)}
   else if(kind==="flamingo")fill(p,"M0 -6 Q7 -5 5 1 Q3 7 -3 6 Q-6 2 0 -6Z",linear(p,-3,-6,4,6,"#ffe5ee","#f4a3b8","#dd6e98"))
   else if(kind==="phoenix")fill(p,"M0 6 Q-6 0 0 -8 Q0 -1 5 -4 Q9 4 0 6Z",linear(p,0,-8,0,6,"#fff4a4","#ffc75c","#ed6a26"))
   else if(kind==="snowLeopard"){stroke(p,"M-4 0 H4 M-2 -3.5 L2 3.5 M2 -3.5 L-2 3.5","#f1fbff",1.1);if(i%3===0)stroke(p,"M-15 -2 Q-8 -5 -4 -2","#d8f4ff88",.8)}
   else oval(p,0,0,kind==="bear"?8:2.5,kind==="bear"?3:2.5,color)
  },s,s,phase)
  p.restore()
 }
}
export function heavyFootfalls(p:Pen,x:number,y:number,s:number,t:number){
 for(let i=0;i<4;i++){const u=(t*1.3+i*.25)%1;p.save();p.globalAlpha=.27*(1-u);oval(p,x+(i-1.5)*18*s,y-3-u*9,2+u*7,1+u*3,"#b9a27d");p.restore()}
}

import {type Pen,type AnimalPose,fill,stroke,linear,radial,local,foot,limb,eye,oval} from "./rig"
import {texture} from "./detail"
import {headFrame} from "./soft-anatomy"
import {plume} from "./plumage"
const leg={top:5.4,knee:3.8,ankle:3,hoof:5.5,light:"#ebc8ac",mid:"#c79c81",dark:"#967463",edge:"#ad8a72",toe:true,footKind:"bird" as const}
export function ostrich(p:Pen,a:AnimalPose){
 const t=a.time,b=a.bend,head=headFrame(31+58*b,-205+159*b,b*.72+a.look*.08),q=head.pt
 limb(p,-7,-79,75,12,foot(a.gait,.5,40,21,a.motion),{...leg,light:"#b9a59a",mid:"#987f74"},a.debug)
 limb(p,8,-79,79,12,foot(a.gait,0,40,23,a.motion),leg,a.debug)
 // Soft feather-covered torso and a tapered neck with natural, continuously curved skin.
 const d=`M-57 -104 C-65 -132 -35 ${-153-a.breath*2} -8 -144 Q8 -144 18 -133
 C${24+15*b} ${-154+5*b} ${head.x-17} ${head.y+37-55*b} ${q(-9,5)}
 C${q(-16,-7)} ${q(-6,-21)} ${q(7,-18)} Q${q(20,-16)} ${q(21,-4)}
 Q${q(22,8)} ${q(9,13)} Q${q(0,17)} ${q(-4,12)}
 C${head.x+12-32*b} ${head.y+44-25*b} ${47-17*b} ${-139+20*b} 39 -111 Q43 -81 19 -73 Q-20 -62 -45 -84 Q-55 -91 -57 -104Z`
 for(let i=0;i<7;i++){
  const sway=Math.sin(t*2.6+i*.7)*5
  plume(p,-39+i*2,-112,-92+i*7,-143-i%3*7+sway,10,["#fff7e3","#e7e3d4","#a5b5af"],a.detail!==false)
 }
 fill(p,d,radial(p,-14,-132,112,"#87978d","#5e7372","#3b5058","#263e48"),"#4d6264",.85)
 texture(p,d,[-62,-150,109,82],"feather",72,a.detail,"#263b4932","#c2cfb85a")
 // Exposed neck is a skin overlay with a feathered transition at the chest, not a detached cylinder.
 const neck=`M18 -133 C${24+15*b} ${-154+5*b} ${head.x-17} ${head.y+37-55*b} ${q(-9,5)}
 C${q(-16,-7)} ${q(-6,-21)} ${q(7,-18)} Q${q(20,-16)} ${q(21,-4)} Q${q(22,8)} ${q(9,13)} Q${q(0,17)} ${q(-4,12)}
 C${head.x+12-32*b} ${head.y+44-25*b} ${47-17*b} ${-139+20*b} 39 -111 Q26 -110 18 -133Z`
 fill(p,neck,linear(p,18,-180,48,-107,"#f9e1bd","#dec0a0","#b9927d"))
 stroke(p,`M24 -137 Q${head.x-7-13*b} ${head.y+43-58*b} ${q(-5,10)}`,"#fce9ca81",1.3)
 local(p,-3,-113,()=>{
  const wing="M25 -12 C3 -31 -37 -23 -43 -5 Q-46 7 -24 23 Q3 35 24 17 Q34 0 25 -12Z"
  fill(p,wing,radial(p,-16,-14,55,"#fff3df","#d8ddd1","#acbbb4"),"#9eafa8",.75)
  for(let i=0;i<8;i++)plume(p,-29+i*7,-15,-43+i*7,17+i%3*4,7.7,["#fbf4e1","#e4e3d2","#b1bfb8"],a.detail!==false)
  for(let i=0;i<6;i++)plume(p,-30+i*9,-17,-35+i*9,1,7,["#fff9e7","#e1e4d9","#c8d2c9"],a.detail!==false)
 },1,1,Math.sin(t*2.8)*.07+a.motion*.15*Math.sin(t*5))
 local(p,head.x,head.y,()=>{
  fill(p,"M14 -2 Q30 -6 42 2 Q34 10 15 10Z",linear(p,21,-4,30,12,"#edc39c","#c38f79","#986f60"),"#aa8470",.7)
  stroke(p,"M17 5 Q30 7 37 3","#8c6859",.8)
  oval(p,27,1,1.5,.9,"#8e6d5e");eye(p,8,-6,5.7,a,"#ba925d")
  stroke(p,"M-10 -13 Q-17 -22 -20 -22 M-5 -16 Q-8 -24 -12 -26","#ad9783",1)
 },1,1,head.angle)
}

import {type Pen,type AnimalPose,fill,stroke,linear,radial,local,foot,limb,eye,oval} from "./rig"
import {texture} from "./detail"
import {plume} from "./plumage"
import {headFrame} from "./soft-anatomy"
export function flamingo(p:Pen,a:AnimalPose){
 const t=a.time,rest=a.action==="rest",b=a.bend
 const coat={top:3.8,knee:3.5,ankle:2.5,hoof:5,light:"#f1b1ae",mid:"#cd7d83",dark:"#a7606b",edge:"#ab7078",footKind:"bird" as const}
 limb(p,-5,-103,103,-10,foot(a.gait,.5,32,12,a.motion),coat,a.debug)
 if(rest){stroke(p,"M9 -104 Q11 -79 35 -63 Q38 -58 23 -48 L8 -48","#b97883",5);stroke(p,"M9 -103 Q10 -80 32 -65","#f0b1b3",1.8)}
 else limb(p,11,-102,102,-12,foot(a.gait,0,32,15,a.motion),coat,a.debug)
 const head=headFrame(49+26*b,-245+198*b,b*.8+a.look*.10),q=head.pt
 const upper=`C24 -145 ${head.x+33} ${head.y+76-b*48} ${head.x+13} ${head.y+44} C${head.x-2} ${head.y+25} ${head.x-16} ${head.y+29} ${q(-10,7)}`
 const lower=`C${head.x+3} ${head.y+28} ${head.x+30} ${head.y+23} ${head.x+36} ${head.y+45} C${head.x+51} ${head.y+76-b*40} 49 -119 31 -111`
 const d=`M-60 -129 C-46 -152 -15 ${-156-a.breath*2} 10 -147 ${upper}
 C${q(-17,-8)} ${q(-7,-22)} ${q(9,-18)} Q${q(24,-15)} ${q(24,-1)}
 Q${q(23,13)} ${q(8,17)} Q${q(0,20)} ${q(-2,13)}
 ${lower} Q14 -94 -10 -99 Q-36 -102 -48 -113 Q-65 -113 -60 -129Z`
 fill(p,d,radial(p,2,-139,160,"#ffe1d0","#f5b5b4","#e68e9b","#cf7186"),"#bd7486",.85)
 texture(p,d,[-64,-157,111,64],"feather",137,a.detail,"#a3526b30","#ffeadb56")
 stroke(p,`M14 -144 Q${head.x+20} ${head.y+74-b*44} ${head.x+13} ${head.y+44} Q${head.x-9} ${head.y+24} ${q(-5,9)}`,"#ffe7d693",1.45)
 for(let i=0;i<5;i++)plume(p,-22+i*6,-130,-69+i*9,-115+i*.8,7,["#f6c0bc","#e98697","#bd617c"],a.detail!==false)
 local(p,-4,-131,()=>{
  fill(p,"M-53 -2 Q-27 -24 16 -15 Q39 -4 21 12 Q-3 28 -29 13Z",radial(p,-10,-13,53,"#ffe7d7","#f5b5b5","#dc8396"),"#cf8e9b",.75)
  for(let i=0;i<7;i++)plume(p,-8+i*4,-8,-48+i*7,16+i*.6,8.5,["#ffddd3","#f2a6b1","#d97e99"],a.detail!==false)
  for(let i=0;i<5;i++)plume(p,-34+i*10,-10,-32+i*9,4,6,["#ffe9da","#f7b9bb","#e49bab"],a.detail!==false)
 },1,1,Math.sin(t*2.6)*.065)
 local(p,head.x,head.y,()=>{
  fill(p,"M12 -4 Q31 -9 41 6 Q45 20 34 30 Q32 12 18 9Z",linear(p,17,-6,34,28,"#f6c7ad","#dba0a1","#c08590"),"#b1818f",.8)
  fill(p,"M35 1 Q46 15 34 30 L31 14Z",radial(p,37,7,20,"#716772","#493f51","#302b3c"))
  eye(p,10,-6,4.3,a,"#e3ae56");oval(p,26,0,1.4,.9,"#936070")
  stroke(p,"M16 -3 Q26 -7 34 -1","#fff0d880",.9)
 },1,1,head.angle)
}

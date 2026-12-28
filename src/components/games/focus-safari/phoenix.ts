import {type Pen,type AnimalPose,fill,stroke,linear,radial,local,oval} from "./rig"
import {guardHairs,wildlifeEye} from "./field-detail"

const gold=["#fff3b0","#ffd16b","#e98a36","#ab392a"] as const
const ember=["#ffe8a0","#f8b94c","#da6630","#952d29"] as const
function quill(p:Pen,x:number,y:number,ex:number,ey:number,w:number,colors:readonly string[],detail:boolean,twist=.18){
 const dx=ex-x,dy=ey-y,len=Math.hypot(dx,dy)||1,nx=-dy/len*w,ny=dx/len*w
 const d=`M${x} ${y} C${x+dx*.24+nx} ${y+dy*.24+ny} ${x+dx*.65+nx*.74} ${y+dy*.65+ny*.74} ${ex} ${ey} C${x+dx*.71-nx*.54} ${y+dy*.71-ny*.54} ${x+dx*.24-nx*.67} ${y+dy*.24-ny*.67} ${x} ${y}Z`
 fill(p,d,linear(p,x,y,ex,ey,...colors),"#9c412b62",.65)
 if(detail){
  stroke(p,`M${x+dx*.17} ${y+dy*.17} Q${x+dx*.55+nx*twist} ${y+dy*.55+ny*twist} ${ex} ${ey}`,"#ffebaeac",.8)
  for(let i=0;i<4;i++){
   const t=.32+i*.13,px=x+dx*t,py=y+dy*t
   stroke(p,`M${px-nx*.48} ${py-ny*.48} Q${px} ${py} ${px+dx*.13} ${py+dy*.13} M${px+nx*.48} ${py+ny*.48} Q${px} ${py} ${px+dx*.13} ${py+dy*.13}`,"#fff0b042",.5)
  }
 }
}
function flightWing(p:Pen,a:AnimalPose,far:boolean,flap:number){
 // Each wing has an independent shoulder and a flexing wrist. The far wing
 // is foreshortened in projection; the near wing sweeps rearward.
 const angle=far?-.24+flap*.42:.11+flap*.57
 local(p,far?19:-4,far?-74:-66,()=>{
  const tips=far?[[64,-134],[39,-146],[16,-144],[-9,-126],[-30,-104],[-42,-82],[-44,-60],[-39,-40]]:[[-38,-126],[-69,-144],[-102,-139],[-133,-119],[-158,-90],[-166,-57],[-151,-24],[-128,4],[-96,20]]
  const wrist=far?{x:14,y:-62}:{x:-52,y:-51}
  for(let i=tips.length-1;i>=0;i--){
   const [ex,ey]=tips[i],flex=Math.sin(a.time*3.4-i*.23)*3
   const x=wrist.x+(far?-i*2:-i*3),y=wrist.y+i*4.1
   quill(p,x,y,ex,ey+flex,far?15:19,far?ember:gold,a.detail!==false)
  }
  const cover=far?"M-10 16 C-7 -8 -3 -39 10 -65 Q24 -86 43 -93 Q57 -89 52 -70 Q43 -52 35 -43 Q24 -20 17 -5 Q7 15 -10 16Z":"M12 17 C-9 24 -31 8 -50 -9 Q-75 -29 -100 -55 Q-111 -72 -92 -83 Q-75 -83 -58 -63 C-40 -45 -9 -36 14 -2 Q19 7 12 17Z"
  fill(p,cover,radial(p,far?17:-31,-37,94,"#fff5bd","#efb64f","#dc792e","#a6442c"),"#a6512b88",.8)
  for(let i=0;i<8;i++){
   const x=far?11+i*2:-16-i*8,y=far?-13-i*8:-1-i*6
   quill(p,x,y,x+(far?15:-24),y+(far?-27:-17),far?10:13,["#fff0ad","#f8bc55","#c75b2d"],a.detail!==false)
  }
  for(let i=0;i<6;i++){const x=far?6+i*4:-3-i*9,y=far?-6-i*9:8-i*7;quill(p,x,y,x+(far?8:-19),y-18,far?7.5:10,["#fff6c5","#f6ce70","#d68032"],a.detail!==false)}
  stroke(p,far?"M-5 10 Q9 -45 37 -80":"M6 9 Q-35 -32 -85 -65","#fff2b3a2",1.55)
 },far?.78:1,far?.83:1,angle)
}
export function phoenix(p:Pen,a:AnimalPose){
 const t=a.time,flap=Math.sin(t*3.3),pitch=.045*Math.sin(t*3.3+.8)
 local(p,0,0,()=>{
  // Long ribbon-like primary tail feathers trail behind a horizontal body.
  // Separate fire-feather streamers arc and twist independently, leaving
  // clear negative space at their tips rather than merging into a solid fan.
  const streamers=[[-224,-45,8],[-218,-17,9],[-232,15,9],[-202,42,8],[-172,51,7],[-188,70,6]]
  for(let i=streamers.length-1;i>=0;i--){
   const [ex,baseY,w]=streamers[i],u=i/(streamers.length-1),ey=baseY+Math.sin(t*2.5-i*.72)*10
   const y=-66+u*13,midY=-46+u*22+Math.sin(t*2.1-i*.4)*5
   const d=`M-38 ${y} C-82 ${y-8} -107 ${midY-23} -140 ${midY-18} C-175 ${midY-12} ${ex+39} ${ey-16} ${ex} ${ey}
   C${ex+27} ${ey-2} ${ex+46} ${ey+w+5} -142 ${midY+w-8} C-106 ${midY+w+1} -75 ${y+w+5} -36 ${y+w+4}Z`
   fill(p,d,linear(p,-35,y,ex,ey,i%2?"#fff3b1":"#ffdd81","#ffc056","#e8752c","#ab332b"),"#a94f2c50",.65)
   if(a.detail!==false)stroke(p,`M-46 ${y+6} C-92 ${y+5} -110 ${midY-11} -143 ${midY-10} Q${ex+38} ${ey-8} ${ex+8} ${ey+1}`,"#fff1b1a0",.9)
  }
  if(a.detail!==false)for(let i=0;i<4;i++){const y=-35+i*24+Math.sin(t*2+i)*7;fill(p,`M-156 ${y-9} Q-194 ${y-23} -235 ${y-6} Q-207 ${y-4} -196 ${y+4} Q-175 ${y-6} -156 ${y-9}Z`,linear(p,-156,y,-235,y,"#ffce564e","#fa8a284f","#d94f2500"))}
  flightWing(p,a,true,flap)
  // Raptors hold their breast forward and talons tucked against the belly.
  const body="M-63 -63 C-39 -84 -13 -89 15 -83 Q36 -92 54 -110 C67 -124 89 -119 99 -105 Q105 -91 96 -84 C84 -78 83 -65 67 -54 Q40 -31 13 -30 Q-18 -31 -44 -43 L-68 -48Z"
  fill(p,body,radial(p,39,-87,115,"#ffedac","#ffc558","#d98b39","#b9542e","#85352a"),"#9d4f2d",.9)
  guardHairs(p,a,body,[-70,-124,175,101],833,2.7,"#8f382e52","#fff0ad70")
  fill(p,"M18 -72 Q50 -89 74 -91 Q84 -77 65 -57 Q41 -36 14 -32 Q31 -50 18 -72Z",radial(p,57,-71,52,"#fff1b0","#f5bf61","#d9783550"))
  for(let i=0;i<5;i++)quill(p,45+i*3,-86+i*3,19+i*5,-45+i*1.3,5.5,["#fff1a8","#fac05d","#d87836"],a.detail!==false)
  for(const x of [4,19]){
   fill(p,`M${x} -34 q-4 8 -14 9 q-6 1 -7 -3 l8 -3 q-6 1 -9 -2 q8 -3 13 -8Z`,linear(p,x,-42,x-12,-25,"#e1ac5a","#8d532d"),"#8a4f2c",.65)
   stroke(p,`M${x-16} -28 q-4 3 -4 6`,"#75452e",1)
  }
  flightWing(p,a,false,flap)
  // Narrow hooked beak, sharp brow and backward streaming crest.
  local(p,78,-103,()=>{
   for(let i=0;i<5;i++){
    const x=-11+i*5,ex=-51+i*8,ey=-19-i*5+Math.sin(t*2.6-i*.55)*4
    quill(p,x,-6,ex,ey,5.4,gold,a.detail!==false)
   }
   fill(p,"M-11 -15 Q9 -23 19 -11 Q28 -8 26 5 Q14 15 -2 10 Q-17 5 -11 -15Z",radial(p,9,-10,32,"#ffefad","#e9a74c","#b66230"))
   fill(p,"M19 -7 Q37 -13 47 -1 Q50 10 37 16 Q40 6 22 5Z",linear(p,20,-10,42,14,"#f8dd83","#c7933f","#7e542c"),"#8f6134",.85)
   stroke(p,"M22 2 Q36 -2 44 3","#8d5e2b",1)
   oval(p,29,-4,1.7,1,"#71482b")
   wildlifeEye(p,a,11,-6,4.6,"#e3bc56")
   stroke(p,"M2 -12 Q11 -19 19 -10","#8b462b",1.35)
   stroke(p,"M-10 -10 Q-6 -17 1 -17","#fff0b9a0",1.1)
  })
  // Sparse embers stream with the flight path; opacity remains gentle.
  if(a.detail!==false)for(let i=0;i<11;i++){
   const u=(t*.35+i*.091)%1,x=-85-i*12-u*22,y=-47+i*5+Math.sin(t+i)*9-u*14
   p.save();p.globalAlpha=.48*Math.sin(Math.PI*u);oval(p,x,y,1.5+u,1.8,"#ffba46");p.restore()
  }
 },1,1,pitch)
}

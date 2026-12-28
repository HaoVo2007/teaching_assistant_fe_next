import {guardHairs,anatomyShade,wildlifeEye} from "./field-detail"
import {type Pen,type AnimalPose,fill,stroke,linear,radial,local,oval,random} from "./rig"
import {type Palette,softLeg,paintLeg,softCoat,coatGlow,headFrame,legDebug} from "./soft-anatomy"
const c:Palette={highlight:"#626967",light:"#414b4b",mid:"#283234",shade:"#192327",deep:"#10181c",edge:"#172126",rim:"#889d99"}
const frontProfile={upper:11,knee:5.8,ankle:4.3,paw:9,reach:37,lift:14,bend:-7,toes:3,fur:true,natural:true}
const hindProfile={...frontProfile,upper:20,knee:7.5,bend:17}
const r=random(171),spots=Array.from({length:44},(_,i)=>({x:-85+i%11*14+r()*5,y:-113+Math.floor(i/11)*16+r()*5,s:2+r()*3,rot:r()*6}))
export function panther(p:Pen,a:AnimalPose){
 const t=a.time,rest=a.action==="rest"||a.action==="sleep",head=headFrame(85,-96,a.look*.10+(a.action==="alert"?-.15:0),.86),q=head.pt
 const hind=softLeg(a,-62,-62,0,hindProfile),front=softLeg(a,48,-65,.5,frontProfile),fh=softLeg(a,-47,-64,.5,hindProfile,true),ff=softLeg(a,61,-66,0,frontProfile,true)
 const bottom=rest?"C58 -64 33 -59 16 -63 Q-14 -50 -53 -56":`C70 -65 65 -65 ${front.start} ${front.curve} C18 -58 -19 -48 ${hind.start} ${hind.curve}`
 const d=`M-98 -91 C-96 -112 -75 -122 -53 -113 Q-12 ${-104-a.breath*2} 15 -115 C40 -127 62 -120 ${q(-13,-13)}
 C${q(-5,-25)} ${q(13,-26)} ${q(23,-17)} Q${q(34,-9)} ${q(34,1)}
 Q${q(48,7)} ${q(43,16)} Q${q(33,24)} ${q(18,21)} Q${q(1,24)} ${q(-7,15)}
 Q79 -73 71 -65 ${bottom} Q-98 -67 -98 -91Z`
 local(p,0,rest?48:0,()=>{
  const sway=Math.sin(t*1.6)*14
  fill(p,`M-86 -98 C-111 -104 -128 -72 -155 -73 C-179 -74 -184 ${-92+sway} -171 ${-110+sway} Q-162 ${-116+sway} -159 ${-108+sway}
  C-172 ${-90+sway} -162 -85 -149 -85 C-126 -89 -117 -116 -85 -109Z`,linear(p,-182,-109,-86,-72,c.light,c.mid,c.deep),c.edge,.8)
  if(!rest){paintLeg(p,fh,c);paintLeg(p,ff,c)}
  else for(const x of [-57,30,54])local(p,x,-49,()=>fill(p,"M-19 -16 Q-7 -30 7 -17 Q17 -8 26 -5 Q34 3 15 5 L-12 4 Q-24 0 -19 -16Z",linear(p,0,-30,0,4,c.light,c.mid,c.deep),c.edge,.7))
  local(p,head.x,head.y,()=>{for(const x of [-3,19])local(p,x,-18,()=>{
   fill(p,"M-8 5 C-14 -5 -11 -16 -3 -17 Q10 -17 10 -6 L6 5Z",radial(p,-4,-12,25,c.highlight,c.mid,c.deep),c.edge,.8)
   fill(p,"M-5 0 Q-9 -8 -2 -12 Q6 -12 5 -3Z","#4e5351")
  },1,1,Math.sin(t*2+x)*.1)},head.size,head.size,head.angle)
  softCoat(p,a,d,[-93,-127,222,129],c,93,"fur")
  if(!rest){paintLeg(p,hind,c,true);paintLeg(p,front,c,true)}
  coatGlow(p,d,-63,-100,40,42,c.highlight);coatGlow(p,d,40,-104,40,45,c.highlight)
  p.save();p.clip(new Path2D(d))
  for(const s of (a.detail===false?spots.filter((_,i)=>i%3===0):spots))local(p,s.x,s.y,()=>stroke(p,"M-5 0 Q-7 -5 -2 -6 M0 -6 Q6 -7 6 -2 M5 1 Q5 6 -1 5",c.deep+"68",1.3),s.s/5,.86,s.rot)
  p.restore()
  anatomyShade(p,d,"M-95 -107 Q-58 -124 -41 -94 Q-48 -70 -73 -57Z",-56,-88,41,c.deep+"88");anatomyShade(p,d,"M27 -121 Q58 -130 74 -100 L57 -62 Q41 -75 27 -121Z",51,-88,40,c.deep+"75");guardHairs(p,a,d,[-101,-129,224,131],456,2.8,c.deep+"65",c.rim+"38")
  stroke(p,"M-93 -103 Q-75 -121 -53 -113 Q-9 -104 15 -115",c.rim+"45",1.1)
  local(p,head.x,head.y,()=>{
   fill(p,"M0 -16 Q10 -26 24 -15 Q35 -7 32 4 Q27 16 11 17 Q-3 14 0 -16Z",radial(p,13,-13,40,c.highlight,c.light,c.mid,c.shade))
   fill(p,"M15 4 Q29 -3 42 7 Q47 12 36 18 Q23 23 10 18Z",radial(p,27,7,25,"#535c5c","#303c3e","#1b262b"))
   fill(p,"M33 3 Q43 1 45 8 Q42 14 34 13 L29 8Z","#18242d")
   stroke(p,"M33 4 Q39 2 43 6","#a3b5bc88",.9)
   wildlifeEye(p,a,19,-9,4.5,"#e1bb58");stroke(p,"M8 -16 Q18 -21 26 -13","#1d2b36",1.6)
   stroke(p,"M36 13 Q34 23 24 20 M36 18 Q41 22 44 16","#12212b",1.1)
   if(a.detail!==false)for(let i=0;i<4;i++){oval(p,19+i*4,12+i%2*4,.75,.65,"#142733");stroke(p,`M${20+i*2} ${13+i*2} Q${9-i*3} ${10+i*5} ${-3-i*3} ${12+i*5}`,"#d6e7e27b",.7)}
  },head.size,head.size,head.angle)
  if(!rest)legDebug(p,a,fh,ff,hind,front)
 })
}

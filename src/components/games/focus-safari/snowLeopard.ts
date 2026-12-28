import {guardHairs,anatomyShade,wildlifeEye} from "./field-detail"
import {type Pen,type AnimalPose,fill,stroke,linear,radial,local,oval,random} from "./rig"
import {type Palette,softLeg,paintLeg,softCoat,coatGlow,headFrame,legDebug} from "./soft-anatomy"
const c:Palette={highlight:"#f8f1de",light:"#ddd8c8",mid:"#c3c0b7",shade:"#a09d96",deep:"#777e7d",edge:"#8b8c83",rim:"#fff9e8"}
const frontProfile={upper:13,knee:7,ankle:6,paw:12,reach:34,lift:12,bend:-6,toes:3,fur:true,natural:true}
const hindProfile={...frontProfile,upper:21,knee:9,bend:15}
const r=random(99),spots=Array.from({length:42},(_,i)=>({x:-89+i%11*15+r()*7,y:-118+Math.floor(i/11)*15+r()*5,s:3.4+r()*2.5,angle:r()*6}))
function rosette(p:Pen,x:number,y:number,s:number,angle:number){
 local(p,x,y,()=>{
  fill(p,"M-5 -2 Q-3 -7 3 -5 Q7 -1 4 4 Q0 7 -5 2Z","#777c7360")
  for(const d of ["M-6 -1 Q-8 -5 -3 -6 Q-1 -5 -3 -3 Q-6 -3 -6 -1Z","M1 -6 Q7 -6 7 -1 Q4 1 3 -3Z","M6 1 Q7 6 2 6 Q0 4 3 2Z","M-1 6 Q-6 6 -6 1 Q-3 0 -2 3Z"])fill(p,d,"#454b49aa")
 },s/6,1,angle)
}
export function snowLeopard(p:Pen,a:AnimalPose){
 const t=a.time,rest=a.action==="rest"||a.action==="sleep",head=headFrame(79,-96,a.look*.085,.91),q=head.pt
 const hind=softLeg(a,-60,-62,0,hindProfile),front=softLeg(a,46,-65,.5,frontProfile),fh=softLeg(a,-45,-65,.5,hindProfile,true),ff=softLeg(a,59,-67,0,frontProfile,true)
 const bottom=rest?"C59 -63 35 -59 16 -63 Q-12 -49 -54 -54":`C70 -65 64 -65 ${front.start} ${front.curve} C13 -59 -15 -48 ${hind.start} ${hind.curve}`
 const d=`M-96 -88 C-95 -111 -71 -124 -47 -116 Q-15 ${-107-a.breath*2} 13 -115 C41 -129 61 -120 ${q(-16,-15)}
 C${q(-11,-28)} ${q(11,-30)} ${q(26,-18)} Q${q(39,-9)} ${q(39,3)}
 Q${q(48,11)} ${q(38,21)} Q${q(28,30)} ${q(13,25)} Q${q(0,27)} ${q(-9,18)}
 Q76 -72 69 -65 ${bottom} Q-96 -65 -96 -88Z`
 local(p,0,rest?47:0,()=>{
  // Long, plush tail with broad organic rings and gently flexing end.
  const sway=Math.sin(t*1.7)*11,tail=`M-86 -95 C-116 -108 -131 -62 -160 -65 C-192 -67 -193 ${-92+sway} -180 ${-112+sway}
  Q-165 ${-126+sway} -157 ${-113+sway} Q-152 ${-104+sway} -165 ${-100+sway} C-176 ${-85+sway} -166 -80 -154 -84 C-129 -92 -114 -125 -86 -112Z`
  fill(p,tail,linear(p,-188,-116,-86,-64,c.highlight,c.mid,c.shade,c.deep),c.edge,.8)
  p.save();p.clip(new Path2D(tail))
  for(let i=0;i<8;i++)fill(p,`M${-190+i*14} -135 Q${-176+i*14} -108 ${-194+i*14} -61 L${-185+i*14} -58 Q${-165+i*14} -106 ${-179+i*14} -135Z`,"#596975")
  p.restore()
  if(!rest){paintLeg(p,fh,c);paintLeg(p,ff,c)}
  else for(const x of [-56,28,51])local(p,x,-49,()=>fill(p,"M-20 -14 Q-11 -30 7 -16 Q17 -8 27 -4 Q34 4 13 5 L-13 4 Q-25 1 -20 -14Z",linear(p,0,-27,0,5,c.highlight,c.mid,c.shade),c.edge,.8))
  local(p,head.x,head.y,()=>{for(const x of [-5,22])local(p,x,-21,()=>{
   fill(p,"M-10 6 C-15 -7 -10 -16 1 -17 Q14 -16 12 -5 L8 6Z",radial(p,-2,-12,27,c.highlight,c.mid,c.shade),c.edge,.85)
   fill(p,"M-6 1 Q-12 -10 -1 -15 Q11 -14 7 -2Z","#a0a5a9")
  },1,1,Math.sin(t*2+x)*.09)},head.size,head.size,head.angle)
  softCoat(p,a,d,[-97,-128,228,130],c,99,"fur")
  if(!rest){paintLeg(p,hind,c,true);paintLeg(p,front,c,true)}
  coatGlow(p,d,-54,-98,41,45,c.highlight);coatGlow(p,d,43,-106,45,42,c.highlight)
  p.save();p.clip(new Path2D(d));for(const v of (a.detail===false?spots.filter((_,i)=>i%2===0):spots))rosette(p,v.x,v.y,v.s,v.angle);p.restore()
  if(!rest)for(const l of [hind,front]){p.save();p.clip(new Path2D(l.d));for(let i=0;i<7;i++)oval(p,l.x+(l.ex-l.x)*i/7+(i%2?2:-3),l.y+9+i*7,2.8,1.8,"#646964ae");p.restore()}
  anatomyShade(p,d,"M-94 -110 Q-56 -125 -39 -94 Q-45 -71 -68 -63Z",-58,-84,35,c.deep+"50");guardHairs(p,a,d,[-98,-129,228,130],737,2.5,c.deep+"58",c.rim+"70")
  local(p,head.x,head.y,()=>{
   fill(p,"M-9 -16 Q-5 -29 13 -26 Q34 -25 39 -9 Q42 6 32 17 Q13 27 -3 14Z",radial(p,12,-17,45,c.highlight,c.light,c.mid,c.shade))
   for(const [x,y] of [[-3,-16],[8,-22],[19,-23],[30,-15],[-2,-5],[5,7]])oval(p,x,y,2.6,1.85,"#566672")
   fill(p,"M13 4 Q27 -3 39 5 Q47 12 35 20 Q19 26 7 18Z",radial(p,25,9,31,"#fff9ed","#e8e8e0","#b6c3c7"))
   wildlifeEye(p,a,20,-8,4.7,"#9ebfc2");fill(p,"M32 3 Q44 0 46 8 L38 14 29 9Z",radial(p,36,4,11,"#c69da2","#8b6b75","#695563"))
   stroke(p,"M37 13 Q34 23 23 20 M37 18 Q43 22 46 15","#586a74",1.15)
   if(a.detail!==false)for(let i=0;i<4;i++){oval(p,16+i*4,12+i%2*4,.85,.65,"#7b8c92");stroke(p,`M${18+i*2} ${13+i*2} Q${3-i*2} ${10+i*6} ${-8-i*3} ${12+i*5}`,"#f8f9ecbc",.65)}
  },head.size,head.size,head.angle)
  stroke(p,"M-85 -98 Q-70 -119 -43 -112 Q-10 -105 12 -115","#fffdf0a0",1.4)
  if(!rest)legDebug(p,a,fh,ff,hind,front)
 })
}

import {type Pen,type AnimalPose,fill,stroke,linear,radial,local,eye,oval} from "./rig"
import {type Palette,softLeg,paintLeg,softCoat,coatGlow,headFrame,legDebug} from "./soft-anatomy"
const c:Palette={highlight:"#f6d7a6",light:"#ddb47c",mid:"#c3955d",shade:"#a57748",deep:"#795535",edge:"#987044",rim:"#ffebc2"}
const profile={upper:12,knee:6,ankle:4.5,paw:10,reach:41,lift:13,bend:11,toes:2,fur:true}
export function camel(p:Pen,a:AnimalPose){
 const t=a.time,b=a.bend,head=headFrame(74+45*b,-227+126*b,b*.65+a.look*.08),q=head.pt
 const hind=softLeg(a,-59,-99,0,profile),front=softLeg(a,43,-102,.5,{...profile,bend:-5}),fh=softLeg(a,-44,-102,.5,profile,true),ff=softLeg(a,55,-103,0,{...profile,bend:-5},true)
 const d=`M-79 -123 C-86 -145 -60 -148 -48 -165 C-36 ${-196-a.breath*1.5} -16 ${-206-a.breath*1.5} 1 -181
 C13 -161 22 -144 39 -151 C53 -171 61 -197 ${q(-10,7)}
 C${q(-17,-8)} ${q(-3,-22)} ${q(14,-14)} Q${q(25,-7)} ${q(36,-3)}
 Q${q(49,3)} ${q(43,15)} Q${q(32,23)} ${q(20,16)} Q${q(8,15)} ${q(4,11)}
 C${head.x-1} ${head.y+45-b*8} ${76+b*16} ${-156+b*26} 66 -128
 Q59 -113 ${front.start} ${front.curve} C13 -86 -23 -81 ${hind.start} ${hind.curve} Q-78 -107 -79 -123Z`
 const sway=Math.sin(t*2)*7
 fill(p,`M-78 -139 Q-99 -122 ${-93+sway} -86 Q${-100+sway} -73 ${-97+sway} -85 Q-93 -116 -75 -132Z`,linear(p,-94,-138,-80,-80,c.mid,c.deep))
 fill(p,`M${-93+sway} -89 q-12 7 -6 17 q12 -4 6 -17Z`,c.deep)
 paintLeg(p,fh,c);paintLeg(p,ff,c)
 local(p,head.x,head.y,()=>{for(const x of [-8,6])local(p,x,-13,()=>{
  fill(p,"M-5 4 C-14 -9 -9 -20 0 -20 Q9 -19 7 -5 L4 5Z",radial(p,-3,-13,20,c.light,c.mid,c.shade),c.edge,.8)
  fill(p,"M-3 -14 Q-8 -8 1 -1Z","#9a745c")
 },1,1,Math.sin(t*2+x)*.10)},1,1,head.angle)
 softCoat(p,a,d,[-89,-251,250,253],c,219,"fur")
 paintLeg(p,hind,c,true);paintLeg(p,front,c,true)
 coatGlow(p,d,-18,-169,48,52,c.highlight);coatGlow(p,d,-58,-125,34,42,c.light)
 stroke(p,"M-66 -143 C-48 -157 -34 -199 -16 -193 Q-1 -192 10 -170",c.rim+"a0",1.8)
 stroke(p,"M-48 -140 Q-31 -130 -43 -107 M37 -129 Q49 -121 48 -109",c.deep+"58",1.1)
 local(p,head.x,head.y,()=>{
  fill(p,"M19 -1 Q35 -7 43 1 Q50 12 37 19 Q21 18 17 10Z",radial(p,32,4,25,"#e9d1a9","#c4a17a","#9c7654"))
  oval(p,39,4,3,1.6,"#624830");eye(p,14,-7,4.8,a,"#a77943")
  stroke(p,"M5 -14 Q14 -19 21 -13 M30 15 Q39 21 44 13","#79573a",1.1)
  if(a.detail!==false)stroke(p,"M7 -12 l-3 -2 M9 -14 l-2 -3","#6c4f36",.9)
 },1,1,head.angle)
 legDebug(p,a,fh,ff,hind,front)
}

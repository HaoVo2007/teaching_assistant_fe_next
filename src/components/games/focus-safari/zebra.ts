import {type Pen,type AnimalPose,fill,stroke,linear,radial,local,eye,oval,groundRing} from "./rig"
import {type Palette,softLeg,paintLeg,softCoat,coatGlow,headFrame,legDebug} from "./soft-anatomy"
const black:Palette={highlight:"#fffdf0",light:"#e8e7de",mid:"#d2d7d2",shade:"#a4b2b2",deep:"#7b9193",edge:"#737e7d",rim:"#ffffff"}
const honey:Palette={highlight:"#fff5d7",light:"#f2e0b7",mid:"#e2c99b",shade:"#c7a576",deep:"#a88b6a",edge:"#b39876",rim:"#fff8e3"}
const profile={upper:10,knee:4.8,ankle:3.8,paw:6,reach:32,lift:13,bend:7,toes:2,hoof:true}
const flank=["M-71 -118 Q-50 -111 -51 -96 Q-48 -83 -62 -69 L-48 -62 Q-35 -84 -44 -111Z","M-51 -121 Q-31 -110 -33 -94 Q-43 -76 -28 -60 L-17 -60 Q-29 -79 -20 -94 Q-15 -110 -39 -122Z","M-21 -122 Q0 -110 -6 -96 Q-15 -80 -7 -59 L3 -63 Q-2 -80 8 -96 Q14 -112 -8 -123Z","M9 -124 Q28 -112 20 -97 Q11 -83 19 -64 L30 -67 Q24 -82 36 -99 Q44 -116 22 -125Z","M27 -116 Q42 -111 40 -99 Q35 -87 38 -71 L45 -69 Q44 -86 48 -98 Q50 -110 42 -115Z","M-58 -85 Q-46 -90 -36 -84 Q-50 -84 -57 -77Z","M-18 -84 Q-6 -91 3 -87 Q-9 -83 -15 -76Z"]
export function zebra(p:Pen,a:AnimalPose,golden=false){
 const c=golden?honey:black,t=a.time,b=a.bend,dark=golden?"#b1844a":"#3a4850",light=golden?"#c59b61":"#535f65"
 const head=headFrame(61+47*b,-151+101*b,.15+b*.81+a.look*.07),q=head.pt
 const hind=softLeg(a,-49,-71,0,{...profile,hoofColor:dark}),front=softLeg(a,41,-73,.5,{...profile,bend:-3,hoofColor:dark})
 const fh=softLeg(a,-37,-74,.5,profile,true),ff=softLeg(a,53,-76,0,{...profile,bend:-3},true)
 // The dorsal edge and throat are two coupled cubic curves. The neck is
 // broad at the shoulder, tapered at the poll, and follows the skull when grazing.
 type Point={x:number;y:number}
 const point=(v:string):Point=>{const [x,y]=v.split(" ").map(Number);return {x,y}}
 const back:Point[]=[{x:16,y:-114},{x:29+9*b,y:-124},{x:36+39*b,y:-155+63*b},point(q(-16,6))]
 const throat:Point[]=[{x:57,y:-84},{x:69-5*b,y:-100+8*b},{x:67+6*b,y:-123+56*b},point(q(8,18))]
 const evalCurve=(c:Point[],u:number):Point=>{const v=1-u;return {x:v*v*v*c[0].x+3*v*v*u*c[1].x+3*v*u*u*c[2].x+u*u*u*c[3].x,y:v*v*v*c[0].y+3*v*v*u*c[1].y+3*v*u*u*c[2].y+u*u*u*c[3].y}}
 const pt=(v:Point)=>`${v.x} ${v.y}`,mix=(a:Point,z:Point,t:number)=>({x:a.x+(z.x-a.x)*t,y:a.y+(z.y-a.y)*t})
 const d=`M-68 -86 C-72 -106 -51 -119 -29 -113 Q-3 ${-109-a.breath*2} ${pt(back[0])} C${pt(back[1])} ${pt(back[2])} ${pt(back[3])}
 C${q(-19,-9)} ${q(-6,-22)} ${q(12,-17)} Q${q(25,-9)} ${q(28,0)}
 C${q(33,6)} ${q(48,6)} ${q(49,15)} Q${q(44,29)} ${q(28,22)} Q${q(17,21)} ${pt(throat[3])}
 C${pt(throat[2])} ${pt(throat[1])} ${pt(throat[0])} Q57 -78 ${front.start} ${front.curve} C13 -57 -18 -58 ${hind.start} ${hind.curve} Q-70 -72 -68 -86Z`
 const sway=Math.sin(t*1.8)*9
 fill(p,`M-66 -98 C-90 -92 -79 -62 ${-84+sway} -50 Q${-89+sway} -42 ${-90+sway} -49 C-82 -72 -94 -94 -67 -104Z`,linear(p,-85,-100,-66,-45,c.mid,c.shade,c.deep))
 fill(p,`M${-84+sway} -54 q-12 5 -5 17 q10 -4 5 -17Z`,dark)
 const stripes=(l:typeof fh)=>{
  p.save();p.clip(new Path2D(l.d))
  for(let i=0;i<4;i++){const y=l.y+(i+1)*(-l.y)/5,x=l.x+(l.ex-l.x)*(i+1)/5
   fill(p,`M${x-14} ${y-4} Q${x} ${y+3} ${x+13} ${y-5} L${x+13} ${y+1} Q${x} ${y+8} ${x-14} ${y+2}Z`,dark)}
  p.restore()
 }
 paintLeg(p,fh,c);stripes(fh);paintLeg(p,ff,c);stripes(ff)
 // The mane hugs the dorsal curve, not a detached dark triangular block.
 const mane=Array.from({length:11},(_,i)=>{
  const u=i/10,v=evalCurve(back,u),w=evalCurve(throat,u),dx=v.x-w.x,dy=v.y-w.y,len=Math.hypot(dx,dy)||1
  const h=(4+Math.sin(u*Math.PI)*6)*(.60+u*.40)
  return {base:v,tip:{x:v.x+dx/len*h-.8*Math.sin(t*2+i),y:v.y+dy/len*h}}
 })
 const manePath=`M${pt(mane[0].base)} ${mane.map((v,i)=>`Q${pt(v.tip)} ${pt(i===10?v.tip:mix(v.tip,mane[i+1].tip,.5))}`).join(" ")} L${pt(mane[10].base)} C${pt(back[2])} ${pt(back[1])} ${pt(back[0])}Z`
 fill(p,manePath,linear(p,24,-160,44,-105,light,dark),dark,.65)
 if(a.detail!==false)for(let i=1;i<10;i++)stroke(p,`M${pt(mane[i].base)} Q${pt(mix(mane[i].base,mane[i].tip,.6))} ${pt(mane[i].tip)}`,golden?"#f6d39d70":"#91a1a170",.9)
 local(p,head.x,head.y,()=>{
  for(const [x,y,r] of [[-7,-13,-.18],[10,-12,.23]])local(p,x,y,()=>{
   fill(p,"M-5 4 C-14 -12 -10 -26 -2 -27 Q8 -20 7 -5 L3 6Z",linear(p,-7,-26,4,5,c.highlight,c.mid,c.shade),c.edge,.75)
   fill(p,"M-3 -21 Q-8 -14 -1 -3 L3 -6Z",golden?"#b9997f":"#a2a1a0")
  },1,1,r+Math.sin(t*2.3+x)*.10)
 },1,1,head.angle)
 softCoat(p,a,d,[-72,-183,211,185],c,220,"fur")
 paintLeg(p,hind,c,true);paintLeg(p,front,c,true)
 coatGlow(p,d,-47,-103,33,37,c.highlight);coatGlow(p,d,35,-111,37,38,c.highlight)
 p.save();p.clip(new Path2D(d));fill(p,`M${pt(back[0])} C${pt(back[1])} ${pt(back[2])} ${pt(back[3])} L${pt(throat[3])} C${pt(throat[2])} ${pt(throat[1])} ${pt(throat[0])}Z`,radial(p,48,-119,47,c.highlight+"75",c.highlight+"00"));p.restore()
 p.save();p.clip(new Path2D(d))
 for(const mark of flank)fill(p,mark,linear(p,0,-126,0,-60,light,dark,light))
 // Three widely spaced oblique bands: each follows the actual neck
 // cross-section, narrowing toward the throat and separating from the flank.
 for(const [u,width] of [[.33,.053],[.59,.046],[.82,.037]]){
  const a0=evalCurve(back,u-width),a1=evalCurve(back,u+width),z0=evalCurve(throat,u-width*.38),z1=evalCurve(throat,u+width*.45)
  const c0=mix(a0,z0,.48),c1=mix(a1,z1,.52),tip=mix(z0,z1,.5)
  fill(p,`M${pt(a0)} C${pt(mix(a0,c0,.57))} ${pt({x:c0.x-3,y:c0.y+2})} ${pt(z0)} Q${pt(tip)} ${pt(z1)} C${pt({x:c1.x-3,y:c1.y+2})} ${pt(mix(c1,a1,.56))} ${pt(a1)}Z`,linear(p,a0.x,a0.y,tip.x,tip.y,light,dark))
 }
 p.restore()
 stripes(hind);stripes(front)
 stroke(p,"M-61 -98 Q-44 -114 -28 -111 Q-7 -108 16 -114",c.rim+"a0",1.4)
 local(p,head.x,head.y,()=>{
  p.save();p.clip(new Path2D("M-16 6 C-19 -9 -6 -22 12 -17 Q25 -9 28 0 C33 6 48 6 49 15 Q44 29 28 22 Q17 21 8 18 Q-4 10 -16 6Z"))
  for(const mark of ["M-10 -20 Q-3 -12 -3 12 L-7 15 Q-12 -1 -15 -17Z","M5 -19 Q12 -6 15 18 L19 20 Q20 -1 11 -20Z","M24 -11 Q28 3 35 20 L42 22 Q35 4 31 -7Z"])fill(p,mark,dark)
  p.restore()
  fill(p,"M28 4 Q44 2 49 12 Q53 23 39 25 Q24 24 23 15Z",radial(p,39,8,20,golden?"#dec29a":"#a9b6b5",golden?"#b59875":"#74858a",golden?"#967354":"#4b5c63"))
  oval(p,43,13,3,1.5,golden?"#6d503d":"#35454b");eye(p,16,-7,4.6,a,golden?"#c59c53":"#b18b4b")
  stroke(p,`M9 -14 Q16 -18 23 -11 M32 20 Q40 23 46 19`,dark,1.1)
  if(a.detail!==false)for(let i=0;i<4;i++)oval(p,32+i*2,17+i%2,.65,.65,dark)
  if(a.action==="drink")groundRing(p,44,26,t)
 },1,1,head.angle)
 legDebug(p,a,fh,ff,hind,front)
}
export const goldenZebra=(p:Pen,a:AnimalPose)=>zebra(p,a,true)

import {type Pen,type AnimalPose,fill,stroke,linear,radial,local,eye,oval,random,groundRing,organicPath} from "./rig"
import {type Palette,softLeg,paintLeg,softCoat,coatGlow,headFrame,legDebug} from "./soft-anatomy"
const c:Palette={highlight:"#ffe2a6",light:"#edc37e",mid:"#d8a35b",shade:"#b8854c",deep:"#96643d",edge:"#a67b49",rim:"#fff2c4"}
const profile={upper:9,knee:4.8,ankle:3.5,paw:6,reach:42,lift:18,bend:8,toes:2,hoof:true}
const rng=random(832)
const spots=Array.from({length:44},(_,i)=>{
 const x=-60+i%11*11+(rng()-.5)*5,y=-151+Math.floor(i/11)*14+(rng()-.5)*5,rx=4+rng()*3,ry=5+rng()*3
 return Array.from({length:6},(_,j)=>({x:x+Math.cos(j*Math.PI/3+i)*rx*(.85+rng()*.3),y:y+Math.sin(j*Math.PI/3+i)*ry*(.85+rng()*.3)}))
})
export function giraffe(p:Pen,a:AnimalPose){
 const t=a.time,drink=a.action==="drink"?a.bend:0,eat=a.action==="eat"?a.bend:0
 const head=headFrame(27+drink*99+eat*14,-248+drink*190+eat*4,drink*.70-eat*.12+a.look*.08),q=head.pt
 const hind=softLeg(a,-48,-119,0,profile),front=softLeg(a,37,-126,.5,{...profile,bend:-4},false,0,drink*32)
 const fh=softLeg(a,-36,-120,.5,profile,true),ff=softLeg(a,47,-129,0,{...profile,bend:-4},true,0,-drink*23)
 const x1=23+drink*28,y1=-181+drink*26,x2=head.x-19+drink*5,y2=head.y+28-drink*69
 const d=`M-61 -128 C-64 -146 -44 -157 -23 -151 Q-2 ${-146-a.breath*2} 18 -154
 C${x1} ${y1} ${x2} ${y2} ${q(-11,9)}
 C${q(-17,-5)} ${q(-8,-20)} ${q(11,-15)} Q${q(25,-10)} ${q(29,2)}
 Q${q(48,8)} ${q(46,19)} Q${q(35,27)} ${q(22,19)} Q${q(10,16)} ${q(4,13)}
 C${head.x+17-drink*23} ${head.y+40-drink*20} ${57-drink*8} ${-172+drink*61} ${55-drink*8} ${-144+drink*25}
 Q53 -132 ${front.start} ${front.curve} C9 -105 -17 -105 ${hind.start} ${hind.curve} Q-66 -113 -61 -128Z`
 const sway=Math.sin(t*1.8)*7
 fill(p,`M-59 -140 C-78 -128 -68 -91 ${-79+sway} -77 Q${-88+sway} -65 ${-84+sway} -82 C-72 -99 -85 -133 -58 -145Z`,linear(p,-78,-140,-60,-75,c.mid,c.shade,c.deep))
 fill(p,`M${-79+sway} -81 q-11 6 -6 16 q12 -5 7 -16Z`,"#855438")
 paintLeg(p,fh,c);paintLeg(p,ff,c)
 fill(p,`M15 -154 C${x1-9} ${y1} ${x2-7} ${y2} ${q(-17,5)} L${q(-9,-1)} C${x2} ${y2} ${x1} ${y1+7} 23 -151Z`,linear(p,12,-240,50,-150,"#b37948","#835037"),"#895838",.65)
 local(p,head.x,head.y,()=>{
  for(const [x,y,rot] of [[-5,-11,-.25],[9,-13,.23]])local(p,x,y,()=>{fill(p,"M-3 2 Q-6 -13 -3 -23 Q0 -28 4 -23 L4 2Z",linear(p,-5,-24,4,3,"#8d5a39","#d6aa69",c.light),c.edge,.7);oval(p,0,-24,4,3.7,"#835435")},1,1,rot)
  for(const [x,y,rot] of [[-9,-7,-.12],[13,-6,.16]])local(p,x,y,()=>{
   fill(p,"M4 4 C-9 0 -24 -12 -19 -18 Q-2 -20 5 -6Z",linear(p,-18,-19,4,4,c.highlight,c.mid,c.shade),c.edge,.8)
   fill(p,"M-15 -14 Q-6 -13 0 -3 Q-11 -7 -15 -14Z","#bb8b6b")
  },x>0?-1:1,1,rot+Math.sin(t*2+x)*.10)
 },1,1,head.angle)
 softCoat(p,a,d,[-66,-280,260,282],c,351,"fur")
 paintLeg(p,hind,c,true);paintLeg(p,front,c,true)
 coatGlow(p,d,-40,-136,35,39,c.highlight);coatGlow(p,d,34,-144,32,44,c.highlight)
 p.save();p.clip(new Path2D(d))
 for(const pts of spots)fill(p,organicPath(pts,.12),linear(p,0,-160,0,-108,"#b67942","#975d37"))
 // Neck spot pattern travels along the curved spine instead of staying fixed in world coordinates.
 const topEnd=q(-11,9).split(" ").map(Number),lowerEnd=q(4,13).split(" ").map(Number)
 const cubic=(v:number,u:number,p0:number,p1:number,p2:number,p3:number)=>v*v*v*p0+3*v*v*u*p1+3*v*u*u*p2+u*u*u*p3
 for(let i=0;i<10;i++){
  const u=(i+1)/11,v=1-u
  const tx=cubic(v,u,18,x1,x2,topEnd[0]),ty=cubic(v,u,-154,y1,y2,topEnd[1])
  const bx=cubic(v,u,55-drink*8,57-drink*8,head.x+17-drink*23,lowerEnd[0]),by=cubic(v,u,-144+drink*25,-172+drink*61,head.y+40-drink*20,lowerEnd[1])
  for(const side of [.27,.73])local(p,tx+(bx-tx)*side,ty+(by-ty)*side,()=>fill(p,"M-5 -6 Q-1 -9 4 -6 L6 1 Q4 7 -2 8 L-6 2Z","#a86c3e"),1-u*.26,1-u*.15,drink*.65)
 }
 for(const l of [fh,ff,hind,front])for(let i=0;i<4;i++){
  const u=(i+1)/5,x=l.x+(l.ex-l.x)*u,y=l.y+(-l.y)*u
  fill(p,`M${x-5} ${y-5} q6 -5 10 0 l-1 8 q-4 4 -9 -1Z`,"#b27b46")
 }
 p.restore()
 stroke(p,"M-55 -141 Q-43 -155 -23 -148 Q-5 -145 14 -152",c.rim+"a5",1.5)
 local(p,head.x,head.y,()=>{
  fill(p,"M29 5 Q43 4 48 13 Q51 25 36 25 Q24 22 23 16Z",radial(p,35,11,18,"#efcc98","#c49a77","#a98063"))
  fill(p,"M-9 -10 Q-2 -16 4 -9 L6 -2 Q-3 3 -8 -3Z","#ad7647")
  fill(p,"M14 -14 Q23 -12 25 -3 L17 0 10 -7Z","#a97242")
  eye(p,16,-5,4.6,a,"#a97842");oval(p,40,14,2.7,1.4,"#634a3a")
  stroke(p,"M9 -12 Q16 -17 23 -11 M30 21 Q39 25 45 20","#8b653e",1)
  if(drink>.6)groundRing(p,40,24,t)
 },1,1,head.angle)
 legDebug(p,a,fh,ff,hind,front)
}

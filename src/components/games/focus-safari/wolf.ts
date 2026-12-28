import {guardHairs,anatomyShade,wildlifeEye} from "./field-detail"
import {type Pen,type AnimalPose,fill,stroke,linear,radial,local,oval} from "./rig"
import {type Palette,softLeg,paintLeg,softCoat,coatGlow,headFrame,legDebug} from "./soft-anatomy"
const c:Palette={highlight:"#d6ccaf",light:"#b3ac96",mid:"#888a80",shade:"#666e66",deep:"#414c48",edge:"#586259",rim:"#e9dfc6"}
const frontProfile={upper:9,knee:4.8,ankle:3.5,paw:7.8,reach:38,lift:13,bend:-5,toes:3,fur:true,natural:true}
const hindProfile={...frontProfile,upper:15,knee:6,bend:15}
export function wolf(p:Pen,a:AnimalPose){
 const t=a.time,howl=a.action==="howl",rest=a.action==="rest",head=headFrame(69+(howl?3:0),-132-(howl?6:0),howl?-.85:a.look*.08,.85),q=head.pt
 const hind=softLeg(a,-54,-74,0,hindProfile),front=softLeg(a,43,-80,.5,frontProfile),fh=softLeg(a,-42,-75,.5,hindProfile,true),ff=softLeg(a,55,-82,0,frontProfile,true)
 const bottom=rest?"C52 -74 35 -66 17 -69 Q-17 -58 -48 -69":`C64 -85 60 -81 ${front.start} ${front.curve} C9 -65 -19 -61 ${hind.start} ${hind.curve}`
 const d=`M-77 -98 C-84 -118 -65 -131 -45 -126 Q-19 ${-121-a.breath*2} 0 -130 Q20 -145 40 -143 Q50 -143 ${q(-13,-13)}
 C${q(-3,-25)} ${q(15,-23)} ${q(27,-12)} Q${q(39,-5)} ${q(58,1)}
 Q${q(67,11)} ${q(55,17)} Q${q(38,18)} ${q(27,24)} Q${q(11,28)} ${q(-2,19)}
 Q69 -91 62 -83 ${bottom} Q-77 -80 -77 -98Z`
 local(p,0,rest?58:0,()=>{
  local(p,-72,-109,()=>{
   const tail="M7 -9 C-17 -13 -28 2 -44 23 L-57 34 L-52 34 L-68 46 L-62 45 L-74 52 Q-60 56 -47 49 L-43 51 Q-24 40 -16 24 Q0 13 7 6Z"
   fill(p,tail,radial(p,-34,6,62,c.highlight,c.mid,c.shade,c.deep),c.edge,.8)
   fill(p,"M-44 23 L-57 34 L-52 34 L-68 46 L-62 45 L-74 52 Q-60 56 -47 49 L-43 51 Q-34 42 -33 36Z",linear(p,-63,23,-49,43,c.shade,c.deep))
   stroke(p,"M-8 -5 Q-40 6 -56 42",c.rim+"67",1.4)
  },1,1,Math.sin(t*1.6)*.18)
  if(!rest){paintLeg(p,fh,c);paintLeg(p,ff,c)}
  else for(const x of [-50,31,48])local(p,x,-63,()=>fill(p,"M-17 -17 Q-7 -29 9 -14 Q17 -6 25 -4 Q30 5 12 6 L-11 5 Q-22 0 -17 -17Z",linear(p,0,-27,0,6,c.light,c.mid,c.deep),c.edge,.7))
  local(p,head.x,head.y,()=>{for(const [x,y] of [[-6,-15],[16,-17]])local(p,x,y,()=>{
   fill(p,"M-8 8 Q-15 -13 -7 -27 Q5 -22 11 2Z",linear(p,-8,-34,8,6,c.highlight,c.shade,c.deep),c.edge,.85)
   fill(p,"M-5 -20 Q1 -12 4 -2 L-3 2Z","#947f7d")
  },1,1,Math.sin(t*2+x)*.08)},head.size,head.size,head.angle)
  softCoat(p,a,d,[-82,-151,214,153],c,311,"fur")
  if(!rest){paintLeg(p,hind,c,true);paintLeg(p,front,c,true)}
  // Dark saddle and pale throat follow the natural flow of the coat.
  p.save();p.clip(new Path2D(d))
  fill(p,"M-74 -119 Q-47 -135 -24 -125 Q2 -125 36 -144 Q24 -119 12 -105 Q-22 -103 -49 -89Z",linear(p,0,-141,0,-90,"#4f5853","#777a6c","#899b9b00"))
  fill(p,"M33 -134 Q61 -127 78 -92 Q76 -83 59 -73 Q38 -79 31 -95 Q21 -112 33 -134Z",radial(p,47,-113,38,"#e6d9b9","#bdb8a1","#8c9c9e00"))
  p.restore()
  coatGlow(p,d,-45,-110,34,41,c.highlight);anatomyShade(p,d,"M-75 -117 Q-47 -134 -35 -109 Q-38 -85 -60 -71Z",-49,-96,34,c.deep+"80");guardHairs(p,a,d,[-84,-153,216,155],883,2.28,c.deep+"60",c.rim+"75")
  stroke(p,"M-71 -113 Q-58 -129 -44 -122 Q-13 -119 4 -131",c.rim+"92",1.55)
  local(p,head.x,head.y,()=>{
   fill(p,"M3 3 Q25 -1 37 6 L57 8 Q62 15 48 16 Q32 17 25 21 Q10 24 0 18Z",radial(p,26,7,35,"#e8e2cb","#c5cdc4","#95a6a7"))
   if(howl)fill(p,"M29 13 Q44 19 60 12 Q50 31 31 22Z",linear(p,0,13,0,29,"#433c42","#79606a"),c.edge,.7)
   else stroke(p,"M34 17 Q48 22 58 14","#485e67",1.1)
   fill(p,"M53 0 Q65 -1 64 8 L58 13 50 7Z",radial(p,59,3,10,"#70858c","#354b56","#263941"))
   wildlifeEye(p,a,19,-8,4.4,"#d8b367");stroke(p,"M10 -15 Q20 -21 29 -12","#455b62",1.45)
   oval(p,58,2,1.8,1,"#bac5bd")
  },head.size,head.size,head.angle)
  if(!rest)legDebug(p,a,fh,ff,hind,front)
 })
}

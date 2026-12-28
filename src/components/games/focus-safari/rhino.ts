import {type Pen,type AnimalPose,fill,stroke,linear,radial,local,eye,oval} from "./rig"
import {type Palette,softLeg,paintLeg,softCoat,coatGlow,legDebug} from "./soft-anatomy"
const c:Palette={highlight:"#ded9c9",light:"#bbb9ae",mid:"#a5a59a",shade:"#828e88",deep:"#5e7169",edge:"#67776d",rim:"#f5e8cb"}
const profile={upper:16,knee:11,ankle:10,paw:13,reach:28,lift:8,bend:3,toes:3}
export function rhino(p:Pen,a:AnimalPose){
 const t=a.time,b=a.bend,breath=a.breath*.8
 const hind=softLeg(a,-58,-60,0,profile),front=softLeg(a,48,-62,.5,{...profile,bend:-2})
 const fh=softLeg(a,-42,-61,.5,profile,true),ff=softLeg(a,62,-66,0,profile,true)
 const h=8*b
 const d=`M-96 -91 C-92 -122 -64 ${-132+breath} -37 -129
 C-11 -129 4 -130 25 -141 C54 -153 78 -135 87 -115
 C93 -106 103 ${-100+h} 114 ${-87+h} Q125 ${-75+h} 142 ${-70+h}
 C157 ${-67+h} 158 ${-52+h} 144 ${-48+h} Q122 ${-38+h} 101 ${-57+h}
 C81 -61 71 -69 ${front.start} ${front.curve}
 C18 -45 -16 -42 ${hind.start} ${hind.curve} C-91 -63 -100 -74 -96 -91Z`
 const sway=Math.sin(t*2)*6
 fill(p,`M-94 -105 C-114 -94 -109 -76 ${-115+sway} -59 Q${-120+sway} -53 ${-117+sway} -45 C-106 -54 -111 -60 -110 -68 C-105 -81 -111 -92 -93 -99Z`,linear(p,-110,-105,-96,-45,c.mid,c.shade,c.deep))
 paintLeg(p,fh,c);paintLeg(p,ff,c)
 local(p,79,-119+h*.4,()=>fill(p,"M-6 8 C-16 -11 -11 -30 -2 -32 Q9 -33 12 -18 Q12 -3 4 9Z",radial(p,-2,-19,32,c.highlight,c.mid,c.shade),c.edge,.8),1,1,-.17+Math.sin(t*2)*.07)
 softCoat(p,a,d,[-99,-146,258,148],c,411,"hide")
 paintLeg(p,hind,c,true);paintLeg(p,front,c,true)
 coatGlow(p,d,-59,-107,47,49,c.highlight)
 coatGlow(p,d,38,-124,44,61,c.highlight)
 // Skin folds are low-contrast shapes, not parallel engraved lines.
 const fold="M23 -129 C11 -114 17 -98 29 -89 Q42 -78 31 -62 Q54 -82 37 -99 Q23 -114 33 -134Z"
 fill(p,fold,linear(p,17,-130,39,-73,c.deep+"10",c.deep+"50",c.deep+"00"))
 stroke(p,"M26 -129 C14 -110 18 -99 29 -89 Q44 -76 33 -63",c.deep+"7c",1.3)
 stroke(p,"M31 -132 C19 -114 24 -104 35 -94",c.rim+"9e",1.4)
 stroke(p,"M-68 -115 Q-52 -108 -52 -94 Q-41 -77 -49 -64 M-40 -52 Q-23 -47 -11 -50",c.deep+"69",1.05)
 stroke(p,"M-88 -105 C-71 -129 -42 -131 -16 -129 M13 -135 Q44 -152 63 -137",c.rim+"a5",1.8)
 local(p,91,-104+h,()=>{
  local(p,-4,-17,()=>{
   fill(p,"M-7 7 C-17 -11 -9 -29 1 -29 Q14 -28 12 -14 Q9 -1 4 8Z",radial(p,0,-22,35,c.highlight,c.light,c.shade),c.edge,.85)
   fill(p,"M-3 2 Q-9 -14 0 -22 Q10 -19 4 -6Z",linear(p,-2,-23,3,3,"#b8a79d","#8e8a80","#74796d"))
   stroke(p,"M-7 -20 Q-9 -12 -5 -4",c.rim+"aa",1.1)
  },1,1,Math.sin(t*2.2)*.12+.15)
  // Horns have curved forward-growing roots and taper toward their tips.
  fill(p,"M38 27 C48 9 54 -15 48 -41 Q72 -17 65 18 Q61 35 49 38Z",linear(p,50,-40,65,37,"#fff1d1","#d9c8a5","#ac9b81","#877b6a"),"#91866f",.85)
  fill(p,"M17 12 C22 2 26 -10 23 -24 Q38 -14 39 15 Q29 24 17 12Z",linear(p,24,-24,39,19,"#f5e7c8","#c8b89b","#938773"),"#978b75",.75)
  stroke(p,"M51 -33 Q60 -9 51 20 M25 -17 Q30 -5 27 10","#fff6dca9",1.5)
  if(a.detail!==false)for(let i=0;i<4;i++)stroke(p,`M${49+i*2} ${5+i*5} q8 4 14 1`,"#8f806745",.7)
  fill(p,"M34 30 Q45 24 58 30 Q70 38 58 49 Q40 55 27 41Z",radial(p,48,32,29,"#bebbb0","#a8a89e","#83938a"))
  oval(p,56,37,4.2,2.4,c.deep)
  stroke(p,"M38 47 Q53 53 62 44",c.deep+"a0",1.3)
  eye(p,9,3,5.1,a,"#ad9052")
  stroke(p,"M0 -4 Q9 -11 18 -3",c.deep+"99",1.3)
  stroke(p,"M4 11 Q14 13 21 9",c.deep+"70",.85)
 })
 legDebug(p,a,fh,ff,hind,front)
}

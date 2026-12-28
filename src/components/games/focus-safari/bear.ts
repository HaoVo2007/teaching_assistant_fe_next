import {type Pen,type AnimalPose,fill,stroke,linear,radial,local,eye,oval,random} from "./rig"
import {type Palette,softLeg,paintLeg,softCoat,coatGlow,legDebug} from "./soft-anatomy"
const c:Palette={highlight:"#d9b07a",light:"#b3895b",mid:"#956940",shade:"#70503c",deep:"#49352c",edge:"#694933",rim:"#f5d0a0"}
const frontProfile={upper:16,knee:12,ankle:9,paw:15,reach:30,lift:9,bend:-3,toes:4,fur:true}
const hindProfile={...frontProfile,upper:21,knee:14,bend:7}
const coatMarks=Array.from({length:53},(_,i)=>{const r=random(909+i*137);return {x:-91+r()*169,y:-132+r()*75,h:3+r()*6}})
export function bear(p:Pen,a:AnimalPose){
 const t=a.time,rest=a.action==="rest",headDrop=a.bend*9,breath=a.breath*.7
 const front=softLeg(a,48,-63,.5,frontProfile),hind=softLeg(a,-57,-59,0,hindProfile)
 const ff=softLeg(a,64,-65,0,frontProfile,true),fh=softLeg(a,-43,-62,.5,hindProfile,true)
 const bottom=rest?"C57 -65 43 -55 25 -56 C-7 -47 -37 -49 -68 -56":`C75 -65 67 -66 ${front.start} ${front.curve} C15 -49 -10 -44 ${hind.start} ${hind.curve}`
 const d=`M-90 -87 C-95 -117 -69 ${-137+breath} -38 -134 Q-15 -135 -3 -126
 C9 -131 19 -150 42 -148 Q66 -145 76 -127
 C88 ${-131+headDrop} 109 ${-125+headDrop} 117 ${-112+headDrop}
 C125 ${-104+headDrop} 137 ${-99+headDrop} 143 ${-91+headDrop}
 Q149 ${-78+headDrop} 131 ${-74+headDrop} C116 ${-67+headDrop} 98 ${-72+headDrop} 84 -81
 Q80 -71 76 -72 ${bottom} Q-92 -61 -90 -87Z`
 local(p,0,rest?48:0,()=>{
  // Short tail, integrated shoulders and broad haunches distinguish a bear from a dog.
  local(p,-89,-103,()=>fill(p,"M4 -11 C-12 -17 -22 -5 -16 4 Q-9 13 5 7Z",radial(p,-9,-8,19,c.light,c.mid,c.deep),c.edge,.65),1,1,Math.sin(t*2)*.12)
  if(!rest){paintLeg(p,fh,c);paintLeg(p,ff,c)}
  else for(const [x,y] of [[-50,-51],[35,-53],[63,-51]])local(p,x,y,()=>fill(p,"M-23 -12 Q-10 -26 7 -12 Q18 -9 25 -3 Q33 6 9 6 L-14 5 Q-26 2 -23 -12Z",linear(p,0,-20,0,6,c.light,c.mid,c.deep),c.edge,.8))
  local(p,85,-128+headDrop,()=>fill(p,"M-10 8 C-19 -6 -9 -22 3 -21 Q17 -19 15 -5 Q12 8 3 12Z",radial(p,-1,-14,26,c.light,c.mid,c.deep),c.edge,.75),.88,.88,Math.sin(t*2)*.09)
  softCoat(p,a,d,[-95,-150,245,154],c,310,"fur")
  if(!rest){paintLeg(p,hind,c,true);paintLeg(p,front,c,true)}
  coatGlow(p,d,-57,-105,48,54,c.highlight)
  coatGlow(p,d,38,-120,43,58,c.highlight)
  coatGlow(p,d,92,-109+headDrop,33,33,c.highlight)
  // Flowing tufts follow shoulder and belly direction; avoid random cross-hatching.
  if(a.detail!==false){
   p.save();p.clip(new Path2D(d))
   for(const m of coatMarks){fill(p,`M${m.x} ${m.y} q-2 ${m.h*.8} -7 ${m.h} q4 ${-m.h*.6} 5 ${-m.h}Z`,c.deep+"29");fill(p,`M${m.x+1} ${m.y-2} q-3 ${m.h*.65} -7 ${m.h} q4 -1 6 ${-m.h}Z`,c.rim+"32")}
   p.restore()
  }
  stroke(p,"M-83 -105 Q-69 -130 -39 -130 M4 -128 Q20 -146 42 -145",c.rim+"8b",1.7)
  stroke(p,"M18 -125 Q14 -111 23 -101 Q30 -92 28 -79 M-59 -115 Q-44 -103 -47 -87 Q-52 -69 -60 -63",c.deep+"58",1.1)
  local(p,104,-113+headDrop,()=>{
   local(p,-6,-14,()=>{
    fill(p,"M-11 5 C-20 -6 -11 -22 1 -22 Q16 -20 15 -6 Q13 4 4 9Z",radial(p,-2,-14,28,c.highlight,c.mid,c.deep),c.edge,.9)
    fill(p,"M-6 2 Q-13 -9 -2 -16 Q9 -17 9 -6 Q5 2 -6 2Z",radial(p,-2,-9,15,"#9c7257","#765444","#4d382e"))
    stroke(p,"M-12 -8 Q-8 -17 0 -18",c.rim+"a0",1.2)
   },1,1,Math.sin(t*2.3)*.1)
   const cheek="M-9 11 Q5 -5 20 5 Q28 9 35 14 Q46 28 30 37 Q14 42 -2 28 Q-12 23 -9 11Z"
   fill(p,cheek,radial(p,18,14,38,"#e9c99b","#c09a71","#94704f","#805b43"))
   eye(p,11,-1,5.3,a,"#b38448")
   stroke(p,"M3 -10 Q11 -15 20 -8",c.deep+"9f",1.15)
   fill(p,"M29 10 Q37 5 42 12 Q46 20 36 22 Q28 21 24 16Z",radial(p,33,11,13,"#796055","#3f322d","#282523"))
   stroke(p,"M29 11 Q35 8 40 12","#e3c5af8a",1.5)
   stroke(p,"M36 21 Q32 32 20 30 M35 27 Q40 29 42 23","#4e3934",1.4)
   if(a.detail!==false)for(let i=0;i<5;i++)oval(p,16+i*3,23+(i%2)*4,.9,.7,"#785643")
  },1,1,a.look*.035)
  if(!rest)legDebug(p,a,fh,ff,hind,front)
 })
}

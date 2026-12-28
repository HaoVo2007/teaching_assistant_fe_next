import {type Pen,type AnimalPose,fill,stroke,linear,radial,local,eye,oval,groundRing} from "./rig"
import {type Palette,softLeg,paintLeg,softCoat,coatGlow,legDebug} from "./soft-anatomy"
const c:Palette={highlight:"#e2ccc4",light:"#c3afb9",mid:"#ab94a9",shade:"#8e768e",deep:"#655971",edge:"#887184",rim:"#f5dfcf"}
const profile={upper:14,knee:11,ankle:10,paw:14,reach:24,lift:7,bend:1,toes:4}
export function hippo(p:Pen,a:AnimalPose){
 const t=a.time,swim=a.action==="swim"||a.action==="bathe",sub=swim?(35+4*Math.sin(t*.9))*a.blend:0
 const yawn=a.action==="yawn"?Math.sin(t*1.2)**2:0
 const hind=softLeg(a,-58,-40,0,profile),front=softLeg(a,48,-42,.5,profile)
 const fh=softLeg(a,-40,-43,.5,profile,true),ff=softLeg(a,64,-44,0,profile,true)
 const headTop=-93+3*a.bend,headD=`C49 -112 71 ${headTop-19} 85 ${headTop-8} C91 ${headTop-3} 97 -82 103 -75
 C116 -80 136 -74 144 -60 C151 -45 142 -34 126 -32 Q99 -28 76 -40`
 const d=`M-94 -60 C-104 -89 -77 -121 -37 -122 C-11 -129 15 -122 32 -111
 ${headD}
 C75 -35 67 -37 ${front.start} ${front.curve}
 C15 -27 -22 -27 ${hind.start} ${hind.curve}
 C-87 -36 -96 -44 -94 -60Z`
 // Body, neck and broad snout are painted together so the hippo has no circular neck seam.
 function body(){
  const wag=Math.sin(t*3.2)*6
  fill(p,`M-93 -73 C-107 -68 -114 -67 ${-110+wag} -56 Q${-107+wag} -52 ${-104+wag} -57 C-110 -68 -101 -73 -92 -69Z`,linear(p,-107,-75,-98,-53,c.mid,c.deep))
  if(!swim){paintLeg(p,fh,c);paintLeg(p,ff,c)}
  for(const [x,y,s] of [[69,-106,.88],[91,-104,1]] as const)local(p,x,y,()=>{
   fill(p,"M-10 5 C-17 -6 -10 -18 0 -17 Q11 -18 12 -5 Q10 7 -1 9Z",radial(p,-2,-9,22,c.highlight,c.mid,c.deep),c.edge,.8)
   fill(p,"M-6 1 Q-12 -9 -2 -12 Q9 -11 6 2Z",radial(p,0,-5,13,"#d6a2a7","#a57d92","#866b85"))
  },s,s,Math.sin(t*2+x)*.12)
  softCoat(p,a,d,[-104,-128,255,131],c,241,"hide")
  if(!swim){paintLeg(p,hind,c,true);paintLeg(p,front,c,true)}
  coatGlow(p,d,-40,-94,53,47,c.highlight);coatGlow(p,d,40,-90,39,41,c.highlight)
  // A lighter, soft fleshy muzzle with no hard edge or detached jaw.
  const muzzle="M86 -77 C104 -86 135 -78 144 -63 Q153 -47 134 -37 Q110 -30 88 -40 C75 -47 76 -66 86 -77Z"
  fill(p,muzzle,radial(p,119,-61,52,"#efd0c7","#c9a6b2","#af91a7","#987c97"))
  if(yawn>.04){
   const h=20*yawn
   // Outer lower jaw with a soft fleshy rim; the inner mouth never floats below it.
   fill(p,`M90 -47 Q116 -36 142 -51 Q150 ${-38+h} 135 ${-27+h} Q116 ${-19+h} 101 ${-30+h} Q92 ${-35+h*.45} 90 -47Z`,radial(p,123,-37+h,34,"#d6adba","#b08da5","#8f778e"),c.edge,.7)
   fill(p,`M96 -46 Q118 -38 140 -49 Q143 ${-38+h*.62} 131 ${-33+h*.72} Q116 ${-28+h*.78} 104 ${-34+h*.60}Z`,linear(p,0,-48,0,-24+h,"#4c394e","#77566e","#a86e88"))
   fill(p,`M109 ${-36+h*.65} Q120 ${-40+h*.7} 132 ${-35+h*.66} Q122 ${-27+h*.72} 110 ${-30+h*.58}Z`,"#d491a5")
   for(const x of [108,131])fill(p,`M${x-2.6} -42 q-1 6 2.6 7 q4 -1 3 -8Z`,"#f4e6ce")
  }
  stroke(p,`M99 -43 Q123 -31 142 -48`,c.deep+"b0",1.4)
  // Nostril mounds and little eye ridges instead of a patchwork of ellipses.
  for(const [x,y,r] of [[107,-67,4.6],[135,-64,4.2]]){
   oval(p,x,y-1,10,7,radial(p,x-3,y-4,11,"#f5d9cf9c","#f5d9cf00"))
   oval(p,x,y,r,2.8,radial(p,x,y,6,"#6c5267","#4e4258"))
   stroke(p,`M${x-r} ${y-3} Q${x} ${y-7} ${x+r} ${y-3}`,"#f5d9cf99",1.1)
  }
  eye(p,77,-88,5.4,a,"#ad7b48")
  stroke(p,"M67 -96 Q76 -104 85 -96",c.deep+"91",1.2)
  stroke(p,"M68 -82 Q75 -79 81 -82",c.deep+"70",.9)
  stroke(p,"M-86 -88 Q-57 -119 -13 -119 M-73 -52 Q-78 -47 -71 -42 M-64 -50 Q-70 -44 -64 -40 M47 -54 Q56 -49 59 -43",c.rim+"98",1.3)
  if(a.detail!==false)for(let i=0;i<7;i++)oval(p,96+i*6,-51+(i%2)*4,.8,.7,c.deep+"50")
  if(!swim)legDebug(p,a,fh,ff,hind,front)
 }
 if(swim){
  p.save();p.clip(new Path2D("M-162 -165 H166 V-32 H-162Z"));local(p,0,sub,body);p.restore()
  for(let i=0;i<4;i++)groundRing(p,-59+i*47,-31,t+i*.23)
 }else local(p,0,a.breath*.34,body)
}

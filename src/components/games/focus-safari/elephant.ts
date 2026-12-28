import {type Pen,type AnimalPose,fill,stroke,linear,radial,oval,local,eye,waterDrops,groundRing} from "./rig"
import {texture} from "./detail"
import {type Palette,softLeg,paintLeg,softCoat,coatGlow,legDebug} from "./soft-anatomy"

const african:Palette={highlight:"#d6e1de",light:"#b0c3c9",mid:"#8fa5af",shade:"#687f90",deep:"#506473",edge:"#526a78",rim:"#ebede1"}
const ivory:Palette={highlight:"#fff6e7",light:"#efdccd",mid:"#d9bfb7",shade:"#b4969e",deep:"#987c86",edge:"#a38a8d",rim:"#fff9e8"}
const profile={upper:17,knee:13,ankle:12,paw:15,reach:34,lift:9,bend:1,toes:3}
export function elephant(p:Pen,a:AnimalPose,white=false){
 const c=white?ivory:african,t=a.time,b=a.bend,breath=a.breath*.8
 const hind=softLeg(a,-59,-65,0,profile),front=softLeg(a,42,-65,.5,profile)
 const fh=softLeg(a,-44,-67,.5,profile,true),ff=softLeg(a,55,-68,0,profile,true)
 const endX=112+19*Math.sin(t*1.23)*(1-b)-12*b,endY=-35+28*b-19*(1-b)*Math.sin(t*.8)**2
 const tipX=endX+8,tipY=endY-10
 // The skull, shoulder and moving trunk form one uninterrupted outline.
 const d=`M-92 -92 C-91 ${-124+breath} -66 ${-145+breath} -35 ${-142+breath}
 C-5 -145 16 -131 35 -135 C49 -158 81 -157 98 -135
 C111 -121 104 -106 99 -93 C92 -73 ${endX-17} ${endY-7} ${tipX} ${tipY}
 Q${tipX+6} ${tipY-4} ${tipX+7} ${tipY+1}
 C${endX+20} ${endY+9} ${endX+7} ${endY+17} ${endX-5} ${endY+10}
 C${endX-28} ${endY} 81 -82 77 -89
 C70 -75 65 -72 ${front.start} ${front.curve}
 C12 -50 -15 -43 ${hind.start} ${hind.curve}
 C-94 -72 -96 -83 -92 -92Z`
 const tailSway=Math.sin(t*1.8)*6
 fill(p,`M-87 -108 C-113 -101 -110 -69 ${-116+tailSway} -48
 Q${-119+tailSway} -44 ${-120+tailSway} -50 C-109 -74 -119 -102 -88 -114Z`,linear(p,-113,-108,-88,-50,c.mid,c.shade,c.deep))
 fill(p,`M${-116+tailSway} -53 Q${-128+tailSway} -48 ${-119+tailSway} -37 Q${-110+tailSway} -46 ${-116+tailSway} -53Z`,c.deep)
 paintLeg(p,fh,c);paintLeg(p,ff,c)
 // Far tusk and far ear stay behind the face.
 fill(p,"M78 -89 Q100 -69 121 -91 Q115 -65 91 -70 Q79 -77 78 -89Z",linear(p,91,-92,100,-67,"#fff5d9","#e9d3a2","#af9a81"),"#ab9a83",.65)
 local(p,65,-126,()=>fill(p,"M-7 -16 C-4 -32 24 -31 32 -14 Q39 5 24 20 Q12 30 5 11Z",linear(p,0,-29,21,25,c.light,c.mid,c.shade),c.edge,.7),1,1,Math.sin(t*1.5)*.065)
 softCoat(p,a,d,[-98,-157,236,159],c,121,"hide")
 paintLeg(p,hind,c,true);paintLeg(p,front,c,true)
 coatGlow(p,d,-51,-107,43,46,c.highlight)
 coatGlow(p,d,40,-112,38,51,c.highlight)
 // Wrinkle arcs follow the curved trunk rather than a rigid ladder.
 p.save();p.clip(new Path2D(d))
 for(let i=0;i<(a.detail===false?4:10);i++){
  const u=(i+1)/11,x=89+(endX-89)*u,y=-91+(endY+91)*u
  stroke(p,`M${x-9} ${y-2} Q${x} ${y+2} ${x+10} ${y-4}`,c.deep+"58",.85)
  if(a.detail!==false)stroke(p,`M${x-8} ${y-3.5} Q${x} ${y+.5} ${x+8} ${y-5}`,c.rim+"70",.6)
 }
 p.restore()
 stroke(p,"M-83 -111 C-60 -144 -20 -145 12 -136",c.rim+"a0",1.8)
 stroke(p,"M-64 -75 Q-68 -67 -66 -57 M-57 -74 Q-61 -64 -57 -55 M19 -77 Q25 -70 25 -61",c.deep+"52",.9)
 // African elephant's wide, map-shaped ear; softly shaded folds, no thick inner rings.
 local(p,38,-124,()=>{
  const ear="M22 -7 C6 -29 -11 -28 -29 -20 C-52 -9 -62 11 -48 33 C-39 51 -23 67 -8 59 C4 54 2 38 11 28 Q26 10 22 -7Z"
  fill(p,ear,radial(p,-20,-8,75,c.highlight,c.light,c.mid,c.shade),c.edge,.95)
  const inner="M12 -9 C-5 -23 -28 -17 -39 -1 Q-53 15 -35 36 Q-19 57 -10 50 C-5 39 -9 26 3 12Z"
  fill(p,inner,radial(p,-20,7,47,white?"#f8ceb9":"#d1b5ac",white?"#deb2ae":"#aeb2b5",c.mid,c.shade))
  texture(p,inner,[-43,-22,58,79],"hide",19,a.detail,c.deep+"21",c.rim+"37")
  stroke(p,"M11 -9 C-3 -2 -11 18 -10 39 M7 1 Q-17 1 -27 16 M-7 24 Q-21 31 -23 42",c.deep+"65",1.1)
  stroke(p,"M-45 3 Q-39 -13 -21 -19 M-39 34 Q-25 54 -13 55",c.rim+"97",1.6)
 },1+.026*Math.sin(t*2),1,Math.sin(t*1.5)*.085+.05*b)
 // Ivory tusk curves out of the cheek, in front of the trunk.
 fill(p,"M79 -91 C88 -79 108 -69 124 -85 C121 -67 100 -59 84 -68 Q74 -75 79 -91Z",linear(p,79,-91,104,-65,"#fffdf1","#f0e2ba","#bca584"),"#aa977f",.65)
 stroke(p,"M85 -80 Q105 -67 118 -79","#fffdf0cc",1.35)
 eye(p,84,-118,5.3,a,white?"#a57861":"#92724d")
 stroke(p,"M76 -127 Q84 -134 92 -124",c.deep+"88",1.2)
 stroke(p,"M80 -110 Q84 -107 88 -111",c.deep+"70",.9)
 oval(p,tipX+2,tipY+.5,2.6,1.25,c.deep)
 if(a.action==="drink"){waterDrops(p,tipX,tipY,t,b);groundRing(p,tipX,tipY,t)}
 legDebug(p,a,fh,ff,hind,front)
}
export const whiteElephant=(p:Pen,a:AnimalPose)=>elephant(p,a,true)

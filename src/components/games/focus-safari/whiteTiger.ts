import {guardHairs,anatomyShade,wildlifeEye} from "./field-detail"
import {type Pen,type AnimalPose,fill,stroke,linear,radial,local,oval} from "./rig"
import {type Palette,softLeg,paintLeg,softCoat,coatGlow,legDebug} from "./soft-anatomy"
const c:Palette={highlight:"#fff9e9",light:"#f0ebdc",mid:"#d6d8cf",shade:"#a8b3b1",deep:"#727e80",edge:"#7a8481",rim:"#fffdf5"}
const stripes="#323735"
const frontProfile={upper:13,knee:7.5,ankle:5.8,paw:11,reach:40,lift:13,bend:-6,toes:3,fur:true,natural:true}
const hindProfile={...frontProfile,upper:21,knee:8.5,bend:15}
const flankStripes=[
 "M-88 -115 Q-61 -119 -58 -102 Q-57 -91 -71 -79 Q-65 -97 -74 -103Z",
 "M-65 -124 C-43 -116 -40 -106 -45 -94 Q-49 -86 -48 -73 Q-58 -88 -53 -97 Q-51 -109 -65 -124Z",
 "M-42 -119 Q-21 -105 -27 -88 Q-30 -76 -17 -67 Q-34 -68 -37 -83 Q-31 -102 -42 -119Z",
 "M-16 -118 C6 -108 4 -95 -4 -86 Q-10 -77 -5 -70 Q-20 -75 -13 -94 Q-8 -104 -16 -118Z",
 "M11 -123 Q31 -113 22 -97 Q12 -83 20 -74 Q5 -77 10 -94 Q18 -108 11 -123Z",
 "M33 -130 Q54 -121 46 -105 Q40 -95 45 -83 Q32 -85 34 -102 Q42 -117 33 -130Z",
 "M60 -127 Q78 -119 64 -102 Q57 -91 63 -83 Q51 -88 53 -99 Q64 -112 60 -127Z",
 "M-73 -66 Q-63 -85 -51 -78 Q-60 -69 -54 -57 Q-67 -59 -73 -66Z",
 "M-14 -57 Q-13 -75 0 -81 Q-5 -69 7 -54Z",
 "M28 -59 Q30 -74 38 -78 Q39 -64 48 -57Z",
]
function tigerStripes(p:Pen,d:string,shapes:readonly string[]){
 p.save();p.clip(new Path2D(d))
 for(const s of shapes)fill(p,s,linear(p,0,-129,0,-42,"#303c45","#46525b","#617079"))
 p.restore()
}
export function whiteTiger(p:Pen,a:AnimalPose){
 const t=a.time,rest=a.action==="rest"||a.action==="sleep",breath=a.breath*.8
 const hind=softLeg(a,-60,-60,0,hindProfile),front=softLeg(a,51,-64,.5,frontProfile)
 const fh=softLeg(a,-46,-63,.5,hindProfile,true),ff=softLeg(a,63,-65,0,frontProfile,true)
 const lower=rest?"C50 -57 21 -53 -4 -59 Q-40 -49 -71 -58":`C78 -64 71 -63 ${front.start} ${front.curve}
 C17 -59 -9 -50 ${hind.start} ${hind.curve}`
 const d=`M-101 -88 C-98 -114 -76 ${-126+breath} -49 ${-119+breath}
 C-30 -109 -3 -113 12 -119 C36 -134 61 -136 76 -119
 Q85 -134 103 -130 C125 -130 135 -113 135 -101
 Q134 -95 145 -85 C152 -75 145 -67 132 -65
 Q121 -52 105 -57 Q95 -58 85 -68 Q79 -62 76 -63 ${lower} Q-100 -64 -101 -88Z`
 local(p,0,rest?49:0,()=>{
  // The tail springs from the rump, tapering into a curved, striped balance organ.
  const sway=Math.sin(t*1.8)*12
  const tail=`M-89 -105 C-119 -111 -127 -77 -153 -77 C-180 -77 -184 ${-101+sway} -173 ${-118+sway}
 Q-164 ${-124+sway} -160 ${-115+sway} C-168 ${-98+sway} -162 -88 -149 -89 C-126 -92 -117 -122 -89 -116Z`
  fill(p,tail,linear(p,-180,-119,-89,-78,c.highlight,c.mid,c.shade),c.edge,.75)
  const band=`M-176 ${-121+sway} L-154 ${-119+sway} L-155 ${-109+sway} L-179 ${-108+sway}Z`
  p.save();p.clip(new Path2D(tail));fill(p,band,stripes)
  for(let i=0;i<6;i++)fill(p,`M${-165+i*13} -133 q12 30 -12 66 l7 2 q26 -35 12 -66Z`,stripes)
  p.restore()
  if(!rest){paintLeg(p,fh,c);paintLeg(p,ff,c)}
  else for(const [x,y] of [[-58,-51],[32,-52],[61,-51]])local(p,x,y,()=>fill(p,"M-17 -14 Q-4 -23 6 -14 Q12 -9 22 -4 Q31 4 12 6 L-10 5 Q-22 1 -17 -14Z",linear(p,0,-22,0,6,c.highlight,c.mid,c.shade),c.edge,.75))
  for(const [x,y] of [[93,-124],[120,-125]])local(p,x,y,()=>{
   fill(p,"M-9 4 C-14 -8 -9 -16 1 -16 Q12 -15 11 -5 Q9 4 -1 6Z",radial(p,-1,-12,23,c.highlight,c.mid,c.shade),stripes,.9)
   fill(p,"M-6 1 Q-11 -10 -1 -13 Q10 -12 7 -3Z",radial(p,0,-7,13,"#d3b8bd","#a3a7ac","#697d86"))
  },1,1,Math.sin(t*2+x)*.09)
  softCoat(p,a,d,[-96,-136,250,138],c,611,"fur")
  if(!rest){paintLeg(p,hind,c,true);paintLeg(p,front,c,true)}
  coatGlow(p,d,-60,-92,39,42,c.highlight);coatGlow(p,d,42,-105,54,55,c.highlight)
  fill(p,"M-82 -78 Q-57 -68 -36 -70 Q-1 -63 21 -77 Q-12 -49 -42 -56 Q-68 -52 -82 -78Z",linear(p,0,-82,0,-52,"#ffffff00","#fffef1a0","#f9fbf2c0"))
  tigerStripes(p,d,flankStripes)
  anatomyShade(p,d,"M-98 -105 Q-61 -124 -42 -94 Q-47 -68 -70 -60Z",-60,-83,37,c.deep+"74");anatomyShade(p,d,"M27 -129 Q65 -137 79 -110 Q62 -77 48 -62 Q37 -81 27 -129Z",55,-94,43,c.deep+"60");guardHairs(p,a,d,[-104,-140,257,143],586,2.65,c.deep+"4e",c.rim+"8a")
  if(!rest)for(const l of [fh,ff,hind,front]){
   p.save();p.clip(new Path2D(l.d))
   for(let i=0;i<3;i++){const y=l.y+(i+1)*(-l.y)/4.4,x=l.x+(l.ex-l.x)*(i+1)/4.4
    fill(p,`M${x-19} ${y-5} Q${x+3} ${y+3} ${x+18} ${y-6} Q${x+9} ${y+7} ${x-17} ${y+1}Z`,stripes)
   }
   p.restore()
  }
  // Rounded cheekbones and broken cheek stripes flow into the neck instead of a detached head.
  fill(p,"M86 -105 Q86 -120 100 -125 Q123 -128 132 -109 L141 -94 Q144 -86 134 -76 Q122 -65 108 -71 Q92 -79 86 -105Z",radial(p,110,-116,49,"#fffef5","#e7ece7","#b9cbd0","#a0b6bf"))
  for(const mark of ["M93 -125 Q109 -121 108 -110 Q98 -117 93 -125Z","M113 -130 Q128 -124 128 -114 Q119 -121 113 -130Z","M132 -119 Q142 -113 136 -105 L130 -111Z","M88 -104 Q105 -100 107 -91 Q95 -95 87 -98Z","M91 -89 Q104 -92 115 -81 Q104 -83 96 -78Z","M96 -75 Q108 -80 120 -74 Q107 -71 104 -65Z"])fill(p,mark,stripes)
  local(p,118,-88,()=>{
   // The muzzle uses two small overlapping soft lobes and a rounded chin.
   fill(p,"M-12 -1 Q1 -10 13 -6 Q25 -7 29 4 Q33 12 18 16 Q7 21 -4 14 Q-15 8 -12 -1Z",radial(p,10,0,28,"#fffcef","#f1f0e8","#c8d5d8"))
   if(a.action==="yawn")fill(p,"M-2 13 Q12 16 25 9 Q30 23 13 28 Q3 27 -2 13Z","#8d737d","#697b85",.85)
   fill(p,"M16 -5 Q25 -9 29 -1 Q29 5 22 7 L14 1Z",radial(p,22,-5,13,"#b79a91","#8a655e","#594542"),"#805e6a",.6)
   stroke(p,"M20 -4 Q24 -6 28 -3","#ffddd880",1)
   stroke(p,"M23 7 Q20 15 10 12 M22 12 Q27 15 30 10","#586871",1.4)
   for(let i=0;i<4;i++){
    oval(p,3+i*3,6+(i%2)*4,.85,.75,"#71818a")
    if(a.detail!==false)stroke(p,`M${7+i} ${9+i*2} Q-8 ${6+i*6} -20 ${9+i*6}`,"#eaf5efbb",.8)
   }
  })
  wildlifeEye(p,a,119,-103,4.9,"#7bbcd2")
  stroke(p,"M109 -111 Q118 -118 128 -111","#40525f",1.5)
  stroke(p,"M-85 -100 Q-72 -119 -48 -114 M-34 -113 Q-13 -109 7 -116 M24 -125 Q53 -132 68 -121","#ffffffa0",1.5)
  if(!rest)legDebug(p,a,fh,ff,hind,front)
 })
}

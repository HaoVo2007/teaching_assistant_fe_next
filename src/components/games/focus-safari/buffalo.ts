import {guardHairs,anatomyShade,wildlifeEye} from "./field-detail"
import {type Pen,type AnimalPose,fill,stroke,linear,radial,local,oval} from "./rig"
import {type Palette,softLeg,paintLeg,softCoat,coatGlow,headFrame,legDebug} from "./soft-anatomy"
const c:Palette={highlight:"#8c8270",light:"#756b5b",mid:"#514d44",shade:"#393a33",deep:"#252b28",edge:"#3d4139",rim:"#c0b59b"}
const profile={upper:15,knee:7.5,ankle:5.7,paw:10,reach:32,lift:9,bend:6,toes:2,hoof:true,natural:true}
export function buffalo(p:Pen,a:AnimalPose){
 const t=a.time,b=a.bend,head=headFrame(83,-105+28*b,b*.48+a.look*.08),q=head.pt
 const hind=softLeg(a,-61,-64,0,profile),front=softLeg(a,49,-69,.5,{...profile,bend:-3}),fh=softLeg(a,-46,-66,.5,profile,true),ff=softLeg(a,63,-71,0,{...profile,bend:-3},true)
 const d=`M-94 -88 C-98 -114 -81 -134 -53 -130 Q-18 ${-125-a.breath*2} 2 -138 C23 -154 51 -155 73 -132
 C82 -121 83 -119 ${q(13,-20)} Q${q(29,-11)} ${q(29,10)} Q${q(38,28)} ${q(20,35)}
 Q${q(0,40)} ${q(-18,23)} C77 -71 73 -70 ${front.start} ${front.curve}
 C9 -56 -15 -46 ${hind.start} ${hind.curve} Q-96 -67 -94 -88Z`
 const sway=Math.sin(t*2)*8
 fill(p,`M-86 -105 C-106 -98 -100 -71 ${-110+sway} -61 Q${-119+sway} -54 ${-112+sway} -44 Q-106 -49 ${-105+sway} -62 C-99 -77 -106 -98 -84 -99Z`,linear(p,-109,-104,-85,-45,c.mid,c.deep))
 paintLeg(p,fh,c);paintLeg(p,ff,c)
 local(p,head.x,head.y,()=>{
  for(const k of [-1,1])local(p,k*10,-10,()=>fill(p,"M4 1 Q-15 -20 -32 -11 Q-39 1 -21 8 Q-6 13 4 1Z",linear(p,-30,-13,4,8,c.light,c.mid,c.deep),c.edge,.8),k,1,Math.sin(t*2)*.08)
 },1,1,head.angle)
 softCoat(p,a,d,[-94,-148,214,150],c,178,"fur")
 paintLeg(p,hind,c,true);paintLeg(p,front,c,true)
 coatGlow(p,d,-57,-105,43,47,c.highlight);coatGlow(p,d,38,-122,38,54,c.highlight);anatomyShade(p,d,"M-89 -111 Q-54 -136 -37 -107 Q-39 -76 -72 -64Z",-55,-83,39,c.deep+"8d");anatomyShade(p,d,"M22 -146 Q54 -151 75 -123 Q78 -88 49 -62 Q26 -79 22 -146Z",47,-91,43,c.deep+"75");guardHairs(p,a,d,[-101,-157,231,157],642,2.2,c.deep+"55",c.rim+"48")
 stroke(p,"M-82 -103 Q-69 -129 -44 -122 Q-13 -117 5 -129 M15 -135 Q42 -149 61 -133",c.rim+"80",1.5)
 stroke(p,"M-52 -113 Q-35 -98 -48 -77 M30 -129 Q12 -110 28 -92 Q39 -77 35 -65",c.deep+"8a",1.15)
 local(p,head.x,head.y,()=>{
  // Broad, joined horn boss and swept crescent tips characteristic of African buffalo.
  // Heavy fused boss with the far horn foreshortened by the three-quarter head angle.
  fill(p,"M-6 -19 C-22 -14 -42 -18 -47 -34 Q-51 -48 -40 -54 Q-42 -37 -29 -32 L-7 -33Z",linear(p,-44,-53,-4,-14,"#d6c9aa","#938a76","#625d50"),"#625d51",.8)
  fill(p,"M-22 -23 C-12 -37 6 -36 20 -24 Q25 -18 32 -17 C45 -11 57 -21 55 -40 Q66 -33 63 -19 C57 4 34 9 14 -5 Q3 -8 -8 -11Z",linear(p,-10,-34,49,-4,"#c9b99c","#968a72","#605e50"),"#655d4d",.9)
  fill(p,"M-22 -23 Q-13 -39 1 -33 Q21 -37 27 -20 Q14 -10 2 -13 Q-9 -8 -22 -23Z",radial(p,1,-28,32,"#b6a98d","#8e8069","#665b4b"))
  if(a.detail!==false)for(let i=0;i<7;i++){stroke(p,`M${-15+i*4} -27 q-2 6 3 11`,"#554d405c",.85)}
  stroke(p,"M-8 -30 Q11 -40 24 -21 M30 -12 Q52 -4 59 -24","#e6dac28a",1.2)
  fill(p,"M-9 14 Q12 7 31 15 Q43 27 30 34 Q8 42 -9 28Z",radial(p,8,17,33,"#8c7b6e","#605147","#392e29"))
  oval(p,7,22,4.2,2.4,"#302824");oval(p,31,23,4.1,2.2,"#302824")
  wildlifeEye(p,a,16,-4,4.2,"#c49a5c");stroke(p,"M9 -11 Q17 -16 23 -9 M-7 31 Q10 37 25 29",c.deep,1.1)
 },1,1,head.angle)
 legDebug(p,a,fh,ff,hind,front)
}

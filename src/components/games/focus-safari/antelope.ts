import {type Pen,type AnimalPose,fill,stroke,linear,radial,local,eye,oval} from "./rig"
import {type Palette,softLeg,paintLeg,softCoat,coatGlow,headFrame,legDebug} from "./soft-anatomy"
const c:Palette={highlight:"#f8dba5",light:"#dfaf73",mid:"#c58b52",shade:"#9d663d",deep:"#805135",edge:"#986b47",rim:"#ffedc0"}
const profile={upper:7.8,knee:3.8,ankle:2.7,paw:5,reach:34,lift:15,bend:7,toes:2,hoof:true}
export function antelope(p:Pen,a:AnimalPose){
 const t=a.time,b=a.bend,hop=a.action==="hop"?Math.abs(Math.sin(a.gait*Math.PI))*14:0
 const hind=softLeg(a,-44,-68,0,profile),front=softLeg(a,35,-72,.5,{...profile,bend:-3})
 const fh=softLeg(a,-34,-69,.5,profile,true),ff=softLeg(a,45,-75,0,{...profile,bend:-3},true)
 const h=headFrame(48+44*b,-143+100*b,b*.93+a.look*.08),q=h.pt
 const d=`M-61 -86 C-62 -105 -44 -115 -25 -108 Q0 ${-102-a.breath*2} 19 -111 C32 -121 34 -131 ${q(-12,8)}
 C${q(-18,-7)} ${q(-5,-18)} ${q(10,-14)}
 C${q(20,-11)} ${q(22,2)} ${q(35,7)} Q${q(42,17)} ${q(29,20)}
 Q${q(16,15)} ${q(6,15)} C49 -84 48 -78 ${front.start} ${front.curve}
 C9 -60 -19 -59 ${hind.start} ${hind.curve} Q-64 -69 -61 -86Z`
 local(p,0,-hop,()=>{
  const sway=Math.sin(t*2.2)*5
  fill(p,`M-59 -100 Q-75 -97 ${-80+sway} -82 Q-79 -73 ${-73+sway} -76 Q-76 -88 -57 -94Z`,linear(p,-75,-100,-58,-75,c.mid,c.deep))
  paintLeg(p,fh,c);paintLeg(p,ff,c)
  local(p,h.x,h.y,()=>{
   for(const [x,y,r] of [[-8,-13,-.15],[5,-14,.12]])local(p,x,y,()=>{
    const horn="M-4 5 C-7 -8 -17 -22 -12 -39 C-9 -49 -3 -57 1 -60 C-4 -43 -2 -32 4 -20 Q12 -5 4 5Z"
    fill(p,horn,linear(p,-12,-52,5,4,"#b7a285","#7a6956","#504638"),"#665746",.7)
    if(a.detail!==false)for(let i=0;i<8;i++)stroke(p,`M${-6-i*.5} ${-5-i*5} q4 2 7 -.5`,"#e9d0a47a",.8)
   },.92,1,r)
   local(p,-10,-7,()=>{fill(p,"M4 4 C-10 1 -26 -14 -25 -19 Q-8 -22 4 -5Z",linear(p,-25,-20,4,3,c.highlight,c.mid,c.shade),c.edge,.75);fill(p,"M-18 -15 Q-7 -13 0 -3 Q-10 -6 -18 -15Z","#a27566")},1,1,Math.sin(t*2)*.12)
  },1,1,h.angle)
  softCoat(p,a,d,[-66,-172,196,174],c,451,"fur")
  paintLeg(p,hind,c,true);paintLeg(p,front,c,true)
  coatGlow(p,d,-39,-94,31,36,c.highlight);coatGlow(p,d,28,-104,26,38,c.highlight)
  p.save();p.clip(new Path2D(d))
  fill(p,"M-61 -82 Q-28 -67 -6 -75 Q19 -69 41 -86 Q27 -62 7 -56 Q-23 -51 -56 -68Z",linear(p,0,-83,0,-58,"#f8e6bc","#fff3d5","#d4ad7a"))
  fill(p,"M-60 -87 C-37 -82 -15 -82 3 -83 Q26 -83 43 -91 Q32 -77 13 -76 Q-29 -77 -57 -80Z",linear(p,0,-92,0,-75,"#a06a3c","#7b5035","#b28254"))
  p.restore()
  stroke(p,"M-55 -97 Q-40 -113 -25 -106 Q-3 -103 17 -111",c.rim+"ab",1.5)
  local(p,h.x,h.y,()=>{
   fill(p,"M-5 -7 Q10 -17 20 -4 L32 9 Q38 18 26 19 Q14 14 4 10Z",radial(p,11,-9,35,c.highlight,c.light,c.mid))
   fill(p,"M9 -5 Q19 -4 27 8 L22 10 Q14 3 8 1Z","#815339")
   fill(p,"M19 10 Q32 5 37 12 Q39 19 28 19 Q19 16 19 10Z",radial(p,29,10,14,"#f8e5b7","#d9b281","#b38d60"))
   oval(p,32,12,2.8,1.6,"#514331");eye(p,10,-6,4.5,a)
   stroke(p,"M4 -13 Q11 -17 18 -11 M24 17 Q29 20 35 16","#805a3e",1)
  },1,1,h.angle)
  legDebug(p,a,fh,ff,hind,front)
 })
}

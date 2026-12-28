import {guardHairs,anatomyShade,wildlifeEye} from "./field-detail"
import {type Pen,type AnimalPose,fill,stroke,linear,radial,local,oval} from "./rig"
import {type Palette,softLeg,paintLeg,softCoat,coatGlow,headFrame,legDebug} from "./soft-anatomy"
const gold:Palette={highlight:"#f8dda6",light:"#dcb077",mid:"#c58b51",shade:"#a36c3f",deep:"#875334",edge:"#9c6d45",rim:"#ffedbf"}
const ivory:Palette={highlight:"#fff7e1",light:"#eee0c8",mid:"#d4c9b2",shade:"#b5ab9d",deep:"#96887c",edge:"#a89d8d",rim:"#fffdf0"}
const frontProfile={upper:12,knee:6,ankle:5,paw:10,reach:30,lift:12,bend:-4,toes:3,fur:true,natural:true}
const hindProfile={...frontProfile,upper:19,knee:8,bend:14}
export function lion(p:Pen,a:AnimalPose,white=false){
 const c=white?ivory:gold,t=a.time,rest=a.action==="rest"||a.action==="sleep",head=headFrame(76,-96+(rest?5:0),a.look*.08,.87),q=head.pt
 const hind=softLeg(a,-60,-57,0,hindProfile),front=softLeg(a,46,-62,.5,frontProfile),fh=softLeg(a,-45,-60,.5,hindProfile,true),ff=softLeg(a,58,-65,0,frontProfile,true)
 const bottom=rest?"C54 -61 28 -52 7 -55 Q-16 -48 -53 -52":`C65 -61 62 -62 ${front.start} ${front.curve} C14 -54 -15 -45 ${hind.start} ${hind.curve}`
 const d=`M-89 -85 C-92 -111 -70 -121 -45 -115 Q-13 ${-106-a.breath*2} 10 -112 C32 -130 55 -120 ${q(-13,-17)}
 Q${q(9,-29)} ${q(25,-18)} Q${q(38,-8)} ${q(38,2)} Q${q(50,12)} ${q(39,21)}
 Q${q(20,32)} ${q(7,23)} Q60 -70 62 -62 ${bottom} Q-90 -64 -89 -85Z`
 const mLight=white?"#f6e9cc":"#d9a469",mMid=white?"#d6c5a8":"#af7545",mDark=white?"#a69785":"#77482e",mDeep=white?"#8a8075":"#5c3527"
 local(p,0,rest?46:0,()=>{
  const sway=Math.sin(t*1.6)*13,tipY=rest?-64:-36
  fill(p,`M-81 -94 C-110 -94 -109 -62 -132 -52 Q-151 -45 ${-150+sway} ${tipY+4} Q${-153+sway} ${tipY+11} ${-157+sway} ${tipY+4} C-155 -53 -142 -55 -133 -59 C-114 -71 -117 -105 -81 -104Z`,linear(p,-151,-100,-81,-33,c.mid,c.shade,c.deep),c.edge,.7)
  local(p,-153+sway,tipY,()=>fill(p,"M0 -6 Q-12 1 -5 15 Q-1 12 3 18 Q12 10 7 -3Z",radial(p,0,-1,19,mLight,mMid,mDark),mDeep,.7),1,1,sway*.035)
  if(!rest){paintLeg(p,fh,c);paintLeg(p,ff,c)}
  else for(const x of [-55,26,51])local(p,x,-47,()=>fill(p,"M-21 -17 Q-11 -29 8 -15 Q18 -8 28 -4 Q35 4 14 6 L-13 5 Q-26 1 -21 -17Z",linear(p,0,-28,0,6,c.highlight,c.mid,c.shade),c.edge,.8))
  softCoat(p,a,d,[-89,-127,207,129],c,84,"fur")
  if(!rest){paintLeg(p,hind,c,true);paintLeg(p,front,c,true)}
  coatGlow(p,d,-53,-98,41,43,c.highlight);coatGlow(p,d,32,-104,37,42,c.highlight)
  anatomyShade(p,d,"M-84 -106 C-55 -126 -37 -96 -50 -80 Q-58 -67 -75 -60Z",-57,-80,37,c.deep+"70");anatomyShade(p,d,"M28 -122 Q63 -116 64 -76 Q45 -64 27 -80Z",49,-85,32,c.deep+"66");guardHairs(p,a,d,[-92,-129,219,129],135,2.7,c.deep+"35",c.rim+"58")
  p.save();p.clip(new Path2D(d))
  fill(p,"M-72 -79 Q-37 -64 -8 -72 Q17 -63 38 -72 Q27 -48 -6 -53 Q-45 -49 -72 -79Z",linear(p,0,-80,0,-52,c.light+"30",c.highlight+"b0",c.mid+"30"));p.restore()
  stroke(p,"M-78 -95 Q-62 -112 -43 -106 Q-11 -100 9 -111",c.rim+"a0",1.5)
  local(p,head.x,head.y,()=>{
   // Long mane locks form a flowing anatomical mass rather than repeating rings.
   const mane="M-54 -12 Q-48 -29 -31 -38 L-39 -39 Q-22 -56 1 -51 L-3 -57 Q18 -57 32 -40 Q49 -39 48 -21 L56 -9 Q48 -8 52 5 Q59 19 46 24 L51 32 L36 31 Q30 45 15 52 L18 43 L1 58 L-8 45 L-24 53 L-27 37 L-42 42 Q-40 30 -54 20 L-48 16 L-65 4 L-54 -3Z"
   fill(p,mane,radial(p,-5,-25,68,mLight,mMid,mDark,mDeep),mDark,.95)
   // Tapered overlapping locks follow the growth direction from crown down neck.
   for(const [x,y,ex,ey,w] of [[-16,-46,-56,-8,13],[-4,-49,-42,23,14],[9,-46,-25,46,13],[22,-40,-8,49,12],[36,-31,13,53,11],[-38,-21,-58,15,12],[-24,-12,-39,36,13],[-9,7,-20,51,11],[7,10,2,53,11],[37,-18,46,27,9],[32,9,23,45,10]]){
    const lock=`M${x-w*.55} ${y} Q${x+w} ${y-9} ${x+w*.55} ${y+10} Q${(x+ex)/2+w} ${(y+ey)/2} ${ex} ${ey} Q${(x+ex)/2-w*.5} ${(y+ey)/2} ${x-w*.55} ${y}Z`
    fill(p,lock,linear(p,x,y,ex,ey,mLight,mMid,mDark,mDeep))
    if(a.detail!==false)for(let j=0;j<3;j++){const dx=(j-1)*w*.27;stroke(p,`M${x+dx} ${y+2} Q${(x+ex)/2+dx+4} ${(y+ey)/2} ${ex+dx*.15} ${ey-3}`,white?"#fff6dc78":"#e8ba7e70",.8)}
   }
   guardHairs(p,a,mane,[-66,-58,125,116],358,2.1,mDeep+"65",mLight+"70")
   for(const [x,y] of [[-12,-20],[22,-22]])local(p,x,y,()=>{
    fill(p,"M-9 4 C-15 -7 -10 -17 1 -16 Q12 -15 11 -6 L6 4Z",radial(p,-2,-12,25,c.highlight,c.mid,c.shade),c.edge,.85)
    fill(p,"M-6 0 Q-11 -9 -1 -14 Q10 -14 7 -2Z",white?"#bdada0":"#a97c62")
   },1,1,Math.sin(t*2+x)*.10)
   const face="M-21 -12 C-12 -30 13 -31 26 -20 Q32 -14 32 -5 L43 3 Q47 11 38 16 Q33 26 16 28 Q0 27 -13 15 Q-22 4 -21 -12Z"
   fill(p,face,radial(p,8,-15,51,c.highlight,c.light,c.mid,c.shade),c.edge,.9)
   fill(p,"M13 4 Q28 -1 40 3 Q48 11 36 19 Q24 24 12 21 Q3 19 4 14Z",radial(p,22,6,31,white?"#fffdf1":"#ffeabd",c.highlight,c.mid))
   if(a.action==="yawn"){
    const yawn=Math.sin(t*1.5)**2
    fill(p,`M10 13 Q25 17 40 12 Q39 ${20+12*yawn} 25 ${22+10*yawn} Q12 ${23+8*yawn} 10 13Z`,linear(p,0,13,0,33,"#604846","#987579"),c.edge,.65)
   }
   fill(p,"M29 1 Q40 -1 44 6 Q40 13 32 12 L26 6Z",radial(p,35,3,12,"#9b786b","#665049","#493b39"))
   wildlifeEye(p,a,18,-10,4.5,white?"#9cb8b7":"#c29a53")
   guardHairs(p,a,face,[-22,-31,70,59],103,2.3,c.deep+"45",c.rim+"55");stroke(p,"M8 -15 Q18 -20 27 -12 M33 12 Q30 21 20 18 M32 18 Q37 22 42 16",c.deep,1.2)
   if(a.detail!==false)for(let i=0;i<4;i++){oval(p,17+i*3,12+i%2*4,.8,.7,c.deep);stroke(p,`M${19+i} ${12+i*2} Q${5-i*2} ${7+i*5} ${-4-i*3} ${10+i*5}`,white?"#fffaf1b0":"#f9e7c299",.7)}
  },head.size,head.size,head.angle)
  if(!rest)legDebug(p,a,fh,ff,hind,front)
 })
}
export const whiteLion=(p:Pen,a:AnimalPose)=>lion(p,a,true)

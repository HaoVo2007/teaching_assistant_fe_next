import { drawPerson, glow, ink, shade } from "../cartoon-art"
import { drawTags, placeTag, tagFont, type NameTag } from "../marble-race/name-labels"
import { runnerPosition, passGrips, gripAt, smooth } from "./movement"
import { fuseSeconds, sample, type Round } from "./round"

type Pen = CanvasRenderingContext2D
const tau = Math.PI*2
const palette = ["#f77d77","#61d5c2","#a98efe","#ffc153","#5fbcff","#ed87c1","#9bc956"]
const gold = "#ffe699"
function oval(p: Pen,x:number,y:number,rx:number,ry:number,fill:string|CanvasGradient) {
  p.fillStyle=fill
  p.beginPath(); p.ellipse(x,y,rx,ry,0,0,tau); p.fill()
}

export function arrange(p: Pen, names: string[], ids: number[]) {
  const n=names.length
  const rx=Math.min(382,223+n*7), ry=Math.min(175,116+n*2.5)
  p.font=tagFont
  const seats=names.map((text,i)=>{
    const angle=-Math.PI/2+i*tau/n
    const dx=Math.cos(angle), dy=Math.sin(angle)
    const x=480+dx*rx, y=310+dy*ry
    // Tangential clearance accounts for the closer spacing at the ends of an ellipse.
    const scale=Math.min(1.72, Math.hypot(rx*dy,ry*dx)*tau/n/(Math.abs(dy)*30+Math.abs(dx)*46)*.81)
    return {x,y,dx,dy,scale,text,labelWidth:p.measureText(text).width,id:ids[i],color:palette[ids[i]%palette.length]}
  })
  return {seats,rx,ry,tags:labelsAt(seats)}
}
type Seat = {x:number;y:number;dx:number;dy:number;scale:number;text:string;color:string;labelWidth:number}
function labelsAt(seats:Seat[], sender?:number, receiver?:number){

  const occupied=seats.map(s=>({x:s.x-15*s.scale,y:s.y-43*s.scale,w:30*s.scale,h:48*s.scale}))
  occupied.push({x:419,y:13,w:122,h:48})
  const tags:NameTag[]=[]
  for(const s of seats) {
    if(!s.text) continue
    const rect=placeTag(s.x+s.dx*12,s.y+(s.dy<0?-44*s.scale:5),2,s.labelWidth,occupied,{width:960,height:540})
    if(rect){
      occupied.push(rect)
      const color=s===seats[sender ?? -1]?gold:s===seats[receiver ?? -1]?"#86efff":s.color
      tags.push({...rect,text:s.text,color})
    }
  }
  return tags
}
type Ring=ReturnType<typeof arrange>

function stage(p:Pen,t:number,heat:number) {
  p.fillStyle=shade(p,0,540,"#202456","#463574","#162443");p.fillRect(0,0,960,540)
  for(let i=0;i<6;i++){
    const x=60+i*168, sway=Math.sin(t*(.36+heat*.2)+i)*45
    const beam=p.createLinearGradient(x,15,x+sway,360)
    beam.addColorStop(0,palette[i]+"88");beam.addColorStop(1,palette[i]+"00")
    p.fillStyle=beam;p.beginPath();p.moveTo(x-9,12);p.lineTo(x+9,12);p.lineTo(x+sway+94,388);p.lineTo(x+sway-94,388);p.fill()
    oval(p,x,13,14,8,"#131b38");oval(p,x,16,10,4,palette[i])
  }
  for(let i=0;i<48;i++)oval(p,(i*131+31)%960,(i*41)%208,1.6,2,i%3===0?gold:"#c2b9eb")
  for(const side of [0,960]){
    p.save();p.translate(side,0);p.scale(side?-1:1,1)
    ink(p,"M0 0H191Q164 40 123 51Q89 64 69 113Q48 162 0 172Z",shade(p,0,170,"#ff8291","#c54670","#702f62"),"#653051",3)
    ink(p,"M8 150Q58 102 81 55Q99 29 141 5Q85 25 59 69Q34 117 8 150Z","#ff9d96aa")
    p.restore()
  }
  oval(p,480,347,448,184,"#191c38")
  oval(p,480,333,448,188,shade(p,140,521,"#ffebb9","#ffb169","#b76a62"))
  oval(p,480,321,441,183,shade(p,137,504,"#a9ecdc","#5cbfba","#3b939f"))
  oval(p,480,319,417,164,"#d3ffed66");oval(p,480,319,412,160,shade(p,147,486,"#a6e2ce","#83cfba","#65b5b4"))
  p.save();p.translate(480,317);p.scale(1,.49)
  for(const radius of [122,128]){
    p.strokeStyle="#e2ffde66";p.lineWidth=2;p.beginPath();p.arc(0,0,radius,0,tau);p.stroke()
  }
  ink(p,"M0 -39Q3 -39 14 -15L41 -11Q45 -10 41 -5L21 13 26 40Q25 44 21 42L0 30 -24 42Q-28 41 -26 36L-21 13 -42 -8Q-44 -13 -38 -13L-14 -16 -3 -38Z",shade(p,-42,43,"#e3f5cb","#c2e5be","#a8d7b2"),"#9ad3ad",2)

  for(let i=0;i<12;i++){
    p.rotate(tau/12)
    ink(p,"M0 -54Q-8 -65 -11 -93Q0 -88 11 -93Q7 -65 0 -54Z","#f8fad359")
  }
  p.restore()
  for(let i=0;i<24;i++){
    const a=i*Math.PI/23
    oval(p,480+443*Math.cos(a),335+180*Math.sin(a),4.5,3.8,i%3===0?gold:"#fff4d1")
  }
}

function mascot(p:Pen,x:number,y:number,size:number,t:number,heat:number,pulse:number,angle:number) {
  p.save();p.translate(x,y);p.rotate(angle);p.scale(size*(1+pulse),size*(1-pulse*.48))
  ink(p,"M-18 4Q-29 -2 -32 3Q-34 9 -24 12L-16 10ZM17 5Q25 8 28 1Q32 -4 34 2Q35 13 20 13Z","#ecba87","#573952",1.6)
  ink(p,"M-21 -5C-21 -19 -10 -26 4 -24C19 -24 27 -12 26 3C26 17 14 24 0 23C-17 23 -26 12 -21 -5Z",glow(p,1,-2,26,"#b5c5e8","#505c85","#23213b"),"#202035",2.4)
  ink(p,"M-15 -12Q-14 -19 -4 -20Q-1 -19 -4 -16Q-11 -15 -15 -12Z","#e8f5ffbb")
  ink(p,"M-3 -22L-2 -29Q4 -33 12 -28L10 -21Z",shade(p,-30,-20,"#fff0ad","#edb86c","#b87152"),"#513746",1.6)
  p.strokeStyle="#f0c88b";p.lineWidth=2.8;p.beginPath();p.moveTo(6,-29);p.bezierCurveTo(6,-43,20,-29,20,-42);p.stroke()
  p.save();p.translate(20,-42);p.rotate(t*6)
  ink(p,"M0 -9L2 -3 8 -5 5 0 10 3 3 4 2 10 -1 4 -8 6 -5 1 -10 -2 -3 -3Z",heat>.7?"#fff6a8":"#ffbd55");p.restore()
  for(const eye of [-8,10]){
    oval(p,eye,-3,5.6,6+heat*2,"#fff9ee")
    oval(p,eye+Math.sin(t*(2+heat*5))*1.8,-2,2.6,3.9,"#343149")
    oval(p,eye+.2,-4,1,1,"white")
  }
  ink(p,heat>.65?"M-3 11Q0 2 6 8Q10 19 1 18Q-4 18 -3 11Z":"M-6 8Q3 13 12 5Q6 22 -6 8Z","#762e49")
  oval(p,-14,5,4,2,"#eb9fa7");oval(p,17,5,4,2,"#eb9fa7")
  if(heat>.46)ink(p,"M18 -16Q16 -25 20 -27Q25 -17 21 -15Z","#9febff")
  p.restore()
}

function burst(p:Pen,x:number,y:number,age:number,small:boolean) {
  const k=Math.min(1,age/(small?.55:1.55))
  if(k<0||k>=1)return
  p.save();p.translate(x,y);p.globalAlpha=1-k
  p.strokeStyle="#fff4ad";p.lineWidth=4*(1-k)+1
  p.beginPath();p.arc(0,0,(small?38:127)*k,0,tau);p.stroke()
  for(let i=0;i<(small?9:45);i++){
    const a=i*2.399, r=(small?42:125)*(1-(1-k)**2)*(.45+i%7*.09)
    const px=Math.cos(a)*r, py=Math.sin(a)*r-15*k+32*k*k
    if(i%3===0)oval(p,px,py,6+7*k,6+5*k,"#fff1d7")
    else {
      p.save();p.translate(px,py);p.rotate(a+k*4)
      ink(p,i%3===1?"M0 -5L2 -1 6 0 2 2 1 6 -1 2 -5 1 -2 -2Z":"M-2 -4Q1 -5 3 -2L2 4 -3 3Z",palette[i%7]);p.restore()
    }
  }
  p.restore()
}

export function drawStage(p:Pen,ring:Ring,round:Round|null,time:number,preview=false,ambient=time, locale:"vi"|"en"="vi") {
  const seats=round && !preview ? ring.seats.map((s,i)=>({...s,...runnerPosition(round,i,ring.seats.length,time,ring.rx,ring.ry)})) : ring.seats
  if(!seats.length)return
  const frame=round && sample(round,time)
  const from=seats[frame?.pass.from ?? 0], to=seats[frame?.pass.to ?? 0]
  const f=frame?.flight ?? 0, trick=frame?.pass.trick, wind=frame ? Math.min(1,frame.progress/frame.windup) : 0
  const flourish=Math.sin(Math.PI*wind)
  const heat=Math.min(1,time/fuseSeconds), blast=frame?.blast ?? -1
  const shock=blast>=0 || trick==="smoke" && wind>.35 && wind<1
  // Fix the throw direction for this pass even if the runners cross in screen space.
  const releaseTime=frame ? frame.pass.start+frame.windup*(frame.pass.end-frame.pass.start) : 0
  const releaseX=(index:number)=>round && !preview
    ? runnerPosition(round,index,seats.length,releaseTime,ring.rx,ring.ry).x : ring.seats[index].x
  const direction=frame && releaseX(frame.pass.to)<releaseX(frame.pass.from) ? -1 : 1
  const grips=passGrips(direction,frame?.progress ?? 0,frame?.windup ?? .31)
  const pushBack=trick==="swell"?flourish*12:0
  const scoop=trick==="bounce"?Math.sin(Math.PI*f)*11:0
  // Apply the action to the body before locating its hands, including on a paused frame.
  if(frame && !preview){
    from.x+=from.dx*pushBack
    to.x-=to.dx*scoop
    to.y-=to.dy*scoop
  }
  const a=gripAt(from,grips.thrower), b=gripAt(to,grips.catcher)
  const size=preview?2.25:Math.min(1.15,.55+((1-f)*from.scale+f*to.scale)*.31)
  a.y-=size*10; b.y-=size*10
  // Curve toward the empty centre of the ring, with a loft for the high throw.
  const bend=4*f*(1-f)
  const cx=(a.x+b.x)*.5, cy=(a.y+b.y)*.5
  const arc=(trick==="lob"?92:38)*Math.min(1,Math.abs(b.x-a.x)/160+.25)
  let bx=a.x+(b.x-a.x)*f+(480-cx)*.46*bend
  let by=a.y+(b.y-a.y)*f+((300-cy)*.46-arc)*bend
  if(trick==="bounce") by+=bend*(arc+54-32*Math.abs(Math.sin(f*3*Math.PI)))
  if(trick==="spin"){bx+=Math.sin(wind*tau)*13*flourish;by-=flourish*12}
  const wobble=heat>.67?Math.sin(time*39)*heat*1.7:0
  const finalZoom=smooth((time-(fuseSeconds-3))/.85)
  const zoom=1+.18*finalZoom+.14*smooth(blast)
  const focusX=from.x+(to.x-from.x)*f, focusY=from.y+(to.y-from.y)*f-23
  // Clamp the camera to the stage; the clock and role badges stay in screen space.
  const panX=Math.min(0,Math.max(960*(1-zoom),480-zoom*focusX))
  const panY=Math.min(0,Math.max(540*(1-zoom),270-zoom*focusY))
  p.save()
  p.translate(panX+(blast>=0?Math.sin(blast*42)*Math.max(0,1-blast*3)*5:0),panY)
  p.scale(zoom,zoom)
  stage(p,ambient,heat)
  for(const [i,s] of seats.entries()){
    const holder=s===from && f===0, receiving=s===to && f>.5
    const dizzy=blast>=0 && s===to || trick==="spin" && holder && flourish>.3
    const reach=holder?wind:receiving?Math.sin(Math.PI*(f-.5)):0
    const strain=holder && trick==="cling"?Math.sin(time*39)*flourish:0
    const step=Math.sin(ambient*(heat>.6?14:3)+i*3.1)
    const catchBeat=receiving && frame ? Math.sin(Math.PI*Math.max(0,(frame.progress-.86)/.14)) : 0
    const startled=shock||receiving||holder&&heat>.48
    const carrying=frame?.carrier===i, next=frame?.receiver===i
    if(frame && (carrying || next) && blast<0){
      const accent=carrying?gold:"#74eaff"

      p.save();p.translate(s.x,s.y+2);p.scale(1,.32)
      const r=20*s.scale+3
      oval(p,0,0,r,r,carrying?"#ffcd5688":"#51eaff77")
      p.strokeStyle=accent;p.lineWidth=3.4
      if(next)p.setLineDash([5,4])
      p.beginPath();p.arc(0,0,r,0,tau);p.stroke()
      p.restore()
    }
    oval(p,s.x,s.y+3,13*s.scale,4*s.scale,"#34577440")
    p.save()
    const active=!!frame && (s===from || s===to)
    const grip=active ? (s===from && (s!==to || f<.5) ? grips.thrower : grips.catcher) : undefined
    p.translate(s.x+strain,s.y+(shock?-3:0))
    p.scale(s.scale*(1+.055*catchBeat),s.scale*(1-.065*catchBeat+.015*step))
    p.rotate(strain*.04+(holder?-.1*s.dx*reach:0)+(trick==="spin"&&holder?Math.sin(wind*tau)*.3:0))
    drawPerson(p,s.id,s.color,step*(frame ? .84 : .24),Math.sign(bx-s.x),startled,undefined,{
      grip,reach:-s.dx*reach,blink:(ambient+i*.431)%3.9<.11,dizzy,
    })
    if(blast>=0 && s===to){
      ink(p,"M-10 -34L-13 -43 -6 -40 -4 -48 1 -40 8 -45 7 -36Z","#574457")
      oval(p,-5,-23,4,1.7,"#766077aa");oval(p,8,-21,3,2,"#766077aa")
    }
    p.restore()
  }
  if(!preview)drawTags(p,frame ? labelsAt(seats,frame.carrier,frame.receiver) : ring.tags)
  if(blast<0){
    if(bend>.25){
      p.save();p.translate(bx,by);p.rotate(Math.atan2(b.y-a.y,b.x-a.x))
      for(let i=0;i<3;i++){
        p.fillStyle="#fff6dba6";p.fillRect(-42-i*4,-9+i*8,11+bend*8,2)
      }
      p.restore()
    }
    oval(p,bx,by+28+bend*arc,14*size,3.5*size,"#38577933")
    const pulse=.06*Math.sin(time*(4+heat*10))+bend*.07
    const growth=trick==="swell"?flourish*.53:0
    if(!(trick==="smoke" && wind>.44 && wind<.76))
      mascot(p,bx+wobble,by,size*(1+growth+Math.max(0,heat-.85)*1.6),ambient,heat,pulse,Math.sin(f*Math.PI*2)*(trick==="lob"?.65:.25))
    if(trick==="smoke" && frame)burst(p,bx,by,(frame.progress-frame.windup*.39)*(frame.pass.end-frame.pass.start),true)
  } else {
    burst(p,bx,by,blast,false)
    if(blast<.12){p.fillStyle=`rgba(255,246,202,${.45*(1-blast/.12)})`;p.fillRect(0,0,960,540)}
  }
  p.restore()
  if(!preview){
    if(frame && blast<0){
      const english=locale==="en"
      const title=f>0 && f<1 ? (english?"THROWING":"ĐANG NÉM") : (english?"HOLDING":"ĐANG GIỮ BOM")
      roleBadge(p,220,title,seats[frame.carrier].text,gold)
      if(frame.receiver!==undefined)roleBadge(p,740,english?"UP NEXT":"SẮP NHẬN",seats[frame.receiver].text,"#86efff")
    }
    p.save();p.translate(480,35)
    ink(p,"M-36 -22H33Q56 -22 56 0Q56 21 35 21H-36Q-56 21 -56 0Q-56 -22 -36 -22Z","#302950",gold,2.4)
    p.font="900 26px system-ui";p.textAlign="center";p.textBaseline="middle";p.fillStyle=heat>.84?"#ffae98":"#fff5ce"
    p.fillText("0:"+String(Math.max(0,Math.ceil(fuseSeconds-time))).padStart(2,"0"),0,0);p.restore()
  }
}


function roleBadge(p:Pen,x:number,title:string,name:string,color:string) {
  p.save()
  p.translate(x,34)
  p.beginPath();p.roundRect(-167,-26,334,52,16)
  p.fillStyle="#272444f5";p.fill();p.strokeStyle=color;p.lineWidth=2;p.stroke()
  p.textAlign="center";p.textBaseline="middle"
  p.fillStyle=color;p.font="800 12px system-ui";p.fillText(title,0,-12)
  p.fillStyle="#fff";p.font="850 23px system-ui";p.fillText(name,0,8,310)
  p.restore()
}

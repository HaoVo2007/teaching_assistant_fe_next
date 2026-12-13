import { drawPerson } from "../cartoon-art"
import { drawTags, placeTag, tagFont, type NameTag } from "../marble-race/name-labels"
import type { Mission } from "./mission"

type Pen = CanvasRenderingContext2D
const oval = (p:Pen,x:number,y:number,a:number,b:number,color:string) => {
  p.beginPath()
  p.ellipse(x,y,a,b,0,0,Math.PI*2)
  p.fillStyle=color
  p.fill()
}
function box(p:Pen,x:number,y:number,w:number,h:number,r:number,color:string) {
  p.fillStyle=color
  p.beginPath()
  p.roundRect(x,y,w,h,r)
  p.fill()
}
const paint = ["#f18c81","#eebc6a","#7dbdb4","#b29cde","#78b4e0"]
function citizen(p:Pen,i:number,t:number,up:boolean,strain:boolean) {
  drawPerson(p,i,paint[i%5],Math.sin(t*9+i),up?-1:.6,strain)
}
export function drawCity(p:Pen,m:Mission) {
  const t=m.time,a=m.age,phase=m.phase
  const dark=phase==="city"?.52:phase==="blackout"?.52+.48*Math.min(1,a/2):1
  p.save()
  if (phase==="beamUp") {
    const zoom = 1 + .11 * Math.min(1,a)
    p.translate(m.ship*(1-zoom),145*(1-zoom))
    p.scale(zoom,zoom)
  }
  if(phase==="blackout") p.translate(Math.sin(a*25)*2*(1-dark),0)
  const sky=p.createLinearGradient(0,0,0,360)
  sky.addColorStop(0,"#62cffa");sky.addColorStop(1,"#f9e7ce")
  p.fillStyle=sky;p.fillRect(-3,0,966,540)
  oval(p,735,68,34,34,"#fff1a1")
  for(let i=0;i<8;i++) oval(p,(i*139+t*4)%1080-50,56+i%3*34,45,12,"#fff9")
  p.fillStyle=`rgba(35,23,81,${dark*.94})`;p.fillRect(-3,0,966,360)
  for(let i=0;i<43;i++) oval(p,i*71%960,i*37%170,1.4,1.4,`rgba(255,248,194,${dark})`)
  oval(p,735,68,24,24,"#fff4c0")
  for(let i=0;i<15;i++){
    const x=i*71-18,h=72+i*47%107,y=315-h
    box(p,x,y,63,h+5,10,paint[i%5])
    box(p,x-3,y,69,9,4,["#ac6278","#617da8","#668f84"][i%3])
    for(let row=0;row<Math.floor((h-30)/24);row++) for(let col=0;col<3;col++)
      box(p,x+7+col*18,y+17+row*24,12,16,4,dark>(i+col+row)%9/10+.06?"#555276":"#fff2b1")
    box(p,x+8,290,46,25,4,"#655781")
    for(let j=0;j<5;j++) box(p,x+4+j*11,283,12,12,4,j%2?"#fff3c4":paint[(i+1)%5])
  }
  p.fillStyle="#708399";p.fillRect(0,315,960,37)
  for(let i=0;i<4;i++){
    const x=(t*(i%2?47:-36)+i*265+9600)%1100-65
    box(p,x,321,40,13,5,paint[i]);box(p,x+8,315,23,12,5,"#c5eff1")
    for(const dx of [8,31]) oval(p,x+dx,335,4,4,"#434665")
  }
  p.fillStyle="#efcbb4";p.fillRect(0,352,960,188)
  for(let i=0;i<9;i++){
    const x=i*122+12
    box(p,x,275,7,48,3,"#947260")
    oval(p,x+3,272,22,26,"#76ad8c")
    box(p,x+47,282,3,65,1,"#68667b")
    oval(p,x+49,280,7,9,dark>.8 || (phase==="blackout" && Math.sin(a*9+i)>.55)?"#88909f":"#fff0ac")
  }
  p.fillStyle=`rgba(38,32,81,${dark*.35})`;p.fillRect(0,135,960,405)
  const active=phase!=="city"&&phase!=="blackout"
  const target=m.people[m.focus]
  const shipY=phase==="arrival"?-65+166*Math.min(1,a/2.3):102+Math.sin(t*2)*4
  const struggle=phase==="struggle"
  const beaming=["scan","lock","lift","struggle","beamUp"].includes(phase)
  if(beaming){
    const bx=phase==="scan"?m.ship+Math.sin(t*4)*75:(target?.x??m.ship)
    const by=phase==="scan"?440:target.y
    const light=p.createLinearGradient(0,shipY,0,by)
    light.addColorStop(0,"#ceffbecc");light.addColorStop(1,struggle?"#97ffb870":"#b2fff640")
    p.fillStyle=light;p.beginPath();p.moveTo(m.ship-10,shipY);p.lineTo(bx-39,by);p.lineTo(bx+39,by);p.lineTo(m.ship+10,shipY);p.fill()
    if(phase!=="scan") {
      for(let j=0;j<18;j++){
        const h = (j/18 + t*.42)%1
        oval(p,bx+(m.ship-bx)*h+Math.sin(j*17+t*3)*26*(1-h),by+(shipY-by)*h,2,3,"#dcffd7")
      }
    }
    for(let j=0;j<6;j++){
      const k=1-(t* (struggle?1:.55)+j/6)%1
      p.strokeStyle="#c7ffceb5";p.lineWidth=2;p.beginPath()
      p.ellipse(m.ship+(bx-m.ship)*k,shipY+(by-shipY)*k,9+k*30,2+k*4,0,0,Math.PI*2);p.stroke()
    }
  }
  const labels: NameTag[] = []
  for(const [i,c] of m.people.entries()){
    // Decorative passers-by duck behind the shopfronts as the saucer approaches.
    if(c.hidden || (!c.name && i%4===0 && active && a>.6 && Math.sin(t*.7+i)>.1))continue
    const focused=i===m.focus && !["city","scan","blackout","arrival"].includes(phase)
    let lift=0
    if(focused){
      if(phase==="lift")lift=.4*Math.min(1,a/1.3)
      if(struggle)lift=.4+.22*Math.min(1,a/3)+.045*Math.sin(a*8)
      if(phase==="escape")lift=.62*(1-Math.min(1,a/.85))**2
      if(phase==="beamUp")lift=.62+.38*Math.min(1,a/.95)
    }
    const y=c.y-(c.y-shipY)*lift
    oval(p,c.x,c.y+2,10-lift*6,3,"#48395742")
    p.save();p.translate(c.x+(focused&&struggle?Math.sin(t*35)*3:0),y)
    if(focused&&lift) p.rotate(Math.sin(t*13)*.26)
    p.scale(c.direction,1)
    const resting = phase==="city" && Math.sin(t*.7+c.beat)<=-.42
    citizen(p,i,phase==="blackout" || resting ? 0 : t*(focused&&struggle?2:1),dark>.4,focused&&lift>0)
    p.restore()
    if(c.name){
      p.font=tagFont
      const rect=placeTag(c.x,y-19,19,p.measureText(c.name).width,labels,{width:960,height:540})
      if(rect) labels.push({...rect,text:c.name,color:focused?"#daff99":paint[i%5]})
    }
  }
  drawTags(p,labels)
  if(active){
    p.save();p.translate(m.ship+(phase==="escape"?Math.sin(t*30)*5:0),shipY-(phase==="beamUp"?Math.max(0,a-1)*90:0))
    const size=phase==="arrival"?.32+.68*Math.min(1,a/2.3):1
    p.scale(size,size)
    oval(p,0,-10,57,38,"#9be7ea");oval(p,-6,-14,39,25,"#73c4a9")
    for(const x of [-17,4])oval(p,x,-19,4,6,"#384964")
    oval(p,0,5,95,24,"#644e99");oval(p,0,0,96,18,"#af99e5")
    for(let i=0;i<7;i++)oval(p,-72+i*24,6+Math.sin(i*Math.PI/6)*4,6,4,i%2?"#adffb1":"#fff7aa")
    const closing=phase==="caught"?1:phase==="beamUp"?Math.min(1,Math.max(0,(a-.9)*3)):0
    oval(p,0,18,27,5,"#74639b")
    oval(p,0,18,27*(1-closing),5*(1-closing),"#c1ffc7")
    if(phase==="caught"){
      for(let i=0;i<12;i++){
        const angle=i*Math.PI/6
        const dist=75+(a*45+i*9)%55
        oval(p,Math.cos(angle)*dist,Math.sin(angle)*dist*.55,3,2,i%2?"#fff299":"#9dffba")
      }
    }
    p.restore()
  }
  p.restore()
}

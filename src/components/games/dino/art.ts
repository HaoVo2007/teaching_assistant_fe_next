import { drawPerson, ink, shade } from "../cartoon-art"
import { obstacles, type Chase } from "./chase"
import { frameChase } from "../chase-camera"
import { movingNameTags } from "../moving-name-tags"

type Pen=CanvasRenderingContext2D
const colors=["#f08064","#7594da","#c079b0","#379f94","#e3a538","#9075b9"]
function oval(p:Pen,x:number,y:number,a:number,b:number,color:string,angle=0){
  p.fillStyle=color;p.beginPath();p.ellipse(x,y,a,b,angle,0,Math.PI*2);p.fill()
}
function limb(p:Pen,x:number,y:number,endX:number,endY:number,size:number,color:string){
  p.strokeStyle=color;p.lineWidth=size;p.lineCap="round";p.beginPath();p.moveTo(x,y);p.lineTo(endX,endY);p.stroke()
}
function shape(p:Pen,points:number[][],color:string){
  p.beginPath();for(const [x,y] of points)p.lineTo(x,y)
  p.closePath();p.fillStyle=color;p.fill()
}
function rex(p:Pen,s:Chase){
  const holding=s.phase==="hold", step=Math.sin(s.time*(s.phase==="pounce"?15:9))
  const slip=s.phase==="run"?Math.max(0,1-Math.abs(s.age-4.5)*2):0
  p.save();p.translate(s.rexX,s.rexY+Math.abs(step)*3)
  p.rotate(slip*.47 + (s.phase==="escape" ? Math.sin(Math.min(1,s.age)*Math.PI)*.48 : 0))
  if(holding){
    const sit=Math.min(1,s.age*3)
    p.scale(1,1-sit*.17)
    p.rotate(-sit*.08)
  }
  oval(p,-7,1,58,10,"#53573939")
  const outline="#314f4a"
  const hide=shade(p,-117,-26,"#b7df85","#68b287","#347c79")
  // The tail, hip and raised neck read as one silhouette at classroom scale.
  p.save();p.translate(12-step*9,0)
  ink(p,"M-14 -54 C9 -61 21 -40 7 -24 L3 -11 Q23 -9 18 -2 Q5 3 -12 -1 L-15 -22 Q-27 -39 -14 -54Z","#45877a",outline,2)
  p.restore()
  ink(p,"M-128 -92 C-110 -88 -94 -65 -65 -69 C-54 -72 -52 -90 -33 -99 C-12 -111 13 -94 24 -117 Q37 -139 53 -124 L54 -83 C45 -61 31 -36 5 -32 C-20 -24 -44 -37 -59 -46 C-94 -46 -121 -66 -128 -92Z",hide,outline,2.6)
  ink(p,"M-125 -88 Q-96 -55 -65 -57 C-36 -61 -25 -34 4 -41 Q26 -43 44 -68 Q29 -30 1 -32 Q-30 -28 -60 -46 Q-102 -49 -125 -88Z","#c1d89c")
  ink(p,"M-92 -68 Q-85 -60 -84 -56 Q-77 -58 -77 -64 L-84 -68ZM-55 -82 Q-43 -80 -36 -70 Q-35 -81 -44 -92ZM-29 -99 Q-17 -92 -13 -77 Q-8 -87 -14 -101ZM1 -100 Q11 -90 11 -82 Q19 -88 16 -103Z","#397f76")
  p.save();p.translate(step*9,Math.abs(step)*2)
  ink(p,"M-46 -64 C-32 -81 -6 -69 -7 -52 C-6 -41 -19 -32 -21 -26 L-15 -13 Q-8 -11 -1 -10 Q8 -3 -2 0 L-24 0 Q-31 -2 -30 -10 L-37 -27 C-49 -37 -53 -51 -46 -64Z",shade(p,-71,0,"#9dcd80","#68aa79","#478677"),outline,2.3)
  ink(p,"M-14 -5 Q-8 -12 -5 -4 L-4 -1 L-13 -1ZM-3 -5 Q3 -11 6 -4 Q6 -1 -2 -1Z","#f7d49a",outline,1)
  p.restore()
  const bite=holding?0:s.phase==="roar"||s.phase==="pounce"?.36:Math.max(0,step)*.12
  p.save();p.translate(34,-96);p.rotate(bite)
  ink(p,"M-4 -1 Q14 4 61 -2 Q66 14 51 19 C27 27 3 23 -4 9Z","#9abe81",outline,2.2)
  ink(p,"M0 0 Q27 3 59 -2 Q56 12 42 14 Q14 20 0 7Z","#763c50")
  ink(p,"M14 12 Q28 3 42 10 Q33 17 16 16Z","#ee9190")
  p.restore()
  ink(p,"M17 -102 C12 -117 20 -137 39 -139 Q55 -145 64 -132 C73 -131 85 -139 96 -131 Q109 -121 106 -108 Q104 -96 91 -95 Q69 -93 51 -96 Q40 -85 26 -89 Q20 -93 17 -102Z",shade(p,-141,-88,"#d1e49a","#89c588","#579f82"),outline,2.5)
  ink(p,"M23 -119 Q24 -135 40 -135 Q50 -135 53 -128 Q37 -130 26 -117Z","#eff6bd")
  ink(p,"M30 -116 C30 -129 46 -134 51 -122 Q56 -105 42 -104 Q31 -102 30 -116Z","#fffae4",outline,1.8)
  oval(p,44,-117,6.3,8.2,"#b78442");oval(p,45,-117,4.2,6.2,"#243e45");oval(p,46,-120,2,2,"white")
  ink(p,"M56 -97 Q61 -95 65 -97 Q62 -82 56 -97ZM82 -96 Q88 -94 92 -96 Q88 -84 82 -96Z","#fff3cc",outline,1)
  oval(p,96,-117,3,2.1,"#416f62",-.3)
  oval(p,37,-100,5,2.5,"#edb690")
  ink(p,"M68 -126 Q80 -131 91 -128 Q77 -127 70 -123Z","#d8ecaf")
  ink(p,"M16 -71 Q24 -76 27 -64 L38 -63 Q42 -68 44 -64 Q48 -57 38 -55 L24 -55 Q18 -56 16 -62Z","#80ba86",outline,2)
  p.restore()
}
export function valleyPainter(p: Pen, names: string[]) {
  const paintTags = movingNameTags(p, names, { connectors: false })
  return (scene: Chase) => drawValley(p, scene, paintTags)
}

function drawValley(p: Pen, s: Chase, paintTags: ReturnType<typeof movingNameTags>) {
  const t=s.time,d=s.distance
  const erupt=s.phase==="roar" || (s.phase==="run" && s.age>5 && s.age<6.5)
  p.save()
  const shake=erupt||s.phase==="hold"&&s.age<.3 ? Math.sin(t*27)*2:0
  const focus = s.runners[s.focus]
  const aiming = !!focus && !focus.captured && !focus.escaped && s.zoom > 1.035 &&
    (s.phase === "run" || s.phase === "pounce" || s.phase === "escape" || s.phase === "hold" || s.phase === "search")
  const camera = frameChase(s.zoom, { x: s.rexX + 36, y: s.rexY }, focus ?? { x: 480, y: 270 }, Math.min(1, (s.zoom - 1) / .11))
  const offsetY = camera.y + shake
  p.translate(camera.x, offsetY)
  p.scale(s.zoom, s.zoom)
  const sky=p.createLinearGradient(0,0,0,540)
  sky.addColorStop(0,"#6bc9ea");sky.addColorStop(.48,"#ffedc5");sky.addColorStop(1,"#9ed776")
  p.fillStyle=sky;p.fillRect(-5,-5,970,550)
  oval(p,775,66,34,34,"#fff0a4")
  for(let i=0;i<8;i++)oval(p,((135*i+1200-d*.07)%1200+1200)%1200-60,46+i%3*28,53,11,"#fff9")
  const vx=530-d*.06
  shape(p,[[vx-195,242],[vx-26,98],[vx+22,95],[vx+168,230]],"#817e8c")
  shape(p,[[vx-36,108],[vx-26,98],[vx+22,95],[vx+40,118],[vx+8,109],[vx-3,128],[vx-9,106]],"#f59969")
  for(let i=0;i<6;i++){
    const age=(t*.36+i/6)%1
    oval(p,vx+age*45,94-age*78,8+age*14,6+age*10,erupt?"#db9978aa":"#e4d8c9aa")
    if(erupt)oval(p,vx+Math.sin(i*5)*age*80,92-Math.sin(age*Math.PI)*66,4,3,"#ffad54")
  }
  for(let i=0;i<7;i++)oval(p,i*211-110-d*.12%211,244,158,66+i%3*15,"#77ad8a")
  p.fillStyle="#acdb82";p.fillRect(0,239,960,303)
  for(let i=0;i<10;i++){
    const x=i*118-d*.48%118-43
    limb(p,x,252,x+6,190,9,"#907255")
    for(let j=0;j<5;j++)oval(p,x+6+Math.cos(j*1.6)*17,187+Math.sin(j*1.6)*8,25,8,"#438c70",j*.8)
  }
  if(s.phase==="roar")for(let i=0;i<7;i++){
    const x=120+i*56+s.age*62,y=170-i*5-s.age*32
    limb(p,x-6,y-3,x,y+Math.sin(t*8)*4,2,"#48647a");limb(p,x,y+Math.sin(t*8)*4,x+6,y-3,2,"#48647a")
  }
  oval(p,495,401,730,114,"#eac993")
  for(let i=0;i<19;i++){
    const x=i*64-d%64,y=308+i%5*42
    oval(p,x,y,6,3,"#cba977");oval(p,x+4,y-4,2,2,"#cba977")
  }
  for(const o of obstacles(d)){
    if(o.type===0){limb(p,o.x-25,o.y,o.x+23,o.y-8,13,"#9b6943");oval(p,o.x+24,o.y-8,5,7,"#efd196")}
    else if(o.type===1){oval(p,o.x,o.y,20,17,"#889792",t);oval(p,o.x+Math.cos(t*4)*9,o.y+Math.sin(t*4)*9,5,3,"#b8c4b6")}
    else if(o.type===2) oval(p,o.x,o.y,39,11,"#997354")
    else {
      limb(p,o.x-34,o.y,o.x+31,o.y-29,12,"#855838")
      limb(p,o.x+8,o.y-18,o.x+3,o.y-37,5,"#855838")
      oval(p,o.x+33,o.y-33,23,14,"#559856")
    }
  }
  for(let i=0;i<7;i++){
    const x=i*177-d%177
    const sway=erupt?Math.sin(t*18+i)*4:0
    oval(p,x+sway,493,29,12,"#649c61");oval(p,x+13+sway,488,17,13,"#75b269")
    if(i%3===1){oval(p,x+34,494,7,10,"#fff0bc");oval(p,x+36,491,2,3,"#ba9673")}
  }
  if(s.phase!=="ready"&&s.phase!=="explore")rex(p,s)
  const tags: Parameters<typeof paintTags>[0] = []
  for(const r of s.runners){
    if(r.captured || r.escaped)continue
    const explore=s.phase==="ready"||s.phase==="explore"
    const fleeing = r.id === s.focus && s.phase === "escape"
    const beat=t*(explore?2.2:fleeing?18:11)+r.rhythm
    const wave=Math.sin(beat), react=Math.sin(r.reaction*Math.PI)
    let x=r.x+(explore?Math.sin(t*.55+r.rhythm)*14:0),y=r.y-(r.action==="jump"?react*39:0)-Math.abs(wave)*(explore?(r.id%4===0?8:1.5):4)
    if (r.id === s.focus && s.phase === "hold") {
      const lift = Math.min(1,s.age * 3)
      x += (s.rexX + 42 - x) * lift
      y += (s.rexY - 65 - y) * lift
    }
    if (fleeing) y -= Math.sin(Math.min(1,s.age) * Math.PI) * 42
    if (s.phase === "run" || s.phase === "search" || s.phase === "pounce" || fleeing) {
      for (let i=0;i<3;i++) {
        const age = (t*2 + r.rhythm + i/3)%1
        oval(p,x-6-age*21,r.y-age*8,1+age*2,1.5,r.action==="slip"?"#91653f":"#fff2c399")
      }
    }
    const highlighted = aiming && r.id === s.focus
    if (highlighted) oval(p, x, y - 14, 29, 30, "#fff1a555")
    oval(p,x,r.y+3,10,3,"#63563440")
    p.save();p.translate(x,y)
    p.rotate(r.action==="slip"?-.6*react:r.action==="trip"?.92*react:explore&&r.id%4===1?.2*(1+wave):.1)
    if(r.action==="dodge")p.translate(0,-react*19)
    const color=colors[r.id%colors.length]
    const startled=s.phase==="pounce" && r.id===s.focus
    drawPerson(p,r.id,color,wave,startled?-1:1,startled,r.action==="trip"?react*20:0)
    p.restore()
    const tagX = x * s.zoom + camera.x
    const tagY = y * s.zoom + offsetY
    if (tagX >= 0 && tagX <= 960 && tagY >= 0 && tagY <= 540) {
      tags.push({ index: r.id, x: tagX, y: tagY, scale: s.zoom * 1.65, priority: highlighted, highlighted })
    }
  }
  if(s.phase==="hold")for(let i=0;i<12;i++){
    const k=Math.min(1,s.age)
    oval(p,s.rexX+50+Math.sin(i*2)*k*70,s.rexY-32-Math.sin(k*3)*40+i%3*8,5+k*3,4,"#f8dda999")
  }
  p.restore()
  paintTags(tags)
}

import { drawTag } from "../student-tags"
import {drawPerson,glow,ink,shade} from "../cartoon-art"
import { ease, mix } from "../round-plan"
import { pose,revealAt,type Attempt } from "./round"

type Pen=CanvasRenderingContext2D
const colors=["#fbab79","#aab8ff","#fba4c3","#80d9bb","#ffe28a","#91cff4"]
function oval(p:Pen,x:number,y:number,w:number,h:number,fill:string|CanvasGradient){
  p.fillStyle=fill;p.beginPath();p.ellipse(x,y,w,h,0,0,Math.PI*2);p.fill()
}
function box(p:Pen,x:number,y:number,w:number,h:number,r:number,fill:string|CanvasGradient){
  p.fillStyle=fill;p.beginPath();p.roundRect(x,y,w,h,r);p.fill()
}
function plush(p:Pen,id:number,t:number){
  const fur=colors[id%colors.length], edge="#583e5b"
  const fabric=shade(p,-28,18,"#fff0d9",fur,fur)
  for(const side of [-1,1]){
    p.save();p.scale(side,1)
    const ear=["M11 -18Q10 -34 21 -31Q32 -27 23 -15Z","M10 -19Q8 -50 17 -51Q28 -48 20 -18Z","M10 -18L18 -37Q22 -38 26 -14Z"][id%3]
    ink(p,ear,fur,edge,2)
    oval(p,17,-24,3,4,"#f298a9");p.restore()
  }
  ink(p,"M-23 -9C-26 -30 2 -34 18 -22Q28 -17 24 -4Q36 1 30 9Q27 13 21 10Q23 24 10 25Q3 26 0 22Q-11 29 -19 22Q-24 19 -22 10Q-33 12 -32 4Q-31 -3 -23 -4Z",fabric,edge,2)
  oval(p,0,9,12,9,"#fff1d9")
  for(const x of [-9,9]){
    oval(p,x,-9,3,(t+id*.41)%3.4<.12?.8:4,"#382f4a")
    oval(p,x-1,-10,1,1,"#fff7ed");oval(p,x*1.6,-4,4,2,"#e89596")
  }
  ink(p,"M-4 -4Q0 -7 4 -4Q1 2 -1 0Z",edge)
  p.strokeStyle=edge;p.lineWidth=1.4;p.beginPath();p.moveTo(0,0);p.quadraticCurveTo(2,4,6,0);p.stroke()
  p.strokeStyle="#ca9f98";p.setLineDash([2,2]);p.beginPath();p.moveTo(0,6);p.lineTo(0,16);p.stroke();p.setLineDash([])
}

export function drawMachine(p:Pen,ids:number[],names:string[],plan:Attempt|null,t:number,labels: string[][] = []){
  const cols=Math.min(ids.length,Math.ceil(Math.sqrt(ids.length*(labels.length ? 1.55 : 3.4)))),rows=Math.ceil(ids.length/cols)
  const rowHeight = Math.min(84, 295 / rows)
  const fontSize = Math.min(15, Math.max(10, Math.floor(675 / cols / 6)))
  const size=labels.length ? Math.min(1.35, 675 / cols / 68, Math.max(.24, (rowHeight - 2 * (fontSize + 1) - 6) / 82)) : Math.min(1.58,680/cols/62,194/rows/70)
  const spots=ids.map((_,i)=>({x:99+((i%cols)+.5)*675/cols,y:labels.length ? 435 - 2*(fontSize+1) - 30*size - (rows-1-Math.floor(i/cols))*rowHeight : 415-(rows-1-Math.floor(i/cols))*Math.min(62,168/rows)}))
  const target=spots[plan?.target??0],decoy=spots[plan?.decoy??0]
  if(!target)return
  const claw=plan?pose(t,plan,target,decoy):{x:460+Math.sin(t)*36,y:99,open:1}
  const reveal=!!plan && t>=13.3
  const joke=plan && t>4 && t<7 ? Math.sin((t-4)*Math.PI/3):0
  p.save()
  box(p,0,0,960,540,0,shade(p,0,540,"#212346","#553669","#262543"))
  box(p,22,13,916,514,32,"#46294d")
  box(p,29,8,902,506,29,shade(p,8,510,"#ffc9b4","#ec718b","#995379"))
  box(p,48,59,864,392,20,shade(p,59,451,"#254f72","#5097ac","#a6dfd5"))
  for(let i=0;i<21;i++){
    const x=62+i*42
    oval(p,x,33,8,8,"#975575")
    oval(p,x,32,6,6,(i+Math.floor(t*(plan?.trick==="shake"&&joke?7:3)))%5<3?"#fff4a0":"#f0b8bd")
  }
  for(let i=0;i<32;i++)oval(p,75+i*89%800,116+i*53%250,2+i%3,2+i%3,"#ddfff345")
  box(p,63,71,835,12,6,"#193e59");box(p,65,72,831,4,2,"#c3eee2")
  box(p,788,387,107,57,10,"#194862");oval(p,842,389,52,12,"#113549")
  box(p,360,459,240,42,17,"#894263");box(p,369,466,222,27,11,"#392d53")
  const doorOpen=plan?ease((t-13.05)/.4)-ease((t-14.2)/.4):0
  box(p,369,466,222,Math.max(2,27*(1-doorOpen)),5,shade(p,466,493,"#ffc78c","#ed8884","#994f75"))
  for(let i=0;i<5;i++)oval(p,97+i*21,480,5,5,"#fff1a4")
  ink(p,"M54 70H100L54 169ZM76 302L168 75H184L76 336Z","#ffffff19")
  let prizeX=target.x,prizeY=target.y
  if(plan && t>=9.65){
    prizeX=claw.x+Math.sin(t*7)*3*Math.sin(Math.PI*ease((t-9.65)/2.7))
    prizeY=claw.y+32
    if(t>=12.45){
      prizeX=mix(844,480,(t-12.94)/.65)
      prizeY=mix(131,392,(t-12.45)/.5)+76*ease((t-12.95)/.58)-184*ease((t-13.54)/.63)
    }
  }
  const toy=(i:number,x:number,y:number,scale:number)=>{
    p.save();p.translate(x,y);p.rotate(.052*Math.sin(t*2+i));p.scale(scale,scale);plush(p,ids[i],t);p.restore()
    if (labels[i]) {
      const raised = plan?.target === i && t >= 10.4
      const width = raised ? 165 : Math.min(155,675 / cols - 4)
      const lines = raised ? [names[i]] : labels[i]
      p.save()
      drawTag(p, lines, x, y + 26 * scale, width, raised ? 16 : fontSize)
      p.restore()
    }
  }
  spots.forEach((s,i)=>{
    if(plan && i===plan.target && t>=9.65)return
    let lift=0
    if(joke && plan){
      if(plan.trick==="shake")lift=Math.abs(Math.sin(t*16+i))*14*joke
      if(plan.trick==="miss" && i===plan.decoy)lift=16*Math.sin(Math.PI*ease((t-5.25)/.38))
      if((plan.trick==="resist" && i===plan.decoy) || plan.trick==="pile"){
        const distance=Math.abs(s.x-decoy.x)
        if(distance<115 && Math.abs(s.y-decoy.y)<74)lift=Math.max(0,decoy.y-32-claw.y)*Math.sin(Math.PI*ease((t-5)/1.8))*Math.max(.2,1-distance/145)
      }
    }
    oval(p,s.x,s.y+18*size,23*size,5*size,"#17475c42")
    const wriggle=plan?.trick==="resist" && plan.decoy===i ? joke*13*Math.sin(t*31):0
    toy(i,s.x+wriggle,s.y-lift+2*Math.sin(t*2+i),size)
  })
  if(plan && t>=9.65 && t<14.4)toy(plan.target,prizeX,prizeY,mix(size,2,(t-13.3)/.8))
  if(plan?.trick==="sock" && joke && t>4.9){
    p.save();p.translate(claw.x,claw.y+22+180*ease((t-6.35)/.65));p.rotate(Math.sin(t*5)*.25)
    ink(p,"M-7 0H9V19Q24 15 23 25Q22 33 2 32Q-9 32 -7 22Z","#ffcf67","#985477",2);p.restore()
  }
  const {x,y,open}=claw
  box(p,x-21,65,42,22,7,shade(p,65,87,"#fff3cd","#d598aa","#985477"))
  box(p,x-2,84,4,Math.max(1,y-84),2,"#253d59")
  for(const side of [-1,0,1]){
    const spread=side*(10+18*open)
    p.beginPath();p.moveTo(x+side*8,y+4);p.lineTo(x+spread,y+17);p.lineTo(x+spread-side*7,y+30)
    p.lineJoin="round";p.lineCap="round";p.strokeStyle="#294255";p.lineWidth=8;p.stroke();p.strokeStyle="#def8ec";p.lineWidth=4;p.stroke()
  }
  oval(p,x,y,17,10,glow(p,x,y,18,"#ffeabb","#e6958d","#9b5274"))
  if(reveal && plan){
    const k=ease((t-13.3)/1.15)
    for(let i=0;i<32;i++){
      const a=i*2.4,r=k*(58+i%6*14)
      oval(p,480+Math.cos(a)*r,290+Math.sin(a)*r,3,2,colors[i%6])
    }
    if(t>14){
      p.save();p.translate(480,315);p.scale(2*k,2*k);p.globalAlpha=ease((t-14)/.42)
      drawPerson(p,ids[plan.target],colors[ids[plan.target]%6],Math.sin(t*10),1,false);p.restore()
    }
    if(t>=revealAt){
      p.font="900 24px system-ui";p.textAlign="center";p.fillStyle="#fff";p.strokeStyle="#34304b";p.lineWidth=5
      p.strokeText(names[plan.target]??"",480,355,680);p.fillText(names[plan.target]??"",480,355,680)
    }
  }
  p.restore()
}

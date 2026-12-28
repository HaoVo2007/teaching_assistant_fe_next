import {type Pen,TAU,clamp,growth,wind,fill,stroke,linear,radial,oval,local,shadow,leaf,path} from "./art"

export const pondCenter={x:478,y:354}
const pondShape="M-69 -4 C-66 -24 -35 -36 -4 -30 C23 -35 62 -22 69 -4 C80 13 52 29 16 29 C-18 35 -47 22 -60 16 Q-75 10 -69 -4Z"
export function pond(p:Pen,g:number,t:number){
  if(g<.004)return
  const v=.18+.82*g
  shadow(p,pondCenter.x,pondCenter.y,82*v,35*v,.14)
  local(p,pondCenter.x,pondCenter.y,()=>{
    fill(p,pondShape,linear(p,-50,-30,50,30,"#a5bb81","#678b69","#3d766a"),"#d7dc9f",4)
    local(p,0,0,()=>{
      fill(p,pondShape,linear(p,-50,-30,30,28,"#b4e2cd","#72c8c0","#3d9f9f","#377e92"),"#d4f1d8a0",1.8)
      p.save();p.clip(path(pondShape))
      for(let i=0;i<7;i++){
        const x=-58+i*20,y=-20+Math.sin(t*.8+i)*12
        stroke(p,`M${x-9} ${y} q9 -3 21 0 t10 1`,"#eaffeb80",1.2)
      }
      p.restore()
    },.91,.84)
    for(let i=0;i<7;i++){const a=TAU*i/7;const x=Math.cos(a)*67,y=Math.sin(a)*27;leaf(p,x,y,a*.24,.31*g)}
  },v)
}
export function lotus(p:Pen,x:number,y:number,g:number,t:number,s=1){
  if(g<.004)return
  local(p,x,y+Math.sin(t*1.6+x)*1.2,()=>{
    fill(p,"M0 1 C-26 2 -28 -11 -16 -17 C1 -27 28 -13 24 0 C20 11 5 11 -2 7 L4 1Z",radial(p,-2,-4,28,"#e1f2a2","#8ac46c","#3d8f62"),"#427f6080",1)
    for(let i=0;i<5;i++)stroke(p,`M0 1 L${Math.cos(i*1.3)*20} ${Math.sin(i*1.3)*10-4}`,"#d6edaa80",.8)
    const open=growth(g,.15,.9)
    for(let row=0;row<2;row++)for(let i=0;i<7;i++)local(p,0,-8,()=>{
      fill(p,"M0 0 C-9 -6 -10 -21 0 -29 C11 -18 9 -5 0 0Z",radial(p,0,-18,25,"#fff9ef","#f3bacb","#ca77a1"),"#bb71964d",.7)
    },(.54+open*.42)*(row?.7:1),.55+open*.30,i*TAU/7+row*.4)
    oval(p,0,-8,5,3.6,radial(p,0,-8,6,"#fff3a8","#e5bd68","#c38b4c"))
  },s*g)
}
export function pine(p:Pen,x:number,y:number,g:number,t:number,w:number,s=1){
  if(g<=0)return 0
  shadow(p,x+12*s,y,50*s*g+1,11*s*g+1,.23)
  local(p,x,y,()=>{
    const h=165*g
    fill(p,`M-10 0 Q-5 -${h*.6} -2 -${h} L4 -${h} Q7 -${h*.48} 11 0Z`,linear(p,-10,-h,10,0,"#c7a275","#8e6947","#644934"))
    for(let i=0;i<5;i++){
      const v=growth(g,.15+i*.105,.58+i*.105);if(v<=0)continue
      const y=-h*(.18+i*.155),rx=(64-i*10)*v
      local(p,wind(t,i,w)*2,y,()=>{
        fill(p,"M0 -46 C-8 -24 -22 -15 -34 -9 Q-27 -8 -45 5 Q-31 11 -58 17 Q-37 24 -24 20 Q0 27 19 21 Q38 25 58 16 Q38 7 45 5 Q25 -8 33 -10 Q10 -25 0 -46Z",linear(p,-25,-45,12,22,"#d1e6a0","#76ae73","#3f805e","#2e6c59"),"#437b5b66",1.3)
        for(let j=0;j<7;j++){const dx=(j-3)*11;stroke(p,`M${dx} ${-8+Math.abs(dx)*.3} q-7 8 -15 10 M${dx} ${-8+Math.abs(dx)*.3} q8 4 13 6`,"#c4df976b",1)}
      },rx/58,v,wind(t,i,w)*.018)
    }
  },s)
  return 6
}
export function palm(p:Pen,x:number,y:number,g:number,t:number,w:number,s=1,coconuts=1){
  if(g<.001)return 0
  const h=160*g,bend=35*g
  shadow(p,x+15*s,y,52*g*s+1,10*s+1,.2)
  local(p,x,y,()=>{
    fill(p,`M-10 0 C-9 -${h*.58} ${bend-14} -${h*.85} ${bend-5} -${h} L${bend+6} -${h} C${bend-4} -${h*.67} 3 -${h*.31} 11 0Z`,linear(p,-11,0,24,-h,"#8c694c","#cba878","#e5c79a","#9d7955"),"#90785d",.8)
    for(let i=1;i<10;i++){const u=i/10,xx=bend*u*u;stroke(p,`M${xx-7} ${-h*u} q6 5 14 1`,"#8a694680",1.6)}
    for(let i=0;i<8;i++){
      const f=growth(g,.19+i*.025,.66+i*.035);if(f<.005)continue
      const a=-2.25+i*.62+wind(t,i,w)*.065
      local(p,bend,-h,()=>{
        fill(p,"M0 0 C-24 -25 -22 -59 4 -96 C32 -68 30 -31 0 0Z",linear(p,-14,-90,13,3,"#cfe79c","#82bc62","#428b5d"),"#538b59",.7)
        stroke(p,"M0 0 Q5 -45 4 -91","#d8eaa8",1.5)
        for(let j=0;j<6;j++){const yy=-13-j*11;stroke(p,`M2 ${yy} l-16 -11 M2 ${yy} l16 -10`,"#d6e8a45d",.9)}
      },f*.83,f,a)
    }
    for(let i=0;i<3;i++)if(coconuts>0)oval(p,bend-10+i*10,-h+10+i%2*6,8*coconuts,10*coconuts,radial(p,bend-10+i*10,-h+10,12,"#b9a76c","#8b794c","#695440"))
  },s)
  return 12
}
export function sunflower(p:Pen,x:number,y:number,g:number,t:number,w:number,s=1){
  if(g<.004)return 0
  local(p,x,y,()=>{
    const h=57*g,sw=wind(t,x,w)*5*g
    stroke(p,`M0 0 Q-5 -${h*.5} ${sw} -${h}`,"#5c9856",3)
    leaf(p,0,-h*.4,-.9,.65*g);leaf(p,sw*.4,-h*.65,.85,.54*g)
    local(p,sw,-h,()=>{
      for(let i=0;i<13;i++)local(p,0,0,()=>fill(p,"M0 0 C-9 -6 -8 -20 0 -25 C8 -21 9 -7 0 0Z",radial(p,0,-15,19,"#fff5ae","#f4c64e","#da993e"),"#d4a04a60",.7),1,growth(g,.18,.7),i*TAU/13)
      oval(p,0,0,9,9,radial(p,0,0,11,"#c89c57","#a1743e","#795537"))
      for(let i=0;i<23;i++){const a=i*2.399,r=1.6*Math.sqrt(i);oval(p,Math.cos(a)*r,Math.sin(a)*r,.72,.72,"#eac17a")}
    },g,g)
  },s)
  return 1
}
export function mushroom(p:Pen,x:number,y:number,g:number,s=1){
  if(g<=0)return
  local(p,x,y,()=>{
    fill(p,"M-5 0 Q-7 -10 -3 -23 L5 -23 Q4 -8 8 0Z",linear(p,-8,-18,8,0,"#fff4d7","#dfc6a7","#b89b87"))
    fill(p,"M-23 -21 C-24 -34 -10 -44 2 -42 C16 -44 26 -32 24 -20 Q4 -13 -23 -21Z",radial(p,0,-28,27,"#ffc5a2","#d86f64","#ad5264"))
    for(let i=0;i<5;i++)oval(p,-15+i*7,-28-Math.sin(i)*6,2.5,2,"#fff5db")
  },g*s)
}
export const pondGrowth=(p:number)=>clamp(growth(p,45,64))
export function shrub(p:Pen,x:number,y:number,g:number,t:number,w:number,s=1){
  if(g<.005)return 0
  shadow(p,x,y,23*s*g+1,7*s*g+1,.18)
  local(p,x,y,()=>{
    fill(p,"M-35 1 C-43 -12 -28 -23 -20 -22 C-23 -40 -7 -36 0 -28 C13 -42 26 -35 23 -22 C39 -24 42 -6 34 2 Q4 12 -35 1Z",radial(p,-4,-17,42,"#e1efae","#93c67c","#548e5c","#3b7456"),"#52895f88",.8)
    for(let i=0;i<8;i++)leaf(p,(i-3.5)*8,-8-Math.sin(i*.51)*12,-.8+i*.26+wind(t,i,w)*.04,.5,"#d7e9a6","#8dba6f","#518b5d")
    for(let i=0;i<3;i++)oval(p,-15+i*15,-15-i*3,2.1,2.1,radial(p,-15+i*15,-15-i*3,3,"#fff3cb","#e4ad8b","#c47a8b"))
  },g*s)
  return 1
}

import {type Pen,TAU,smooth,fill,stroke,linear,radial,oval,local,shadow,wind} from "./art"

export type RabbitAction="auto"|"rest"|"hop"|"eat"|"look"
export type RabbitPose={x:number;y:number;direction:number;hop:number;step:number;action:Exclude<RabbitAction,"auto">}
export function rabbitPose(t:number,mode:RabbitAction="auto"):RabbitPose{
  const cycle=((t%18)+18)%18
  let action:RabbitPose["action"]=cycle<3?"rest":cycle<7?"hop":cycle<11?"eat":cycle<15?"hop":"look"
  if(mode!=="auto")action=mode
  const outbound=cycle<11
  const walk=outbound?smooth((cycle-3)/4):1-smooth((cycle-11)/4)
  const x=551+walk*124,y=356+Math.sin(walk*Math.PI)*15
  const step=((t*2.25)%1+1)%1
  return {x:mode==="auto"?x:605,y:mode==="auto"?y:366,direction:mode==="auto"?(outbound?1:-1):1,hop:action==="hop"?Math.sin(step*Math.PI)*16:0,step,action}
}
const furEdge="#92766e"
function fur(p:Pen,d:string,x:number,y:number,r:number,dim=false){
  fill(p,d,radial(p,x,y,r,dim?"#f2ddd0":"#fff9e9",dim?"#d7bdad":"#e9d6c4",dim?"#ab8c82":"#c4a99c","#a88b85"),furEdge+"85",1.05)
}
function ear(p:Pen,x:number,y:number,a:number,far:boolean){
  local(p,x,y,()=>{
    fur(p,"M-9 7 C-15 -8 -22 -32 -15 -48 C-12 -57 -3 -56 3 -47 C13 -28 15 -6 5 7 Q-2 11 -9 7Z",-5,-32,39,far)
    fill(p,"M-6 0 C-10 -14 -15 -35 -10 -45 Q-7 -50 -3 -42 C4 -25 8 -10 1 2Z",linear(p,-10,-45,5,3,"#f9d9d3","#dfa0a7","#be8496"))
    stroke(p,"M-12 -45 Q-20 -24 -9 -7","#fff8e69c",1.6)
  },1,1,a)
}
function rabbitEye(p:Pen,x:number,y:number,blink:boolean){
  local(p,x,y,()=>{
    if(blink){stroke(p,"M-5 1 Q0 4 6 -1","#694f53",2);return}
    fill(p,"M-7 0 C-8 -7 -1 -10 5 -7 C11 -3 8 7 2 9 C-3 10 -8 5 -7 0Z","#76535b33")
    fill(p,"M-5 -1 C-6 -6 -1 -9 4 -7 C9 -4 8 5 3 7 Q-4 8 -5 -1Z",radial(p,1,0,9,"#8b6452","#4c3840","#2e2633"),"#614854",.8)
    oval(p,-1.4,-4,2.2,2.05,"#fffdf5")
    oval(p,4.1,3.4,1.05,1,"#f9ece2b5")
    stroke(p,"M-4 4 Q0 7 4 5","#c8a48a8f",.8)
  })
}
export function rabbit(p:Pen,pose:RabbitPose,t:number,w:number,size=1){
  const {x,y,direction,hop,step,action}=pose
  const flex=action==="hop"?Math.sin(step*TAU)*.07:Math.sin(t*2.4)*.015
  shadow(p,x,y+2,(42-hop*.5)*size,(11-hop*.18)*size,.30-hop*.007)
  local(p,x,y-hop*size,()=>{
    p.scale(direction,1)
    // Far feet lie behind the contiguous back, flank and chest contour.
    fur(p,"M-22 -18 Q-30 -8 -35 -1 Q-41 4 -29 5 L-10 4 Q-2 -1 -7 -9Z",-22,-7,23,true)
    fur(p,"M20 -17 Q23 -5 15 -1 Q10 5 20 5 L35 4 Q39 -1 32 -5Z",24,-7,15,true)
    local(p,-40,-22,()=>{
      const d="M2 12 C-3 15 -15 9 -17 2 C-25 -8 -10 -19 -2 -16 C12 -17 20 -8 17 2 Q12 12 2 12Z"
      fur(p,d,-5,-6,23)
      stroke(p,"M-11 -5 Q-5 -12 1 -11 M-12 2 Q-9 -2 -5 -2","#fff7e1a0",1.5)
    },.75,.75,wind(t,3,w)*.06)
    const body="M-42 -13 C-52 -30 -38 -49 -19 -52 C0 -56 16 -45 24 -41 C36 -35 39 -22 31 -10 C24 3 6 3 -10 3 C-22 5 -36 -1 -42 -13Z"
    fur(p,body,-16,-32,60)
    fill(p,"M-16 -39 C4 -42 18 -28 17 -11 C13 2 -11 5 -25 -4 C-34 -13 -28 -32 -16 -39Z",radial(p,-3,-20,31,"#fff9ec","#f0e2d1","#c9ae9d"),"#bea29150",.7)
    // Rounded haunch follows the actual leg anatomy rather than a separate circle.
    fur(p,"M-31 -24 C-21 -34 -5 -28 -5 -15 Q-5 -7 -15 -4 Q0 -4 4 0 Q6 5 -5 6 L-28 5 Q-43 2 -37 -4 Q-29 -7 -31 -24Z",-23,-17,29)
    stroke(p,"M-9 1 l-4 4 M-1 1 l-4 4","#94776d66",.9)
    // Front leg emerges from the chest, with toe marks and grounded foot.
    fur(p,"M23 -27 C35 -29 38 -18 31 -7 Q42 -5 39 1 Q36 6 17 4 Q9 3 14 -4 Q18 -14 23 -27Z",25,-18,26)
    stroke(p,"M28 1 l-1 4 M35 0 l-2 4","#94776d77",.8)
    const nod=action==="eat"?.31:action==="look"?Math.sin(t*2)*.10:Math.sin(t*1.9)*.025
    local(p,24,-39,()=>{
      const bounce=action==="hop"?Math.sin(step*TAU)*.15:wind(t,5,w)*.04
      ear(p,0,-19,-.42+bounce,true)
      ear(p,13,-23,.04+bounce*.85,false)
      const head="M-24 -9 C-22 -29 -6 -42 13 -38 C32 -35 40 -20 36 -8 C35 4 26 13 9 14 C-8 14 -25 5 -24 -9Z"
      fur(p,head,0,-17,45)
      fill(p,"M14 -7 C22 -15 38 -11 39 -1 C40 8 28 11 17 9 Q9 7 14 -7Z",radial(p,26,0,19,"#fff9e9","#f4e3d6","#c9ab9d"))
      oval(p,14,2,9,5,radial(p,14,2,10,"#e3a0a87a","#e4aeb74e","#e5bac100"))
      const blink=(t+.7)%5.7>5.50
      rabbitEye(p,11,-11,blink)
      oval(p,37,-2+Math.sin(t*8)*.5,3.9,2.7,radial(p,36,-3,4,"#dba4ac","#ad7685","#825865"))
      stroke(p,"M36 1 Q34 6 29 5","#957478",.9)
      stroke(p,"M29 3 Q22 1 17 3 M29 5 Q21 5 16 8","#ae8f7c85",.65)
      for(const i of [-1,0,1])stroke(p,`M-9 ${-22+i*5} q4 -3 8 -2`,"#fff9e8a0",.9)
    },1,1,nod)
  },size*(1+flex),size*(1-flex),action==="hop"?(step-.5)*.08:0)
}

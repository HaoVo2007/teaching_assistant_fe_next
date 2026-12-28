import {type Pen,W,TAU,clamp,smooth,fill,stroke,linear,radial,oval,local} from "./art"

type Lane={cx:number;cy:number;rx:number;ry:number;period:number;offset:number;height:number;size:number}
const lanes:readonly Lane[]=[
  {cx:254,cy:501,rx:102,ry:4,period:12,offset:6,height:37,size:.72},
  {cx:672,cy:505,rx:111,ry:4,period:14,offset:3.6,height:43,size:.76},
  {cx:857,cy:182,rx:45,ry:9,period:16,offset:5.3,height:34,size:.68},
]
export const dolphinCount=lanes.length
const leapDuration=1.95
const mod=(x:number,m:number)=>((x%m)+m)%m
function route(lane:Lane,elapsed:number){
  const a=elapsed/lane.period*TAU
  return {x:lane.cx+Math.sin(a)*lane.rx,y:lane.cy+Math.sin(a+.55)*lane.ry,direction:Math.cos(a)>=0?1:-1}
}
export type DolphinPose={x:number;waterY:number;altitude:number;direction:number;angle:number;size:number;tail:number;phase:"swim"|"jump"|"dive"}
export function dolphinPose(t:number,index:number):DolphinPose{
  const lane=lanes[index],elapsed=mod(t+lane.offset,lane.period)
  const start=lane.period*.5-leapDuration*.5,end=start+leapDuration
  const f=clamp((elapsed-start)/leapDuration),onLeap=elapsed>=start&&elapsed<=end
  const {x,y,direction}=route(lane,elapsed)
  const depth=11+7*Math.sin(t*1.3+index)**2
  // The approach and recovery blend the pitch/depth into the aerial arc.
  const approach=smooth((elapsed-(start-.45))/.45)*(1-smooth((elapsed-end)/.45))
  const altitude=onLeap? -9+Math.sin(Math.PI*f)*(lane.height+9):-(depth+(9-depth)*approach)
  const swimmingPitch=Math.sin(t*1.45+index)*.08
  const angle=onLeap?-.79*Math.cos(Math.PI*f):swimmingPitch*(1-approach)+(elapsed<start?-.79:.79)*approach
  const turning=Math.abs(Math.cos(elapsed/lane.period*TAU))
  // At the ends of a patrol lane, turn below water rather than popping around at the surface.
  return {x,waterY:y,altitude:altitude-13*(1-smooth(turning/.28)),direction,angle,size:lane.size,tail:Math.sin(t*3.7+index)*.18,phase:onLeap?(f<.65?"jump":"dive"):"swim"}
}

function body(p:Pen,tail:number,t:number){
  // Tail stock tapers smoothly into a pair of horizontal flukes.
  const shift=tail*21
  local(p,-40,-1+shift,()=>{
    fill(p,"M3 -3 C-8 -8 -17 -18 -29 -16 C-26 -6 -19 1 -10 3 C-18 5 -25 13 -25 18 C-10 17 -3 10 3 3Z",linear(p,-18,-16,3,18,"#9fdae4","#61a8c4","#447d9f","#3f6c90"),"#477791",.9)
    stroke(p,"M-25 -14 Q-15 -7 -8 -3 M-21 15 Q-12 9 -7 5","#d6f0e9a0",1.2)
  },1,1,tail*.75)
  // Far pectoral fin under the chest.
  fill(p,"M8 4 C12 14 4 24 -8 27 Q-4 16 -5 8Z",linear(p,-1,1,-7,27,"#a0c6cb","#6b9eb2","#447d9b"),"#527f96",.8)
  // Characteristic curved dorsal fin, with gradual shading at the attachment.
  fill(p,"M-10 -11 C-8 -26 -19 -32 -23 -36 C-4 -37 9 -25 12 -14 Q2 -9 -10 -11Z",linear(p,-20,-35,6,-9,"#b7dfe5","#6ca9c3","#4382a5"),"#4b7595",1)
  stroke(p,"M-20 -33 Q-6 -29 0 -21","#cdf0ecb0",1.2)
  const silhouette=`M-42 ${-4+shift} C-29 -7 -19 -18 5 -22 C24 -25 37 -17 42 -7 Q52 -3 55 1 C58 5 53 8 46 7 L38 5 C29 18 9 20 -11 12 C-25 6 -35 5 -43 ${3+shift} Q-47 ${-2+shift} -42 ${-4+shift}Z`
  fill(p,silhouette,linear(p,-4,-24,8,19,"#c0edf0","#7ebed6","#579ab9","#3e779e"),"#477a9a",1.1)
  // Warm pale belly is a contoured marking, not an independent ellipse.
  fill(p,`M-38 ${1+shift} C-21 2 -6 9 9 9 C24 9 34 6 38 0 Q45 4 54 3 Q52 8 46 7 L38 5 C29 17 9 19 -11 12 Q-28 5 -38 ${1+shift}Z`,linear(p,-5,0,15,19,"#e7f6ed","#bbdce0","#8fbac9"))
  stroke(p,"M-27 -7 C-8 -17 8 -24 24 -18 Q33 -15 37 -9","#e7ffffa8",1.6)
  fill(p,"M0 5 C13 8 13 15 -6 26 Q-12 27 -10 22 Q-3 14 0 5Z",linear(p,2,4,-7,26,"#b1dce3","#74aac3","#487b9c"),"#4a7e9c",.9)
  stroke(p,"M2 8 Q2 15 -6 22","#dceee7a0",1)
  const blink=t%6.3>6.14
  if(blink)stroke(p,"M29 -5 Q32 -3 35 -5","#385668",1.4)
  else{
    oval(p,32,-5,3.2,3.6,radial(p,32,-5,4,"#8faeb2","#4a667a","#273f56"))
    oval(p,31.2,-6,1.15,1.1,"#fff9ed")
    oval(p,33,-3.8,.5,.5,"#e3f7f1ac")
  }
  stroke(p,"M35 2 Q41 7 50 4","#52768a",1.1)
  stroke(p,"M8 -20 q4 -1 7 0","#527e9680",1.3)
}
function ring(p:Pen,x:number,y:number,r:number,opacity:number){
  p.save();p.globalAlpha*=opacity;p.beginPath();p.ellipse(x,y,r,r*.26,0,0,TAU);p.strokeStyle="#effff8";p.lineWidth=1.4;p.stroke();p.restore()
}
function splash(p:Pen,x:number,y:number,age:number,size:number){
  if(age<0||age>1.15)return
  const k=age/1.15,alpha=(1-k)*.78
  ring(p,x,y,8+age*35*size,alpha)
  ring(p,x,y,5+age*23*size,alpha*.75)
  p.save();p.globalAlpha*=alpha
  for(let i=0;i<7;i++){
    const spread=(i-3)*5.5*age*size
    const yy=y-((14+i%3*5)*age-23*age*age)*size
    oval(p,x+spread,yy,Math.max(.35,1.8*(1-k)*size),Math.max(.35,2.7*(1-k)*size),"#eefef5")
  }
  p.restore()
}
/** Render over the sea, never over the land. The waterline reveals the actual silhouette. */
function drawDolphin(p:Pen,pose:DolphinPose,t:number){
  const {x,waterY,altitude,direction,angle,size,tail}=pose
  const draw=()=>local(p,x,waterY-altitude,()=>{
    p.scale(direction,1);p.rotate(angle);body(p,tail,t)
  },size)
  // The two passes give underwater volume and a clean air/water transition.
  p.save();p.globalAlpha*=.28;draw();p.restore()
  p.save();p.clip(new Path2D(`M0 0 H${W} V${waterY} H0Z`));draw();p.restore()
  const nearSurface=clamp((altitude+23)/14)*(1-clamp(altitude/20))
  if(nearSurface>.01){
    ring(p,x-direction*17*size,waterY,16*size,nearSurface*.62)
    p.save();p.globalAlpha*=nearSurface*.7
    stroke(p,`M${x-direction*24*size} ${waterY+3} q${-direction*12} 5 ${-direction*24} 1`,"#ecfff4a0",1.2)
    p.restore()
  }
}
export function dolphins(p:Pen,t:number,detail=true){
  for(let i=0;i<lanes.length;i++){
    const lane=lanes[i],elapsed=mod(t+lane.offset,lane.period)
    const start=lane.period*.5-leapDuration*.5,end=start+leapDuration
    for(const event of [start,end]){
      const point=route(lane,event)
      if(detail)splash(p,point.x,point.y,elapsed-event,lane.size)
      else if(elapsed-event>=0&&elapsed-event<1)ring(p,point.x,point.y,9+(elapsed-event)*25,1-(elapsed-event))
    }
    drawDolphin(p,dolphinPose(t,i),t+i*.9)
  }
  return lanes.length
}
export function dolphinDetail(p:Pen,t:number){
  // Run the same body animation at larger scale, over a waterline in the inspector.
  const pose=dolphinPose(t,0)
  drawDolphin(p,{...pose,x:480,waterY:340,size:3,altitude:pose.altitude*2.5},t)
}

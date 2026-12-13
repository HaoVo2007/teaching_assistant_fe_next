import { fuseSeconds, type Round } from "./round"

export const smooth = (value:number) => {
  const t=Math.min(1,Math.max(0,value))
  return t*t*(3-2*t)
}

export function runnerPosition(round:Round,index:number,count:number,time:number,rx:number,ry:number) {
  const t=Math.min(fuseSeconds,time)
  const route=round.routes[index]
  const leg=Math.floor(t/2)
  const blend=smooth(t/2-leg)
  const start=route?.[leg], end=route?.[leg+1]
  const turn=start && end ? start.angle+(end.angle-start.angle)*blend : 0
  const radial=start && end ? start.radius+(end.radius-start.radius)*blend : 0
  // Separate angular lanes let a runner change direction or cut infield without crossing a neighbour.
  const spacing=2*Math.PI/count
  const angle=-Math.PI/2 + index*spacing + .21*Math.sin(t*.52) + turn*Math.min(.48,spacing*.19)
  const dx=Math.cos(angle), dy=Math.sin(angle)
  const radius=1+radial*.36
  return {x:480+rx*dx*radius,y:310+ry*dy*radius,dx,dy}
}

type Seat = {x:number;y:number;scale:number}
export function gripAt(seat:Seat,local:{x:number;y:number}) {
  return {x:seat.x+local.x*seat.scale,y:seat.y+local.y*seat.scale}
}

// Both hands return to this carrying pose between consecutive passes.
const carry={x:15,y:-17}
export function passGrips(direction:number,progress:number,windup:number){
  const wind=smooth(progress/windup)
  const cock=Math.sin(Math.PI*wind)
  const follow=1-smooth((progress-windup)/.30)
  const extend=progress<=windup?wind:follow
  const gather=smooth((progress-.30)/.55)*(1-smooth((progress-.86)/.14))
  return {
    thrower:{x:carry.x+(direction*29-carry.x)*extend-direction*27*cock,y:carry.y-14*extend-17*cock},
    catcher:{x:carry.x+(-direction*27-carry.x)*gather,y:carry.y-8*gather},
  }
}

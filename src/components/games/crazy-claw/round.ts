import { randomIndex, ease, mix } from "../round-plan"

export const revealAt = 15
export type Trick = "miss" | "sock" | "resist" | "shake" | "pile"
export type Attempt = {target:number; decoy:number; trick:Trick}

export function attempt(target:number,count:number):Attempt {
  const tricks:Trick[]=["miss","sock","resist","shake"]
  if(count>1)tricks.push("pile")
  return {target,decoy:randomIndex(count),trick:tricks[randomIndex(tricks.length)]}
}

export function pose(t:number, plan:Attempt, target:{x:number;y:number}, decoy:{x:number;y:number}){
  const travel= Math.sin(t*Math.PI/1.5)*270
  let x=480,y=99,open=1
  if(t<3)x+=travel
  else if(t<4)x=mix(480,decoy.x,t-3)
  else if(t<7){
    x=decoy.x
    y=99+(decoy.y-32-99)*(ease((t-4)/.9)-ease((t-5.3)/1.4))
    open=1-ease((t-4.8)/.4)+ease((t-6.4)/.6)
    if(plan.trick==="shake" || plan.trick==="resist")x+=Math.sin(t*28)*Math.sin((t-4)*Math.PI/3)*(plan.trick==="shake"?48:6)
  }else if(t<8)x=mix(decoy.x,target.x,t-7)
  else {
    x=mix(target.x,844,(t-10.9)/1.45)
    y=mix(99,target.y-32,(t-8)/1.1)- (target.y-32-99)*ease((t-9.65)/1.25)
    open=1-ease((t-9.1)/.55)+ease((t-12.35)/.3)
  }
  return {x,y,open}
}

import {clamp} from "./art"
import type {Noise} from "./animals"

export const milestones=[0,10,25,45,65,85] as const
export const stageAt=(progress:number)=>milestones.reduce<number>((n,threshold,i)=>progress>=threshold?i:n,0)
export type Session={progress:number;developed:number;elapsed:number;quietTime:number;streak:number;best:number;stageSince:number;complete:boolean}
export const newSession=():Session=>({progress:0,developed:0,elapsed:0,quietTime:0,streak:0,best:0,stageSince:0,complete:false})
export function advance(s:Session,dt:number,noise:Noise,duration:number,penalty:number):Session{
  if(s.complete||!Number.isFinite(dt)||dt<=0||!Number.isFinite(duration)||duration<=0)return s
  const quiet=noise==="quiet",rate=quiet?1:noise==="noisy"?.18:-clamp(penalty,0,1)
  const raw=clamp(s.progress+dt*rate*100/duration,0,100),progress=raw>=100-1e-8?100:raw,developed=Math.max(s.developed,progress)
  const streak=quiet?s.streak+dt:0
  return {progress,developed,elapsed:s.elapsed+dt,quietTime:s.quietTime+(quiet?dt:0),streak,best:Math.max(s.best,streak),stageSince:stageAt(developed)>stageAt(s.developed)?s.elapsed+dt:s.stageSince,complete:progress>=100-1e-8}
}
export const clock=(seconds:number)=>{const n=Math.floor(seconds);return String(Math.floor(n/60)).padStart(2,"0")+":"+String(n%60).padStart(2,"0")}

export type Detector={level:number;state:Noise;candidate:Noise;seconds:number}
export const newDetector=():Detector=>({level:-85,state:"quiet",candidate:"quiet",seconds:0})
export function rmsLevel(data:ArrayLike<number>){
  let sum=0
  for(let i=0;i<data.length;i++)sum+=data[i]*data[i]
  return Math.max(-90,20*Math.log10(Math.max(1e-5,Math.sqrt(sum/Math.max(1,data.length)))))
}
export function detect(prev:Detector,input:number,threshold:number,dt:number):Detector{
  if(!Number.isFinite(input)||!Number.isFinite(dt)||dt<=0)return prev
  const level=prev.level+(clamp(input,-90,0)-prev.level)*(1-Math.exp(-dt/.26))
  const border=prev.state==="quiet"?threshold+1:threshold-2
  const loud=prev.state==="loud"?threshold+6:threshold+10
  const candidate:Noise=level>=loud?"loud":level>=border?"noisy":"quiet"
  const seconds=candidate===prev.candidate?prev.seconds+dt:dt
  const delay=candidate==="loud"?1.1:candidate==="quiet"?.65:.45
  return {level,state:seconds>=delay?candidate:prev.state,candidate,seconds:Math.min(seconds,3)}
}

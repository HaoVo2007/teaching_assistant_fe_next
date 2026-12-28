import {clamp} from "./rig"
import type {Species} from "./rig"
import {commons,rares,byId} from "./species"
import type {Detector} from "../focus-island/engine"
export type Focus="deep"|"quiet"|"moderate"|"loud"
export type FocusReading={state:Focus;candidate:Focus;seconds:number}
export const newFocus=():FocusReading=>({state:"quiet",candidate:"quiet",seconds:0})
// The shared microphone detector already smooths raw RMS and applies hysteresis.
// A second narrow band distinguishes very quiet rooms from ordinary quiet.
export function classify(prev:FocusReading,reading:Detector,threshold:number,dt:number):FocusReading{
  const candidate:Focus=reading.state==="loud"?"loud":reading.state==="noisy"?"moderate":reading.level<=(threshold-(prev.state==="deep"?5:8))?"deep":"quiet"
  const seconds=candidate===prev.candidate?prev.seconds+dt:dt
  const delay=candidate==="deep"?1.1:candidate==="quiet"?.9:candidate==="loud"?.5:.6
  return {candidate,seconds:Math.min(seconds,3),state:seconds>=delay?candidate:prev.state}
}
export type Discovery={id:Species;at:number}
export type Session={elapsed:number;progress:number;focused:number;streak:number;best:number;gap:number;focus:FocusReading;discoveries:Discovery[];pending:Species[];nextCheck:number;nextArrival:number;eventUntil:number;event:Discovery|null;rng:number;complete:boolean}
export function newSession(seed=735):Session{return {elapsed:0,progress:0,focused:0,streak:0,best:0,gap:0,focus:newFocus(),discoveries:[],pending:[],nextCheck:30,nextArrival:0,eventUntil:0,event:null,rng:seed>>>0||1,complete:false}}
export function nextRandom(seed:number){let x=seed>>>0||1;x^=x<<13;x^=x>>>17;x^=x<<5;return {seed:x>>>0,value:(x>>>0)/4294967296}}
export function eligibleRare(id:Species,progress:number,streak:number){const a=byId[id];return a.rarity!=="common"&&progress>=a.progress&&streak>=a.streak}
export function settle(s:Session):Session{
  // Earned common unlocks and already successful rolls survive finishing; no additional rolls.
  const known=new Set(s.discoveries.map(d=>d.id))
  const ids=[...commons.filter(a=>s.progress>=a.progress).map(a=>a.id),...s.pending].filter((id,i,all)=>!known.has(id)&&all.indexOf(id)===i)
  return {...s,discoveries:[...s.discoveries,...ids.map(id=>({id,at:s.elapsed}))],pending:[],complete:true,event:null}
}
export function advance(s:Session,dt:number,reading:Detector,threshold:number,duration:number):Session{
  if(s.complete||!Number.isFinite(dt)||dt<=0||!Number.isFinite(duration)||duration<=0)return s
  // Delayed/background frames must never accumulate missed lottery checks.
  const step=Math.min(.5,dt,Math.max(0,duration-s.elapsed)),elapsed=s.elapsed+step
  if(step===0)return settle(s)
  const focus=classify(s.focus,reading,threshold,step),deep=focus.state==="deep",quiet=deep||focus.state==="quiet",gap=deep?0:s.gap+step
  const streak=deep?s.streak+step:gap<1.5?s.streak:0
  const rate=deep?1:quiet?.9:focus.state==="moderate"?.15:0
  const raw=clamp(s.progress+step*rate*100/duration,0,100),progress=raw>100-1e-8?100:raw
  const pending=[...s.pending]
  let nextCheck=s.nextCheck,rng=s.rng,event=s.event,eventUntil=s.eventUntil,nextArrival=s.nextArrival,discoveries=s.discoveries
  const known=new Set([...discoveries.map(d=>d.id),...pending])
  if(event&&elapsed>=eventUntil)event=null
  const ended=progress===100||elapsed+1e-8>=duration
  if(elapsed+1e-8>=nextCheck){
    nextCheck=elapsed+30
    if(!ended&&deep&&(!event||byId[event.id].rarity==="common")){
      for(const a of rares){
        if(known.has(a.id)||!eligibleRare(a.id,progress,streak))continue
        const draw=nextRandom(rng);rng=draw.seed
        if(draw.value<a.chance){pending.push(a.id);known.add(a.id)}
      }
    }
  }
  if(quiet){
    for(const a of commons)if(progress>=a.progress&&!known.has(a.id)){pending.push(a.id);known.add(a.id)}
    if(!ended&&!event&&elapsed>=nextArrival&&pending.length){
      const id=pending.shift()!,d={id,at:elapsed}
      discoveries=[...discoveries,d];event=d
      eventUntil=elapsed+(byId[id].rarity==="common"?3:7);nextArrival=eventUntil+1
    }
  }
  const next={elapsed,progress,focused:s.focused+(quiet?step:0),streak,best:Math.max(streak,s.best),gap,focus,discoveries,pending,nextCheck,nextArrival,eventUntil,event,rng,complete:false}
  return ended?settle(next):next
}

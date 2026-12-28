import {strict as assert} from "node:assert"
import {test} from "node:test"
import {advance,newSession,eligibleRare,nextRandom,settle,type Session} from "./engine"
import {commons,rares,byId} from "./species"
import type {Detector} from "../focus-island/engine"
const deep:Detector={level:-65,state:"quiet",candidate:"quiet",seconds:3}
const quiet:Detector={...deep,level:-44}
const loud:Detector={...deep,level:-20,state:"loud",candidate:"loud"}
const moderate:Detector={...deep,level:-39,state:"noisy",candidate:"noisy"}
const run=(s:Session,seconds:number,reading=deep,duration=600)=>{for(let i=0;i<Math.round(seconds*10);i++)s=advance(s,.1,reading,-42,duration);return s}
test("ten common thresholds and ten independent rare requirements",()=>{
  assert.deepEqual(commons.map(a=>a.progress),[5,15,25,35,45,55,65,75,85,95])
  assert.deepEqual(rares.map(a=>[a.progress,a.streak,a.chance,a.cooldown]),[[40,45,.12,30],[50,60,.08,30],[65,90,.04,30],[80,120,.02,30],[40,45,.10,30],[50,60,.06,30],[60,75,.04,30],[70,90,.03,30],[80,120,.015,30],[90,150,.005,30]])
  for(const a of rares){assert.equal(eligibleRare(a.id,a.progress,a.streak),true);assert.equal(eligibleRare(a.id,a.progress-.01,a.streak),false);assert.equal(eligibleRare(a.id,a.progress,a.streak-.01),false)}
})
test("ordinary quiet unlocks nine; deep focus unlocks all ten",()=>{
  const s=run(newSession(451),120,quiet,120)
  assert.ok(s.complete);assert.equal(s.discoveries.filter(d=>byId[d.id].rarity==="common").length,9)
  assert.equal(s.discoveries.filter(d=>byId[d.id].rarity!=="common").length,0)
  const d=run(newSession(451),120,deep,120);assert.equal(d.discoveries.filter(x=>byId[x.id].rarity==="common").length,10)
})
test("deep streak tolerates a brief noise spike but resets after sustained noise",()=>{
  let s=run(newSession(1),20)
  assert.equal(s.focus.state,"deep");assert.ok(s.streak>18)
  s=run(s,.3,loud);assert.ok(s.streak>18)
  const p=s.progress;s=run(s,4,loud);assert.equal(s.focus.state,"loud");assert.equal(s.streak,0);assert.ok(s.progress-p<1)
  s=run(s,2,moderate);assert.equal(s.focus.state,"moderate")
  s=run(s,4,deep);assert.equal(s.focus.state,"deep");assert.ok(s.streak>2)
})
test("rare checks only at scheduled intervals while deep, deterministic and never duplicate",()=>{
  const initial={...newSession(1),elapsed:299,progress:85,streak:150,best:150,focus:{state:"deep" as const,candidate:"deep" as const,seconds:3},nextCheck:300}
  const pre=run(initial,.5);assert.equal(pre.rng,initial.rng)
  const checked=run(pre,.5);assert.notEqual(checked.rng,initial.rng);assert.ok(checked.nextCheck>=329.99)
  const noCheck=run(checked,10);assert.equal(noCheck.rng,checked.rng)
  const result=run(newSession(57423),600)
  const ids=result.discoveries.map(d=>d.id);assert.equal(new Set(ids).size,ids.length)
  assert.deepEqual(result,run(newSession(57423),600))
  assert.equal(advance(result,.1,deep,-42,600),result)
})
test("completion keeps earned species, no background catchup, no extra roll",()=>{
  const s={...newSession(1),progress:80,pending:["whiteLion" as const]}
  const finished=settle(s);assert.equal(finished.discoveries.length,9);assert.equal(finished.rng,s.rng)
  const jump=advance(newSession(1),1000,deep,-42,600);assert.equal(jump.elapsed,.5);assert.equal(jump.rng,1)
})
test("seeded lottery frequencies match configured odds over many independent draws",()=>{
  let seed=41827832
  for(const a of rares){
    let hits=0
    for(let i=0;i<50000;i++){const d=nextRandom(seed);seed=d.seed;if(d.value<a.chance)hits++}
    assert.ok(Math.abs(hits/50000-a.chance)<.005)
  }
})

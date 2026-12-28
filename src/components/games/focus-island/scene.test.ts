import { strict as assert } from "node:assert"
import { test } from "node:test"
import { random,growth } from "./art"
import { rabbitPose } from "./rabbit"
import { dolphinCount,dolphinPose } from "./dolphins"
import { defaults,makeScene,renderIsland,views } from "./scene"

test("seeded procedural generation is reproducible",()=>{
  const a=random(417),b=random(417),c=random(418)
  const values=Array.from({length:20},a)
  assert.deepEqual(values,Array.from({length:20},b))
  assert.notDeepEqual(values,Array.from({length:20},c))
  assert.equal(growth(0,8,45),0);assert.equal(growth(100,8,45),1)
})
test("rabbit stays on its island path and uses all four behaviors",()=>{
  const actions=new Set()
  for(let t=0;t<36;t+=.05){
    const p=rabbitPose(t)
    assert.ok(p.x>=551&&p.x<=675&&p.y>=356&&p.y<=371)
    assert.ok(p.hop>=0&&p.hop<=16)
    actions.add(p.action)
  }
  assert.deepEqual([...actions].sort(),["eat","hop","look","rest"])
})
test("three dolphins patrol the sea, breach and dive on independent cycles",()=>{
  assert.equal(dolphinCount,3)
  for(let i=0;i<dolphinCount;i++){
    const phases=new Set<string>()
    let highest=-Infinity,previous=dolphinPose(0,i)
    for(let t=.025;t<48;t+=.025){
      const pose=dolphinPose(t,i)
      assert.ok(Object.values(pose).filter(v=>typeof v==="number").every(Number.isFinite))
      assert.ok(pose.x>100&&pose.x<920&&pose.waterY>150&&pose.waterY<530)
      assert.ok(Math.abs(pose.altitude-previous.altitude)<4,"Abrupt waterline transition")
      if(pose.direction!==previous.direction)assert.ok(pose.altitude< -20,"Turn must be submerged")
      phases.add(pose.phase);highest=Math.max(highest,pose.altitude);previous=pose
    }
    assert.deepEqual([...phases].sort(),["dive","jump","swim"])
    assert.ok(highest>30,"Dolphin should visibly clear the ocean surface")
  }
  assert.ok(new Set(Array.from({length:dolphinCount},(_,i)=>dolphinPose(0,i).phase)).size>1)
})
test("render commands run for all review views and growth levels",()=>{
  // Command-level testing only, not a visual pixel test.
  const finite=(...values:number[])=>assert.ok(values.every(Number.isFinite),"Invalid coordinate")
  class FakePath {
    constructor(d?:string){assert.ok(!d||!/(NaN|Infinity)/.test(d))}
    moveTo=finite;lineTo=finite;quadraticCurveTo=finite;bezierCurveTo=finite;closePath(){}
  }
  const previous=Object.getOwnPropertyDescriptor(globalThis,"Path2D")
  Object.defineProperty(globalThis,"Path2D",{configurable:true,value:FakePath})
  try{
    const scene=makeScene(417),other=makeScene(417)
    assert.deepEqual(scene.grass,other.grass)
    scene.tree.branches.forEach((b,i)=>assert.ok(b.parent<i))
    let depth=0,draws=0
    const grad={addColorStop(offset:number){assert.ok(offset>=0&&offset<=1)}}
    const p={save(){depth++},restore(){assert.ok(depth>0);depth--},translate:finite,rotate:finite,scale:finite,
      clearRect:finite,fillRect:finite,ellipse:finite,moveTo:finite,quadraticCurveTo:finite,
      lineTo:finite,beginPath(){},closePath(){},clip(){},fill(){draws++},stroke(){draws++},
      createLinearGradient(...args:number[]){finite(...args);return grad},
      createRadialGradient(...args:number[]){finite(...args);assert.ok(args[2]>=0&&args[5]>=0);return grad},
      globalAlpha:1,
    } as unknown as CanvasRenderingContext2D
    for(const view of views)for(const progress of [0,10,25,45,65,85,100]){
      const count=renderIsland(p,scene,7.3,{...defaults,view,progress,environment:progress>70?"night":"day",noise:progress>70?"loud":"quiet",celebrate:progress===100})
      assert.ok(count>=0);assert.equal(depth,0)
    }
    assert.ok(draws>0)
  }finally{
    if(previous)Object.defineProperty(globalThis,"Path2D",previous)
    else Reflect.deleteProperty(globalThis,"Path2D")
  }
})

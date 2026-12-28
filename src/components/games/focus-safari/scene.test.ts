import {strict as assert} from "node:assert"
import {test} from "node:test"
import {foot,pose,species,actions,speed,stride} from "./rig"
import {defaults,makeScene,renderSafari} from "./scene"
import {makeWorld,syncWorld,updateWorld,inWater,WORLD_ANIMAL_SCALE,perspectiveScale} from "./world"
import {commons} from "./species"

test("hoof contact speed matches root movement during stance",()=>{
  for(const kind of species){
    const p=foot(.1,0,stride[kind],10,1),dt=.01,gait=dt*speed[kind]/stride[kind]*.64
    const q=foot(.1+gait,0,stride[kind],10,1)
    assert.ok(Math.abs((q.x-p.x)/dt+speed[kind])<1e-8)
    assert.equal(p.y,0)
    assert.ok(foot(.82,0,stride[kind],10,1).y<0)
    assert.equal(pose(kind,0,"idle").motion,0)
  }
})
test("individual animals keep bounded positions and land animals avoid the lake",()=>{
  const world=makeWorld(735);syncWorld(world,species,0,true)
  for(const id of species)assert.equal(world.animals.filter(a=>a.kind===id).length,1)
  for(let t=0;t<120;t+=.1){
    updateWorld(world,t,"quiet",false)
    for(const a of world.animals){assert.ok(Number.isFinite(a.x)&&Number.isFinite(a.y));assert.ok(a.x>=0&&a.x<=960);assert.ok(a.kind==="hippo"||!inWater(a.x,a.y))}
  }
})
test("each discovery spawns one smaller resident and repeated updates never duplicate it",()=>{
  const world=makeWorld(1234)
  syncWorld(world,["zebra","zebra"],0,true)
  assert.equal(world.animals.length,1)
  const first=world.animals[0]
  assert.equal(WORLD_ANIMAL_SCALE,.64)
  assert.ok(first.scale>=.68*WORLD_ANIMAL_SCALE*.91*perspectiveScale(first.y)&&first.scale<=.68*WORLD_ANIMAL_SCALE*1.06*perspectiveScale(first.y))
  syncWorld(world,["zebra","elephant","elephant"],1,true)
  assert.equal(world.animals.length,2)
  assert.equal(world.animals[0],first)
  syncWorld(world,species,2,true)
  assert.equal(world.animals.length,species.length)
  syncWorld(world,species,3,true)
  assert.equal(world.animals.length,species.length)
})
test("new species enter from the scene boundary and settle",()=>{
  const world=makeWorld(122);syncWorld(world,["zebra","hippo"],0,false)
  assert.ok(world.animals.every(a=>a.x<0||a.x>960))
  for(let t=0;t<90;t+=.05)updateWorld(world,t,"quiet",false)
  assert.ok(world.animals.every(a=>a.x>0&&a.x<960&&a.state!=="arriving"))
})
test("full safari spreads all residents across four depth bands with no initial footprint crowding",()=>{
  for(const seed of [735,122,2026]){
    const w=makeWorld(seed);syncWorld(w,species,0,true)
    assert.equal(w.animals.length,20)
    const bands=[w.animals.filter(a=>a.y<265),w.animals.filter(a=>a.y>=265&&a.y<365),w.animals.filter(a=>a.y>=365&&a.y<455),w.animals.filter(a=>a.y>=455)]
    assert.ok(bands.every(b=>b.length>=4))
    for(let i=0;i<w.animals.length;i++)for(let j=i+1;j<w.animals.length;j++){
      const a=w.animals[i],b=w.animals[j]
      assert.ok(Math.hypot(a.x-b.x,(a.y-b.y)*2.7)>60*(a.scale+b.scale))
    }
    assert.ok(perspectiveScale(226)<perspectiveScale(499))
    assert.equal(w.animals.find(a=>a.kind==="hippo")?.action,"swim")
  }
})
test("all ten common animals span the savanna with smaller projected footprints",()=>{
  for(const seed of [735,122,2026]){
    const w=makeWorld(seed);syncWorld(w,commons.map(a=>a.id),0,true)
    assert.equal(w.animals.length,10)
    assert.ok(Math.max(...w.animals.map(a=>a.x))-Math.min(...w.animals.map(a=>a.x))>710)
    assert.ok(Math.max(...w.animals.map(a=>a.y))-Math.min(...w.animals.map(a=>a.y))>285)
    for(let i=0;i<w.animals.length;i++)for(let j=i+1;j<w.animals.length;j++){
      const a=w.animals[i],b=w.animals[j]
      assert.ok(Math.hypot(a.x-b.x,(a.y-b.y)*2.7)>85*(a.scale+b.scale))
    }
  }
})
test("a land resident can cross from the east to the west bank without entering water",()=>{
  const w=makeWorld(735);syncWorld(w,["elephant"],0,true)
  const a=w.animals[0]
  a.x=940;a.y=342;a.tx=605;a.ty=342;a.state="moving";a.since=0
  let arrived=false
  for(let t=0;t<130;t+=.05){
    updateWorld(w,t,"quiet",false)
    assert.ok(!inWater(a.x,a.y))
    if(w.animals[0].state==="settled"){arrived=true;break}
  }
  assert.ok(arrived);assert.ok(a.x<630)
})
test("phoenix remains in flight during entry, settled states and noise",()=>{
  for(const instant of [false,true]){
    const w=makeWorld(735);syncWorld(w,["phoenix"],0,instant)
    for(let t=0;t<100;t+=.1){
      updateWorld(w,t,t%13<4?"loud":t%13<6?"moderate":"quiet",t>60)
      assert.equal(w.animals.length,1)
      assert.equal(w.animals[0].action,"fly")
    }
  }
})
test("seeded grass geometry is repeatable",()=>{
  assert.deepEqual(makeScene(735),makeScene(735))
  assert.notDeepEqual(makeScene(735).grass,makeScene(736).grass)
})
test("all views and motions draw finite balanced Canvas commands",()=>{
  const finite=(...n:number[])=>assert.ok(n.every(Number.isFinite))
  class FakePath{
    constructor(d?:string){assert.ok(!d||!/(NaN|Infinity)/.test(d))}
    moveTo=finite;lineTo=finite;quadraticCurveTo=finite;bezierCurveTo=finite;closePath(){}
  }
  const old=Object.getOwnPropertyDescriptor(globalThis,"Path2D")
  Object.defineProperty(globalThis,"Path2D",{configurable:true,value:FakePath})
  try{
    let depth=0,draws=0
    const grad={addColorStop(n:number){assert.ok(n>=0&&n<=1)}}
    const p={save(){depth++},restore(){depth--;assert.ok(depth>=0)},translate:finite,scale:finite,rotate:finite,clearRect:finite,fillRect:finite,ellipse:finite,moveTo:finite,lineTo:finite,beginPath(){},closePath(){},clip(){},fill(){draws++},stroke(){draws++},createLinearGradient(...n:number[]){finite(...n);return grad},createRadialGradient(...n:number[]){finite(...n);return grad},globalAlpha:1} as unknown as CanvasRenderingContext2D
    const scene=makeScene(735)
    for(const view of species)for(const action of actions)for(const time of [0,1.4,4.8,15.3]){
      assert.equal(renderSafari(p,scene,time,{...defaults,view,action,debug:true}),1);assert.equal(depth,0)
    }
    // Every species retains a simplified illustration on low quality; high
    // quality adds surface/detail layers in the same articulated pose.
    for(const view of species){
      const before=draws
      assert.equal(renderSafari(p,scene,8.5,{...defaults,view,action:"idle",quality:"low"}),1)
      const low=draws-before
      assert.equal(renderSafari(p,scene,8.5,{...defaults,view,action:"idle",quality:"high"}),1)
      assert.ok(draws-before-low>low,`${view} should render additional material detail at high quality`)
      assert.equal(depth,0)
    }
    for(const progress of [0,5,15,35,45,100]){
      assert.equal(renderSafari(p,scene,100,{...defaults,progress,quality:"low"}),commons.filter(a=>a.progress<=progress).length);assert.equal(depth,0)
    }
    for(const id of ["whiteTiger","snowLeopard","wolf","bear","flamingo","phoenix"] as const){
      const encounter=makeScene(735)
      const opts={...defaults,discovered:[id],event:id}
      assert.equal(renderSafari(p,encounter,0,opts),1)
      assert.equal(encounter.encounter.waiting.get(id),0)
      renderSafari(p,encounter,3,{...opts,event:null})
      assert.ok(encounter.encounter.waiting.has(id))
      renderSafari(p,encounter,8,{...opts,event:null})
      assert.ok(!encounter.encounter.waiting.has(id))
      assert.equal(depth,0)
    }
    assert.ok(draws>0)
  }finally{if(old)Object.defineProperty(globalThis,"Path2D",old);else Reflect.deleteProperty(globalThis,"Path2D")}
})

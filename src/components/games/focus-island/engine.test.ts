import {strict as assert} from "node:assert"
import {test} from "node:test"
import {advance,stageAt,newSession,detect,newDetector,rmsLevel} from "./engine"
import {fishPose,insectPose,birdPose,squirrelPose} from "./animals"
import {pondCenter} from "./garden"

test("six stages have the specified unlock thresholds",()=>{
  assert.deepEqual([0,9.99,10,24.99,25,44.99,45,64.99,65,84.99,85,100].map(stageAt),[0,0,1,1,2,2,3,3,4,4,5,5])
})
test("quiet progresses, light noise slows, loud noise never removes unlocked ecology",()=>{
  const s=advance(newSession(),45,"quiet",100,0.25)
  assert.equal(s.progress,45);assert.equal(s.developed,45);assert.equal(s.quietTime,45)
  const mild=advance(s,10,"noisy",100,.25)
  assert.ok(mild.progress>45&&mild.progress<47)
  const loud=advance(mild,40,"loud",100,.5)
  assert.ok(loud.progress<46);assert.equal(loud.developed,mild.developed);assert.equal(stageAt(loud.developed),3)
  assert.equal(advance(loud,100,"loud",100,0).progress,loud.progress)
  const done=advance(loud,200,"quiet",100,.25)
  assert.equal(done.progress,100);assert.equal(done.developed,100);assert.ok(done.complete)
  assert.equal(advance(done,100,"loud",100,.5),done)
})
test("detector rejects brief spikes, confirms loud sound and recovers with hysteresis",()=>{
  assert.equal(rmsLevel(new Float32Array(1024)),-90)
  assert.ok(Math.abs(rmsLevel([.1,-.1,.1,-.1])+20)<.0001)
  let state=newDetector()
  state=detect(state,-8,-42,.1)
  assert.equal(state.state,"quiet")
  for(let i=0;i<30;i++)state=detect(state,-12,-42,.1)
  assert.equal(state.state,"loud")
  for(let i=0;i<3;i++)state=detect(state,-70,-42,.1)
  assert.equal(state.state,"loud")
  for(let i=0;i<25;i++)state=detect(state,-70,-42,.1)
  assert.equal(state.state,"quiet")
})
test("fish stay in pond, squirrels stay on land and insect paths reach chosen flowers",()=>{
  for(let t=0;t<120;t+=.2){
    for(let i=0;i<4;i++){const f=fishPose(t,i);assert.ok(Math.hypot((f.x-pondCenter.x)/42,(f.y-pondCenter.y)/15)<=1.001)}
    const s=squirrelPose(t,"quiet");assert.ok(s.x>=263&&s.x<=360&&s.y>=290&&s.y<=338)
    const b=birdPose(t,0,"quiet");assert.ok(b.x>200&&b.x<800&&b.y>0)
  }
  const target=[{x:600,y:300},{x:650,y:290}]
  const pose=insectPose(6,0,target,"quiet")
  assert.equal(pose.state,"perch");assert.equal(pose.x,target[1].x);assert.equal(pose.y,target[1].y)
})

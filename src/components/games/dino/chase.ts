import { planAttempt } from "../round-plan"
export type Phase = "ready" | "explore" | "roar" | "run" | "pounce" | "hold" | "caught" | "escape" | "retry" | "summary"
export type Action = "jog" | "jump" | "trip" | "dodge" | "slip"
export function expedition(count: number, quota: number) {
  return {
    phase: "ready" as Phase, age: 0, time: 0, distance: 0, quota: Math.min(count, quota), retries: 0, outcome: "SUCCESS" as "SUCCESS" | "RETRY",
    runners: Array.from({length:count}, (_,id) => ({
      id, x: 275+(id*157)%580, y: 275+(id*67)%193, rhythm: Math.random()*6.28,
      action: "jog" as Action, reaction: 0, lastObstacle: -1, captured: false,
    })),
    focus: -1, picked: [] as number[], rexX: -140, rexY: 370, zoom: 1,
  }
}
export type Chase = ReturnType<typeof expedition>
export function start(scene: Chase) {
  if(scene.phase==="ready") scene.phase="explore"
  else if((scene.phase==="caught" || scene.phase==="retry") && scene.picked.length<scene.quota) scene.phase="run"
  else return
  const plan = planAttempt(scene.runners.filter(r => !r.captured), scene.retries)
  scene.focus = plan.student.id
  scene.outcome = plan.outcome
  scene.age=0
}
export function obstacles(distance: number) {
  const first=Math.max(0,Math.floor((distance-850)/350))
  return Array.from({length:4},(_,n)=>{
    const id=first+n
    return {id, type:id%4, x:1000+id*350-distance, y:290+id*71%150}
  })
}
export function advance(s: Chase, dt: number) {
  s.time+=dt; s.age+=dt
  const running=s.phase==="run" || s.phase==="pounce"
  if(running) s.distance+=dt*(s.phase==="pounce"?125:98)
  const objects=obstacles(s.distance)
  for(const r of s.runners) {
    if(r.captured) continue
    r.reaction=Math.max(0,r.reaction-dt)
    if(!r.reaction)r.action="jog"
    if(running){
      r.x=Math.max(225,Math.min(898,r.x+dt*(Math.sin(s.time*1.1+r.rhythm)*18+(r.action==="slip"?-32:0))))
      for(const o of objects){
        if(o.id===r.lastObstacle || Math.abs(o.x-r.x)>31 || Math.abs(o.y-r.y)>45)continue
        r.lastObstacle=o.id
        r.action=o.type===0?(Math.random()<.25?"trip":"jump"):o.type===1?"dodge":o.type===2?"slip":"jump"
        r.reaction=1
      }
    }
  }
  if(s.phase==="explore" && s.age>=3){s.phase="roar";s.age=0}
  else if(s.phase==="roar"){
    s.rexX=-135+275*Math.min(1,s.age/2.4)
    if(s.age>=3){s.phase="run";s.age=0}
  }else if(s.phase==="run"){
    const available=s.runners.filter(r=>!r.captured)
    const decoy=available[Math.floor(s.age/1.8)%available.length]
    s.rexX+=(Math.min(370,decoy.x-125)-s.rexX)*dt*1.5
    s.rexY+=(decoy.y-s.rexY)*dt
    s.zoom+=(1-s.zoom)*dt*4
    if(s.age>=7){
      s.runners[s.focus].reaction=1
      s.runners[s.focus].action="jump"
      s.phase="pounce";s.age=0
    }
  }else if(s.phase==="pounce"){
    const r=s.runners[s.focus]
    if (s.age > 1 && s.age < 1.65) {
      r.x = Math.min(898, r.x + dt * 155)
      r.action = "jump"
      r.reaction = 1 - (s.age - 1) / .65
    }
    s.rexX+=(r.x-81-s.rexX)*Math.min(1,dt*(1.6+s.age*2))
    s.rexY+=(r.y+60-s.rexY)*Math.min(1,dt*4)
    s.zoom+=(1.32-s.zoom)*dt*1.8
    if(s.age >= 2.9) {
      s.phase = s.outcome === "SUCCESS" ? "hold" : "escape"
      s.age = 0
    }
  } else if (s.phase === "hold" && s.age >= 1 || s.phase === "escape" && s.age >= 1.2) settleChase(s)
}

export function settleChase(s: Chase) {
  if (!["explore","roar","run","pounce","hold","escape"].includes(s.phase)) return
  s.age = 0
  if (s.outcome === "RETRY") {
    s.retries++
    s.phase = "retry"
  } else {
    s.retries = 0
    s.runners[s.focus].captured = true
    s.picked.push(s.focus)
    s.phase = "caught"
  }
}

export function endChase(s: Chase) {
  s.phase = "summary"
}

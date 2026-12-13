import { planAttempt } from "../round-plan"
export type Phase = "city" | "blackout" | "arrival" | "scan" | "lock" | "lift" | "struggle" | "escape" | "beamUp" | "caught" | "end"
export function mission(names: string[], target: number) {
  const people = Array.from({length: names.length + 14}, (_, i) => ({
    name: names[i] ?? "", x: 35 + (i * 173 % 890), y: 355 + (i * 47 % 146),
    direction: i % 2 ? 1 : -1, beat: i * 2.37, hidden: false,
  }))
  return { phase: "city" as Phase, age: 0, time: 0, people, target: Math.min(target,names.length), retries: 0, outcome: "SUCCESS" as "SUCCESS" | "RETRY",
    available: names.map((_, i) => i), picked: [] as number[], focus: -1,
    ship: 480, capture: 0, escape: 0, escapeRate: 0 }
}
export type Mission = ReturnType<typeof mission>
export function enter(m: Mission, phase: Phase) {
  m.phase = phase
  m.age = 0
}
export function launch(m: Mission, first: boolean) {
  const plan = planAttempt(m.available, m.retries, m.retries ? m.focus : undefined)
  m.focus = plan.student
  m.outcome = plan.outcome
  m.escapeRate = plan.outcome === "RETRY" ? .31 : .16
  m.capture = m.escape = 0
  enter(m,first ? "blackout" : "scan")
}

export function settleMission(m: Mission) {
  if (!["blackout","arrival","scan","lock","lift","struggle","beamUp"].includes(m.phase)) return
  if (m.outcome === "RETRY") {
    m.retries++
    m.escape = 1
    enter(m,"escape")
  } else {
    m.retries = 0
    m.people[m.focus].hidden = true
    m.available = m.available.filter(id => id !== m.focus)
    m.picked.push(m.focus)
    enter(m,"caught")
  }
}
export function tick(m: Mission, dt: number) {
  m.age += dt
  m.time += dt
  const calm = m.phase === "city"
  for (const [i,p] of m.people.entries()) {
    if (p.hidden || (i === m.focus && ["lock","lift","struggle","beamUp"].includes(m.phase)) || m.phase === "blackout") continue
    const pace = calm ? (Math.sin(m.time * .7 + p.beat) > -.42 ? 13 + i % 20 : 0) : 47 + i % 25
    p.x += p.direction * pace * dt
    if (p.x < 24 || p.x > 936) p.direction = p.x < 24 ? 1 : -1
  }
  if (m.phase === "blackout" && m.age >= 2.2) enter(m,"arrival")
  else if (m.phase === "arrival" && m.age >= 2.4) enter(m,"scan")
  else if (m.phase === "scan") {
    m.ship += (480 + 370 * Math.sin(m.age * 1.35) - m.ship) * (1 - Math.exp(-dt * 6))
    if (m.age >= 5.3) {
      enter(m,"lock")
    }
  } else if (m.phase === "lock") {
    m.ship += (m.people[m.focus].x - m.ship) * (1 - Math.exp(-dt * 6))
    if (m.age >= 1) enter(m,"lift")
  } else if (m.phase === "lift" && m.age >= 1.3) enter(m,"struggle")
  else if (m.phase === "struggle") {
    m.capture = Math.min(1,m.capture + dt * (.23 + .075 * Math.sin(m.age*4)))
    m.escape = Math.min(1,m.escape + dt * (m.escapeRate + .07 * Math.cos(m.age*5)))
    if (m.escape >= 1 && m.outcome === "RETRY") settleMission(m)
    else if (m.capture >= 1 && m.outcome === "SUCCESS") enter(m,"beamUp")
  } else if (m.phase === "escape" && m.age >= 1.5) {
    launch(m,false)
  } else if (m.phase === "beamUp" && m.age >= 1.85) settleMission(m)
}

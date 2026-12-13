export type Phase = "city" | "blackout" | "arrival" | "scan" | "lock" | "lift" | "struggle" | "escape" | "beamUp" | "caught" | "end"
export function mission(names: string[], target: number) {
  const people = Array.from({length: names.length + 14}, (_, i) => ({
    name: names[i] ?? "", x: 35 + (i * 173 % 890), y: 355 + (i * 47 % 146),
    direction: i % 2 ? 1 : -1, beat: i * 2.37, hidden: false,
  }))
  return { phase: "city" as Phase, age: 0, time: 0, people, target,
    available: names.map((_, i) => i), picked: [] as number[], focus: -1,
    ship: 480, capture: 0, escape: 0, escapeRate: 0 }
}
export type Mission = ReturnType<typeof mission>
export function enter(m: Mission, phase: Phase) {
  m.phase = phase
  m.age = 0
}
export function tick(m: Mission, dt: number) {
  m.age += dt
  m.time += dt
  const calm = m.phase === "city"
  for (const [i,p] of m.people.entries()) {
    if (p.hidden || (i === m.focus && m.phase !== "scan") || m.phase === "blackout") continue
    const pace = calm ? (Math.sin(m.time * .7 + p.beat) > -.42 ? 13 + i % 20 : 0) : 47 + i % 25
    p.x += p.direction * pace * dt
    if (p.x < 24 || p.x > 936) p.direction = p.x < 24 ? 1 : -1
  }
  if (m.phase === "blackout" && m.age >= 2.2) enter(m,"arrival")
  else if (m.phase === "arrival" && m.age >= 2.4) enter(m,"scan")
  else if (m.phase === "scan") {
    m.ship = 480 + 370 * Math.sin(m.age * 2)
    if (m.age >= 2.8) {
      const slot = Math.floor(Math.random() * m.available.length)
      m.focus = m.available.splice(slot,1)[0]
      m.capture = m.escape = 0
      const spare = m.available.length >= m.target - m.picked.length
      m.escapeRate = spare && Math.random() < .34 ? .28 : .15 + Math.random() * .055
      enter(m,"lock")
    }
  } else if (m.phase === "lock") {
    m.ship += (m.people[m.focus].x - m.ship) * (1 - Math.exp(-dt * 6))
    if (m.age >= 1) enter(m,"lift")
  } else if (m.phase === "lift" && m.age >= 1.3) enter(m,"struggle")
  else if (m.phase === "struggle") {
    m.capture = Math.min(1,m.capture + dt * (.23 + .075 * Math.sin(m.age*4)))
    m.escape = Math.min(1,m.escape + dt * (m.escapeRate + .07 * Math.cos(m.age*5)))
    if (m.escape >= 1) enter(m,"escape")
    else if (m.capture >= 1) enter(m,"beamUp")
  } else if (m.phase === "escape" && m.age >= 1.5) {
    m.focus = -1
    enter(m,"scan")
  } else if (m.phase === "beamUp" && m.age >= 1.35) {
    m.people[m.focus].hidden = true
    m.picked.push(m.focus)
    enter(m,"caught")
  }
}

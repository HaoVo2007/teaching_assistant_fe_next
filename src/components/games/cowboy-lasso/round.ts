import { ease, mix, randomIndex } from "../round-plan"

export type Point = { x: number; y: number }
export const beats = { whistle: 3.2, ride: 3.55, scan: 5.35, spin: 6.05 } as const

export const tugBeats = { plant: .74, skid: 1.13, grip: 2.55 } as const

const escapes = ["dodge", "fence", "slip"] as const
const stunts = ["surge", "circle", "stumble", "graze", "herd", "jump", "drag"] as const
export type Escape = typeof escapes[number]
export type Stunt = typeof stunts[number]

type EscapeAttempt = {
  cow: number
  kind: Escape
  spin: number
  toss: number
  land: number
  getAway: number
  release: number
  leaveAt: number
  end: number
}

export function planRound(target: number, count: number) {
  const missCount = count > 1 ? 1 + randomIndex(Math.min(3, count - 1)) : 0
  const holdoutCount = Math.min(5, count)
  const pool = Array.from({ length: count }, (_, index) => index).filter(index => index !== target)
  const holdouts = [target]
  while (holdouts.length < holdoutCount) {
    holdouts.push(pool.splice(randomIndex(pool.length), 1)[0])
  }

  const homes = pasture(count)
  const groupSize = Math.max(1, Math.ceil(pool.length / 5))
  const departures = new Map(pool.map((cow, order) => {
    const home = homes[cow]
    const group = Math.floor(order / groupSize)
    const start = beats.ride + .3 + group * .74 + (order % groupSize) * .075
    const edge = home.x < 480 ? -91 : 1051
    const destination = { x: edge, y: Math.max(272, Math.min(500, home.y + (cow % 5 - 2) * 17)) }
    const end = start + Math.max(1.95, Math.abs(edge - home.x) / 154)
    return [cow, { start, end, destination }] as const
  }))
  const herdClear = Math.max(0, ...Array.from(departures.values(), departure => departure.end))
  let spin: number = beats.spin
  const misses: EscapeAttempt[] = holdouts.slice(1, 1 + missCount).map(cow => {
    const kind = escapes[randomIndex(escapes.length)]
    const toss = spin + 1.43
    const land = toss + .91
    const release = land + (kind === "slip" ? 1.19 : .69)
    const getAway = kind === "slip" ? release : land
    const leaveAt = Math.max(getAway + .67, herdClear + .16)
    const end = Math.max(release + 1.16, leaveAt + .54)
    const attempt = { cow, kind, spin, toss, land, getAway, release, leaveAt, end }
    spin = end + .27
    return attempt
  })
  const toss = spin + 1.74
  const land = toss + 1.02
  const hold = land + 5.08
  return { target, holdouts, departures, misses, stunt: stunts[randomIndex(stunts.length)], spin, toss, land, hold, reveal: hold + 2.4 }
}

export type Round = ReturnType<typeof planRound>

export function activeMiss(round: Round, time: number) {
  return round.misses.find(miss => time >= miss.spin && time < miss.end)
}

const holdoutPositions = [
  { x: 722, y: 385 },
  { x: 492, y: 312 },
  { x: 643, y: 445 },
  { x: 351, y: 299 },
  { x: 240, y: 465 },
]

export function pulse(t: number, begin: number, duration: number) {
  const phase = (t - begin) / duration
  return phase > 0 && phase < 1 ? Math.sin(Math.PI * phase) : 0
}

export function blend(a: Point, b: Point, amount: number): Point {
  return { x: mix(a.x, b.x, amount), y: mix(a.y, b.y, amount) }
}

export function pasture(count: number): Point[] {
  const columns = Math.max(1, Math.ceil(Math.sqrt(count * 2.55)))
  const rows = Math.max(1, Math.ceil(count / columns))
  return Array.from({ length: count }, (_, index) => ({
    x: 100 + ((index % columns) + .5) * 746 / columns,
    y: 278 + ((Math.floor(index / columns)) + .35) * 200 / rows + Math.sin(index * 2.7) * 11,
  }))
}

export const breeds = [
  { coat: "#fff6df", accent: "#554a65", scale: 1.06, trait: "spots" },
  { coat: "#e2a17b", accent: "#ab644f", scale: .94, trait: "solid" },
  { coat: "#e3a16b", accent: "#b86e55", scale: 1.1, trait: "shaggy" },
  { coat: "#c7c9e2", accent: "#8e87b0", scale: .96, trait: "hump" },
  { coat: "#fff4d1", accent: "#ddac91", scale: 1.14, trait: "cream" },
  { coat: "#efb99b", accent: "#c58ba0", scale: .72, trait: "calf" },
] as const

function wander(home: Point, index: number, time: number, alarm: number): Point {
  const phase = time * (.54 + index % 7 * .069) + index * 1.56
  return {
    x: home.x + Math.sin(phase) * (12 + index % 5 * 5 + alarm * 25),
    y: home.y + Math.sin(phase * .73 + index) * (5 + index % 4 * 4 + alarm * 13),
  }
}

function alertness(t: number, index: number, plan: Round) {
  return ease((t - beats.whistle - index % 5 * .12) / 2.15) * (1 - ease((t - plan.hold) / 1.7))
}

function cowPath(home: Point, index: number, t: number, plan: Round | null) {
  const alarm = plan ? alertness(t, index, plan) : 0
  let point = wander(home, index, t, alarm)
  let lift = (index % 6 === 5 ? 25 : 13) * alarm * pulse(t, 4.2 + (index % 5) * .37, .7)
  let braced = 0
  let roll = 0
  let hidden = false
  if (!plan) return { point, lift, braced, roll, hidden, alarm }
  const departure = plan.departures.get(index)
  if (departure) {
    if (t >= departure.start) {
      const origin = wander(home, index, departure.start, alertness(departure.start, index, plan))
      const progress = Math.min(1, (t - departure.start) / (departure.end - departure.start))
      // Ease into the run, keeping momentum until the cow is fully offscreen.
      const travel = progress * progress * (2 - progress)
      point = {
        x: origin.x + (departure.destination.x - origin.x) * travel,
        y: mix(origin.y, departure.destination.y, progress) + Math.sin(progress * Math.PI * 2) * 11,
      }
    }
    return { point, lift, braced, roll, hidden: t >= departure.end, alarm }
  }

  const lane = plan.holdouts.indexOf(index)
  const waiting = holdoutPositions[lane]
  point = blend(point, { x: waiting.x + Math.sin(t * 1.44 + lane) * 29, y: waiting.y + Math.cos(t * 1.17 + lane) * 15 },
    (t - beats.whistle - .48) / (beats.spin - beats.whistle - .48))
  const escape = plan.misses.find(miss => miss.cow === index)
  if (escape && t >= escape.spin) {
    point = blend(point, { x: 714 + Math.sin(t * 3.3) * 31, y: 340 + Math.sin(t * 2.6) * 18 }, (t - escape.spin) / (escape.land - escape.spin))
    if (t >= escape.getAway) {
      const edge = { x: 904, y: escape.kind === "dodge" ? 264 : 386 }
      point = t < escape.leaveAt
        ? blend(point, edge, (t - escape.getAway) / (escape.leaveAt - escape.getAway))
        : blend(edge, { ...edge, x: 1070 }, (t - escape.leaveAt) / (escape.end - escape.leaveAt))
      lift += 42 * pulse(t, escape.getAway - .13, .73)
      hidden = t >= escape.end
    } else if (escape.kind === "slip" && t >= escape.land) {
      braced = .65
      point.x += Math.sin(t * 18) * 11
    }
    return { point, lift, braced, roll, hidden, alarm }
  }

  if (index === plan.target) {
    const focus = ease((t - plan.spin + .68) / 2.2)
    point = blend(point, { x: 716 + Math.sin(t * 3.1) * 31, y: 343 + Math.cos(t * 3.4) * 14 }, focus)
    if (t >= plan.land && t < plan.hold) {
      const age = t - plan.land
      const tension = pulse(t, plan.land, plan.hold - plan.land)
      braced = ease(age / .46) * .73 + tension * .22
      const surge = ease((age - tugBeats.plant) / .94) * (1 - ease((age - tugBeats.grip) / 1.3))
      point.x += surge * 56 + Math.sin(age * 5.3) * 18 * tension
      point.y += Math.sin(age * 7.7) * 14 * tension
      roll = Math.sin(age * 11) * tension * .12
      switch (plan.stunt) {
        case "surge": point.x += 96 * pulse(age, .94, 1.75); break
        case "circle":
          point.x += Math.cos(age * 5) * tension * 72
          point.y += Math.sin(age * 5) * tension * 51
          roll += tension * .23
          break
        case "stumble": point.x += 62 * pulse(age, 1.14, 1.6); break
        case "graze":
          point = blend(point, { x: 706, y: 366 }, pulse(age, .08, 1.5))
          braced *= .73
          point.x += 82 * pulse(age, 1.62, 1.35)
          break
        case "herd":
          point.x -= 118 * pulse(age, .65, 2.55)
          point.y -= 42 * pulse(age, .74, 2.1)
          break
        case "jump":
          lift += 71 * pulse(age, 1.16, 1.04)
          point.y -= 95 * pulse(age, .88, 1.8)
          point.x += 75 * pulse(age, 1.05, 1.35)
          break
        case "drag": point.x += 102 * pulse(age, .9, 1.9); break
      }
    }
    if (t >= plan.hold) point = blend(point, { x: 561, y: 353 }, (t - plan.hold) / 1.7)
  } else if (plan.stunt === "herd") {
    const push = pulse(t, plan.land + .73 + (index % 5) * .12, 1.55)
    point.x += 48 * push * (index % 2 ? -1 : 1)
    point.y += 23 * push * (index % 3 ? 1 : -1)
  }
  return { point, lift, braced, roll, hidden, alarm }
}

export function sampleCow(home: Point, index: number, identity: number, t: number, plan: Round | null) {
  const pose = cowPath(home, index, t, plan)
  const before = cowPath(home, index, Math.max(0, t - .055), plan).point
  const after = cowPath(home, index, t + .055, plan).point
  const selected = !!plan && index === plan.target
  const caught = selected && t >= plan.hold
  const breed = breeds[identity % breeds.length]
  const facing = caught || pose.braced > .5 ? 1 : after.x >= before.x ? 1 : -1
  return {
    ...pose, breed, facing, caught,
    step: Math.sin(t * (3 + pose.alarm * (selected ? 9 : 6) - pose.braced * 2) + identity * 1.46),
    graze: (plan?.stunt === "graze" && selected ? pulse(t, plan.land, 1.6) : (1 - pose.alarm) * Math.max(0, Math.cos(t * 1.45 + identity))),
  }
}

export function sampleRider(t: number, plan: Round | null) {
  const enter = plan ? ease((t - beats.ride + .32) / 1.85) : 0
  const holding = plan && t >= plan.land
  const age = plan ? t - plan.land : -5
  const tug = holding ? pulse(t, plan.land, plan.hold - plan.land) : 0
  const impetus = tug * (.5 + .5 * Math.sin(age * 6))
  const skidTravel = ease((age - tugBeats.skid) / .9) * (1 - ease((age - tugBeats.grip) / 1.35))
  const skid = pulse(age, tugBeats.skid - .055, 1.25)
  const plant = pulse(age, tugBeats.plant - .2, .76)
  const recoil = pulse(age, tugBeats.grip, .82)
  const settle = plan ? ease((t - plan.hold) / 1.75) : 0
  const miss = plan ? activeMiss(plan, t) : undefined
  const firstSwing = miss?.spin ?? plan?.spin ?? beats.spin
  const toss = miss?.toss ?? plan?.toss ?? 0
  const wind = plan ? ease((t - firstSwing) / 1.23) * (1 - ease((t - toss) / .25)) : 0
  const cast = plan ? pulse(t, toss - .07, .96) : 0
  const stumble = plan?.stunt === "stumble" ? pulse(age, 1.3, 1.22) : 0
  const drag = plan?.stunt === "drag" ? pulse(age, 1.12, 2.32) : 0
  const flank = plan?.stunt === "circle" ? tug * Math.sin(age * 5) : 0
  const slip = miss?.kind === "slip" ? pulse(t, miss.land, miss.release - miss.land) : 0
  const x = mix(-135, 297, enter) + wind * 25 + cast * 34 + impetus * 46 + skidTravel * 133 - recoil * 20 + slip * 51 + flank * 46 + settle * 69
  const y = 402 - wind * 9 + flank * 21 + stumble * 11 + skid * 15
  const gait = ((plan ? pulse(t, beats.ride - .15, 2.3) : 0) + wind * .24 + tug * .5 + slip * .48 + settle * (1 - settle)) *
    (1 - .86 * Math.max(skid, plant))
  return {
    x, y, gait, wind, cast, brace: Math.max(tug, plant, recoil), drag, stumble, flank, slip, skid, plant,
    look: plan ? pulse(t, beats.scan - .1, 1.15) : 0, celebrate: plan ? ease((t - plan.hold - .85) / .58) : 0,
  }
}

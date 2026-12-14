import { ease, mix, randomIndex } from "../round-plan"

export type Point = { x: number; y: number }
type Step = readonly [time: number, x: number, y: number]
export type Gag = "box" | "slipper" | "table" | "tail" | "ambush"

export const room = {
  sofa: { x: 182, y: 230 },
  table: { x: 486, y: 300 },
  box: { x: 770, y: 350 },
  slipper: { x: 609, y: 445 },
  hole: { x: 895, y: 302 },
  display: { x: 481, y: 339 },
} as const

const gags = ["box", "slipper", "table", "tail", "ambush"] as const
export const beats = { notice: 3.1, scatter: 5.15, firstGag: 7.35, gagLength: 3.45 } as const

export const finale = {
  windup: 1.06, launch: 1.84, dodge: 2.44, miss: 2.60, skidEnd: 3.32,
  intercept: 4.05, lastWindup: 4.13, lastLaunch: 4.72, catch: 5.42, reveal: 7.82,
} as const

export function planChase(target: number, count: number) {
  const first = randomIndex(gags.length)
  const second = (first + 1 + randomIndex(gags.length - 1)) % gags.length
  const active = count > 4 && randomIndex(4) === 0 ? [gags[first]] : [gags[first], gags[second]]
  const decoys = Array.from({ length: count }, (_, i) => i).filter(i => i !== target)
  const acts = active.map((gag, index) => ({
    gag, at: beats.firstGag + index * beats.gagLength,
    decoy: decoys.length ? decoys.splice(randomIndex(decoys.length), 1)[0] : target,
  }))
  const final = beats.firstGag + acts.length * beats.gagLength
  return { target, acts, final, catchAt: final + finale.catch, revealAt: final + finale.reveal }
}

export type ChasePlan = ReturnType<typeof planChase>
export type CatAction = "sleep" | "listen" | "stalk" | "windup" | "run" | "pounce" | "skid" | "tumble" | "tease" | "hold"

const routes: Record<Gag, { cat: Step[]; mouse: Step[] }> = {
  box: {
    cat: [[0,243,352],[.48,535,384],[.92,745,367],[1.68,754,372],[2.28,721,390],[3.45,468,413]],
    mouse: [[0,341,333],[.58,666,349],[.99,769,349],[1.45,803,376],[1.98,844,411],[3.45,659,461]],
  },
  slipper: {
    cat: [[0,440,395],[.56,531,429],[.98,606,441],[1.48,637,449],[2.22,609,423],[3.45,475,370]],
    mouse: [[0,558,356],[.54,613,427],[.82,645,436],[1.2,693,381],[1.88,650,357],[3.45,392,382]],
  },
  table: {
    cat: [[0,377,349],[.52,575,350],[.96,613,287],[1.37,537,241],[1.73,403,244],[2.22,365,326],[2.65,476,368],[3.45,652,377]],
    mouse: [[0,515,352],[.34,599,318],[.76,560,239],[1.18,415,240],[1.65,365,307],[2.02,420,357],[2.45,565,375],[3.45,720,427]],
  },
  tail: {
    cat: [[0,385,380],[.48,490,419],[1.02,522,411],[1.42,516,418],[1.97,510,407],[2.55,562,391],[3.45,710,429]],
    mouse: [[0,541,442],[.48,434,421],[.95,472,411],[1.34,469,409],[1.63,516,380],[2.22,582,338],[3.45,738,368]],
  },
  ambush: {
    cat: [[0,754,304],[.54,795,302],[1.05,786,316],[1.45,764,401],[1.97,724,429],[2.5,642,450],[3.45,511,382]],
    mouse: [[0,885,367],[.8,813,378],[1.2,759,403],[1.44,709,409],[1.91,653,450],[2.42,598,394],[3.45,385,344]],
  },
}

export function arc(time: number, start: number, duration: number) {
  const progress = (time - start) / duration
  return progress > 0 && progress < 1 ? Math.sin(progress * Math.PI) : 0
}

function slide(a: Point, b: Point, phase: number): Point {
  return { x: mix(a.x, b.x, phase), y: mix(a.y, b.y, phase) }
}

function onRoute(route: Step[], time: number): Point {
  const index = route.findIndex(([at]) => time < at)
  if (index === 0) return { x: route[0][1], y: route[0][2] }
  if (index < 0) {
    const [, x, y] = route[route.length - 1]
    return { x, y }
  }
  const [start, x, y] = route[index - 1]
  const [end, nextX, nextY] = route[index]
  return slide({ x, y }, { x: nextX, y: nextY }, (time - start) / (end - start))
}

const approach: Step[] = [[0,182,230],[3.72,180,229],[4.94,205,308],[5.52,269,342],[6.26,365,394],[6.71,496,419],[7.35,511,413]]
export const missLanding = { x: 715, y: 416 }

const finalCat: Step[] = [
  [0, 515, 385], [.64, 573, 419], [finale.windup, 575, 416],
  [finale.launch, 555, 416], [finale.miss, missLanding.x, missLanding.y],
  [finale.skidEnd, 813, 431], [3.62, 798, 388], [finale.intercept, 899, 337],
  [finale.lastWindup, 867, 347], [finale.lastLaunch, 825, 351],
  [finale.catch, 851, 320], [5.85, 826, 324], [7.15, 444, 360],
]
const finalMouse: Step[] = [
  [0, 657, 356], [.52, 698, 390], [1.05, 687, 426], [1.56, 762, 419],
  [finale.launch, 791, 416], [finale.dodge, 783, 413], [finale.miss + .08, 828, 359],
  [3.03, 897, 349], [3.62, 858, 374], [finale.intercept, 811, 372],
  [finale.lastLaunch, 820, 340], [finale.catch, 890, 311],
  [5.85, 865, 317], [7.15, 481, 339],
]

function skid(age: number) {
  const progress = Math.max(0, Math.min(1, (age - finale.miss) / (finale.skidEnd - finale.miss)))
  return 1 - (1 - progress) ** 2.5
}

export function mouseHomes(count: number): Point[] {
  const columns = Math.max(1, Math.ceil(Math.sqrt(count * 2.55)))
  const rows = Math.max(1, Math.ceil(count / columns))
  return Array.from({ length: count }, (_, i) => ({
    x: 92 + (i % columns + .5) * 790 / columns,
    y: 285 + (Math.floor(i / columns) + .5) * 202 / rows + Math.sin(i * 2.4) * 8,
  }))
}

function mouseWander(home: Point, index: number, time: number, alarm: number): Point {
  const speed = .88 + index % 7 * .087
  const phase = time * speed + index * 1.6
  return {
    x: home.x + Math.sin(phase) * (14 + index % 3 * 6 + alarm * 26),
    y: home.y + Math.sin(phase * .77 + index) * (7 + index % 3 * 3 + alarm * 11),
  }
}

function mousePosition(home: Point, index: number, time: number, plan: ChasePlan | null) {
  const alarm = plan ? ease((time - beats.scatter - index % 5 * .11) / 1.9) : 0
  const movingTime = plan ? Math.min(time, plan.catchAt + (index % 5) * .1) : time
  const wander = mouseWander(home, index, movingTime, alarm)
  if (!plan) return { point: wander, hidden: false, lift: 0, tease: false }
  if (index === plan.target && time >= plan.final - .55) {
    const age = time - plan.final
    const point = slide(wander, onRoute(finalMouse, age), (age + .55) / .55)
    return {
      point, hidden: false, tease: false,
      lift: 16 * arc(age, .46, .53) + 47 * arc(age, finale.dodge, .38) + 12 * arc(age, finale.lastLaunch, .62),
    }
  }

  const act = plan.acts.find(item => item.decoy === index && time >= item.at - .5 && time <= item.at + beats.gagLength)
  if (act) {
    const age = time - act.at
    const route = onRoute(routes[act.gag].mouse, age)
    const point = slide(wander, route, ease((age + .5) / .5) * (1 - ease((age - 2.9) / .55)))
    return {
      point, hidden: act.gag === "box" && age > .98 && age < 1.46,
      lift: 22 * arc(age, .77, .6) + (act.gag === "tail" ? 42 * arc(age, 1.28, .72) : 12 * arc(age, 1.85, .45)),
      tease: age > 1.65 && age < 2.17 && act.gag !== "table",
    }
  }

  // Some mice make a dash into the mouse hole or under the chair.
  const hideAt = beats.scatter + 1.3 + index % 6 * .38
  if (index !== plan.target && index % 3 === 0 && !plan.acts.some(item => item.decoy === index) && time >= hideAt) {
    const point = slide(wander, index % 6 ? { x: 716, y: 323 } : room.hole, (time - hideAt) / 1.72)
    return { point, hidden: time >= hideAt + 1.72, lift: 14 * arc(time, hideAt + .4, .56), tease: false }
  }
  return { point: wander, hidden: false, lift: alarm * 9 * arc(time, beats.scatter + index % 4 * .27, .62), tease: false }
}

export function sampleMouse(home: Point, index: number, time: number, plan: ChasePlan | null) {
  const current = mousePosition(home, index, time, plan)
  const before = mousePosition(home, index, Math.max(0, time - .04), plan).point
  const after = mousePosition(home, index, time + .04, plan).point
  const caught = !!plan && index === plan.target && time >= plan.catchAt
  const alarm = !!plan && time >= beats.scatter && time < plan.catchAt
  const strideRate = !alarm ? 9 : index === plan?.target || current.lift > 0 ? 21 : 14
  return {
    ...current, caught, alarm, facing: caught || after.x >= before.x ? 1 : -1,
    stride: caught ? Math.sin(time * 7) * .28 : Math.sin(time * strideRate + index * 1.4),
    sprint: plan && index === plan.target ? arc(time - plan.final, finale.dodge, 1.06) : 0,
  }
}

export function sampleCat(time: number, plan: ChasePlan | null) {
  let action: CatAction = "sleep"
  let point: Point = room.sofa
  let lift = 0, spin = 0, impact = 0, facing = 1, load = 0, slideForce = 0
  if (plan) {
    if (time < beats.firstGag) {
      action = time < beats.notice ? "sleep" : time < 3.95 ? "listen" : time < beats.scatter ? "stalk" : "run"
      point = onRoute(approach, time)
      lift = 25 * arc(time, 4.45, .5)
    } else if (time < plan.final) {
      const index = Math.min(plan.acts.length - 1, Math.floor((time - beats.firstGag) / beats.gagLength))
      const act = plan.acts[index]
      const age = time - act.at
      const previous = index ? onRoute(routes[plan.acts[index - 1].gag].cat, beats.gagLength) : onRoute(approach, beats.firstGag)
      const route = routes[act.gag].cat
      point = slide(previous, onRoute(route, age), age / .4)
      const next = onRoute(route, age + .045)
      const last = onRoute(route, Math.max(0, age - .045))
      facing = next.x >= last.x ? 1 : -1
      if (act.gag === "table") {
        action = age < 2.6 ? "run" : "tease"
        spin = arc(age, 2.42, .68) * .23
      } else if (act.gag === "tail") {
        action = age < .92 ? "run" : age < 2.22 ? "tumble" : "run"
        spin = ease((age - 1.06) / 1.12) * Math.PI * 2
      } else {
        action = age < .57 ? "stalk" : age < 1.26 ? "pounce" : age < 2.03 ? "tumble" : "run"
        lift = 55 * arc(age, .53, .76)
        impact = arc(age, 1.02, .69)
        spin = (act.gag === "box" ? -.11 : .48) * impact
      }
    } else {
      const age = time - plan.final
      const previous = onRoute(routes[plan.acts[plan.acts.length - 1].gag].cat, beats.gagLength)
      point = slide(previous, onRoute(finalCat, age), age / .45)
      const next = onRoute(finalCat, age + .045)
      const last = onRoute(finalCat, Math.max(0, age - .045))
      facing = age >= finale.windup && age < finale.skidEnd || age > 6.5 || next.x >= last.x ? 1 : -1
      if (age >= finale.miss && age < finale.skidEnd) {
        const progress = skid(age)
        point = { x: missLanding.x + 98 * progress, y: missLanding.y + 15 * progress }
        action = "skid"
        slideForce = (1 - progress) ** .5
        spin = .11 + .12 * slideForce
      } else if (time >= plan.catchAt) {
        action = "hold"
      } else if ((age >= finale.windup && age < finale.launch) || (age >= finale.lastWindup && age < finale.lastLaunch)) {
        action = "windup"
        load = Math.max(ease((age - finale.windup) / .58) * (age < finale.launch ? 1 : 0), ease((age - finale.lastWindup) / .48) * (age >= finale.lastWindup ? 1 : 0))
        if (age < finale.launch) {
          point.x += Math.sin(age * 26) * load * 2.5
        } else {
          facing = 1
        }
      } else {
        action = (age >= finale.launch && age < finale.miss) || age >= finale.lastLaunch ? "pounce" : "run"
      }
      lift = 95 * arc(age, finale.launch, finale.miss - finale.launch) +
        82 * arc(age, finale.lastLaunch, finale.catch - finale.lastLaunch) + 15 * arc(age, 5.84, 1.31)
      impact = Math.max(arc(age, finale.miss - .025, .42), arc(age, finale.catch - .025, .44))
    }
  }
  return { ...point, action, facing, lift, spin, impact, load, slideForce }
}

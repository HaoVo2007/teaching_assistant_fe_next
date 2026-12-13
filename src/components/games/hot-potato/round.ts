import { randomIndex } from "../round-plan"

export const fuseSeconds = 20
export const revealAt = fuseSeconds + 1.65
const tricks = ["lob", "bounce", "smoke", "cling", "spin", "swell"] as const
export type Trick = (typeof tricks)[number] | "pass"
export type Pass = { from: number; to: number; start: number; end: number; trick: Trick }
export type Round = { target: number; passes: Pass[]; routes: { angle: number; radius: number }[][] }

// Indices refer to the remaining roster, which stays fixed until the next round.
export function planRound(count: number): Round {
  const target = randomIndex(count)
  const events = [...tricks]
  for (let i = events.length - 1; i > 0; i--) {
    const j = randomIndex(i + 1)
    ;[events[i], events[j]] = [events[j], events[i]]
  }
  const passes: Pass[] = []
  let start = 0
  while (start < fuseSeconds) {
    const trick = passes.length % 2 === 1 && events.length ? events.pop()! : "pass"
    const duration = (1.28 - .65 * start / fuseSeconds) + randomIndex(28) / 100 + (trick === "pass" ? 0 : .65)
    const end = Math.min(fuseSeconds, start + duration)
    passes.push({ from: 0, to: 0, start, end: fuseSeconds-end < .65 ? fuseSeconds : end, trick })
    start = passes[passes.length-1].end
  }
  let receiver = target
  for (let i = passes.length-1; i >= 0; i--) {
    const offset = count > 1 ? 1 + randomIndex(count-1) : 0
    passes[i].to = receiver
    receiver = (receiver + offset) % count
    passes[i].from = receiver
  }
  const routes = Array.from({length: count}, () =>
    Array.from({length: 12}, (_, leg) => ({
      angle: leg ? randomIndex(201)/100-1 : 0,
      radius: leg ? randomIndex(121)/100-.88 : 0,
    })))
  return { target, passes, routes }
}

export function sample(round: Round, time: number) {
  const pass = round.passes.find(p => time < p.end) ?? round.passes[round.passes.length-1]
  const progress = Math.min(1, Math.max(0, (time-pass.start)/(pass.end-pass.start)))
  const windup = pass.trick === "pass" || pass.trick === "lob" || pass.trick === "bounce" ? .31 : .48
  const flight = Math.min(1, Math.max(0,(progress-windup)/(.86-windup)))
  const following = round.passes[round.passes.indexOf(pass)+1]
  const carrier = flight === 1 ? pass.to : pass.from
  const receiver = flight === 1 ? following?.to : pass.to
  return { pass, carrier, receiver: receiver === carrier ? undefined : receiver, progress, windup, flight: flight*flight*(3-2*flight), blast: time-fuseSeconds }
}

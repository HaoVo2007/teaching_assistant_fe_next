import type { Question } from "@/lib/api/question"
import { isFullOrder } from "@/lib/ordering"
import { encounters, journeyDifficulties, stats, worlds, type Creature, type Encounter, type JourneyDifficulty, type World } from "./data"

export type Draft = { index?: number; bool?: boolean; pairs?: Record<string, string>; order?: string[] }

export function grade(q: Question, draft: Draft): boolean | undefined {
  const { content, answer } = q
  switch (q.type) {
    case "multiple_choice": return draft.index === undefined ? undefined : draft.index === answer.correct_index
    case "true_false": return draft.bool === undefined ? undefined : draft.bool === answer.correct_bool
    case "ordering": return isFullOrder(content.items ?? [], draft.order ?? []) ?
      draft.order!.every((id, i) => id === answer.correct_order?.[i]) : undefined
    case "matching":
      if (!content.left_items?.every(({ id }) => draft.pairs?.[id])) return undefined
      return answer.pairs?.every(({ left_id, right_id }) => draft.pairs?.[left_id] === right_id) ?? false
  }
}

export function playable(q: Question) {
  if (!q.content?.question?.trim() || !q.answer) return false
  const { content, answer } = q
  switch (q.type) {
    case "multiple_choice": return Boolean(content.options && content.options.length >= 2 &&
      Number.isInteger(answer.correct_index) && answer.correct_index! >= 0 && answer.correct_index! < content.options.length)
    case "true_false": return typeof answer.correct_bool === "boolean"
    case "ordering": return isFullOrder(content.items ?? [], answer.correct_order ?? [])
    case "matching": {
      const left = new Set(content.left_items?.map(item => item.id))
      const right = new Set(content.right_items?.map(item => item.id))
      return left.size > 0 && answer.pairs?.length === left.size &&
        answer.pairs.every(pair => left.delete(pair.left_id) && right.delete(pair.right_id))
    }
    default: return false
  }
}

const firstTryEnergy = 5
const retryEnergy = 3

function evolutionCosts(total: number) {
  return [
    Math.max(3, Math.ceil(total * .26)) * firstTryEnergy,
    Math.max(4, Math.ceil(total * .30)) * firstTryEnergy,
    Math.max(5, Math.ceil(total * .30)) * firstTryEnergy,
  ] as const
}

function strike(stage: number, defense: number, creature: Creature, combo: number) {
  const styleFactor = creature.style === "strike" ? 1.12 : creature.style === "swift" ? 1.07 : creature.style === "combo" && combo >= 3 ? 1.06 : 1
  const comboFactor = combo === 5 ? 1.18 : combo === 3 ? 1.10 : 1
  return Math.max(1, Math.round(stats[stage].attack * styleFactor * comboFactor - defense * (creature.style === "pierce" ? .09 : .3)))
}

export type Zone = { world: World; training: number; questions: Question[]; defense: number; threat: number }
export function plan(questions: Question[], worldId: string): Zone[] {
  const length = questions.length
  if (!length) return []
  const count = worldId !== "all" || length < 10 ? 1 : length < 20 ? 2 : length < 40 ? 4 : 8
  const route = worldId === "all" ? worlds : worlds.filter(world => world.id === worldId)
  return Array.from({ length: Math.min(count, route.length) }, (_, index) => {
    const start = Math.floor(index * length / count)
    const chunk = questions.slice(start, Math.floor((index + 1) * length / count))
    const world = route[index]
    const threat = worlds.indexOf(world) / (worlds.length - 1)
    const trainingShare = length >= 10 ? .46 - .12 * threat : .55
    const training = chunk.length < 5 && count === 1 ? 0 : Math.min(chunk.length - 1, Math.round(chunk.length * trainingShare))
    const defense = 5 + Math.round(threat * 13)
    return { world, questions: chunk, training, defense, threat }
  })
}

const hasBossShield = (zone: Zone) => zone.threat >= 2 / 7

function bossDefense(zone: Zone, opening: boolean) {
  return zone.defense + (opening && hasBossShield(zone) ? 6 : 0)
}

function bossHealth(zone: Zone, creature: Creature, stage: number, energy: number, costs: ReturnType<typeof evolutionCosts>, difficulty: JourneyDifficulty) {
  // Fit the boss to the available combat turns and the form actually reached,
  // including any regular evolution an all-correct fight would trigger.
  let regularDamage = 0
  for (let turn = zone.training; turn < zone.questions.length; turn++) {
    regularDamage += strike(stage, bossDefense(zone, turn === zone.training), creature, 0)
    if (stage < 2) {
      energy += firstTryEnergy
      if (energy >= costs[stage]) {
        energy -= costs[stage]
        stage++
      }
    }
  }
  const healthRatio = (.9 + .08 * zone.threat) * journeyDifficulties[difficulty].bossHealth
  // Keep every boss beatable using the allocated questions, including quick battles.
  const bossMax = Math.max(1, Math.floor(regularDamage * Math.min(healthRatio, 1)))
  return { bossMax, bossHp: bossMax }
}

type Phase = "travel" | "question" | "effect" | "feedback" | "zone" | "recovery" | "result"
export type Effect = "walk" | "arrive" | "attack" | "hurt" | "reward" | "evolve" | "ascend" | "ultimate" | "win"
type RecordEntry = { first: boolean; corrected: boolean }
export type Journey = {
  phase: Phase; effect: Effect; sequence: number; zones: Zone[]; creature: Creature; difficulty: JourneyDifficulty;
  world: number; cursor: number; trailSteps: number; hp: number; bossHp: number; bossMax: number; stage: number; highest: number;
  energy: number; evolutionCosts: ReturnType<typeof evolutionCosts>; ultimate: number; combo: number; best: number; shield: boolean;
  entries: Record<string, RecordEntry>; badges: World[]; retry: boolean; recovered: boolean;
  review: "recovery" | "practice" | null; reviewIndex: number; reviewQuestions: Question[];
  correct: boolean | null; amount: number; pendingEvolution: boolean; ended: boolean; startedAt: number; endedAt?: number;
}
type Action =
  | { type: "submit"; draft: Draft }
  | { type: "complete" | "retry" | "ultimate" | "ascend" | "recover" | "practice" }
  | { type: "finish"; now: number }
  | { type: "next"; now: number; automatic?: { phase: "feedback" | "zone"; sequence: number } }

export function start(zones: Zone[], creature: Creature, startedAt: number, difficulty: JourneyDifficulty = "medium"): Journey {
  const costs = evolutionCosts(zones.reduce((total, zone) => total + zone.questions.length, 0))
  return {
    phase: "travel", effect: zones[0].training ? "walk" : "arrive", sequence: 0, zones, creature, difficulty, world: 0, cursor: 0, trailSteps: 0,
    hp: 100, ...bossHealth(zones[0], creature, 0, 0, costs, difficulty), stage: 0, highest: 0, energy: 0,
    evolutionCosts: costs, ultimate: 0, combo: 0, best: 0, shield: false,
    entries: {}, badges: [], retry: false, recovered: false, review: null, reviewIndex: 0, reviewQuestions: [],
    correct: null, amount: 0, pendingEvolution: false, ended: false, startedAt,
  }
}

export const currentZone = (s: Journey) => s.zones[s.world]
export const currentQuestion = (s: Journey) => s.review ? s.reviewQuestions[s.reviewIndex] : currentZone(s).questions[s.cursor]
export const isBattle = (s: Journey) => s.review !== "practice" && (s.review === "recovery" || s.cursor >= currentZone(s).training)
export const canPower = (s: Journey) => (s.phase === "question" || s.phase === "feedback") && isBattle(s) && s.bossHp > 0 && s.hp > 0
const energyTarget = (s: Journey) => s.evolutionCosts[Math.min(s.stage, 2)]
export const evolutionProgress = (s: Journey) => Math.min(100, Math.floor(s.energy * 100 / energyTarget(s)))
export const canAscend = (s: Journey) => canPower(s) && s.stage === 2 && s.energy >= energyTarget(s)
export function encounter(s: Journey): Encounter {
  if (!isBattle(s)) return encounters[(s.cursor + s.world * 2) % encounters.length]
  return "boss"
}

function animate(s: Journey, effect: Effect, phase: Phase = "effect"): Journey {
  return { ...s, effect, phase, sequence: s.sequence + 1 }
}

function evolve(s: Journey) {
  const stage = s.stage + 1
  return {
    ...s, stage, highest: Math.max(s.highest, stage), pendingEvolution: false,
    energy: s.energy - energyTarget(s),
    hp: Math.min(stats[stage].hp, s.hp + stats[stage].hp - stats[s.stage].hp),
  }
}

function nextZone(s: Journey): Journey {
  const zone = currentZone(s)
  if (s.bossHp > 0 || s.hp <= 0) return { ...s, phase: "recovery" }
  return animate({
    ...s, review: null, badges: [...s.badges, zone.world], stage: Math.min(2, s.stage),
    hp: Math.min(stats[Math.min(2, s.stage)].hp, s.hp + 35),
  }, "win")
}

function resolveAnswer(s: Journey, correct: boolean): Journey {
  const question = currentQuestion(s)
  const prior = s.entries[question.id]
  const entries = { ...s.entries, [question.id]: prior ? { ...prior, corrected: prior.corrected || correct && !prior.first } : { first: correct, corrected: false } }
  if (s.review === "practice") return animate({ ...s, entries, correct, amount: 0 }, correct ? "reward" : "hurt")
  const battle = isBattle(s) && s.bossHp > 0
  const combo = correct && !prior ? s.combo + 1 : 0
  const style = s.creature.style
  let energy = s.energy
  let hp = s.hp
  let bossHp = s.bossHp
  let shield = s.shield
  let amount = 0
  let ultimate = s.ultimate
  const event = encounter(s)
  const zone = currentZone(s)

  if (correct) {
    if (!prior || !prior.first && !prior.corrected) {
      const gain = prior ? retryEnergy : firstTryEnergy
      energy = s.stage >= 2 ? Math.min(energyTarget(s), energy + gain) : energy + gain
    }
    if (battle) {
      amount = strike(s.stage, bossDefense(zone, s.bossHp === s.bossMax), s.creature, combo)
      bossHp = Math.max(0, bossHp - amount)
      ultimate = Math.min(100, ultimate + (style === "charge" ? 34 : 25))
      shield = style === "guard"
    }
    if (style === "heal" || event === "heal" || event === "chest")
      hp = Math.min(stats[s.stage].hp, hp + (event === "heal" ? 24 : 12))
  } else if (battle) {
    const counter = stats[s.stage].hp * (.14 + .08 * zone.threat) - stats[s.stage].defense * .12
    amount = Math.max(1, Math.round(counter * journeyDifficulties[s.difficulty].counterDamage))
    if (shield) amount = Math.ceil(amount / 2)
    hp = Math.max(0, hp - amount)
    shield = false
  }

  return animate({
    ...s, entries, correct, combo, trailSteps: s.trailSteps + Number(correct && !isBattle(s)), best: Math.max(s.best, combo), hp, bossHp, energy, ultimate, amount, shield,
    pendingEvolution: correct && s.stage < 2 && energy >= energyTarget(s),
  }, correct ? battle ? "attack" : "reward" : "hurt")
}

function advance(s: Journey): Journey {
  const zone = currentZone(s)
  if (s.hp <= 0) return { ...s, phase: "recovery" }
  if (s.bossHp === 0 || s.cursor + 1 >= zone.questions.length) return nextZone(s)
  const cursor = s.cursor + 1
  const next = { ...s, cursor, correct: null, amount: 0, retry: false }
  if (cursor > zone.training) return { ...next, phase: "question", sequence: s.sequence + 1 }
  if (cursor === zone.training) {
    return animate({ ...next, ...bossHealth(zone, s.creature, s.stage, s.energy, s.evolutionCosts, s.difficulty) }, "arrive", "travel")
  }
  return animate(next, "walk", "travel")
}

export function reducer(s: Journey, action: Action): Journey {
  switch (action.type) {
    case "finish":
      return { ...s, phase: "result", ended: s.ended || s.phase !== "result" && s.review !== "practice", endedAt: s.endedAt ?? action.now }
    case "complete":
      if (s.phase === "travel") return { ...s, phase: "question" }
      if (s.phase !== "effect") return s
      if (s.effect === "win") return { ...s, phase: "zone" }
      if (s.pendingEvolution) return animate(evolve(s), "evolve")
      return { ...s, phase: s.correct === null ? "question" : "feedback" }
    case "submit": {
      if (s.phase !== "question") return s
      const result = grade(currentQuestion(s), action.draft)
      return result === undefined ? s : resolveAnswer(s, result)
    }
    case "retry":
      if (s.phase !== "feedback" || s.correct !== false || s.retry || s.review || s.hp <= 0) return s
      return { ...s, phase: "question", retry: true, correct: null, sequence: s.sequence + 1 }
    case "ultimate": {
      if (!canPower(s) || s.ultimate < 100) return s
      const zone = currentZone(s)
      const amount = Math.max(1, Math.min(
        Math.round(strike(s.stage, bossDefense(zone, s.bossHp === s.bossMax), s.creature, 0) * 1.35),
        Math.floor(s.bossMax * .26)
      ))
      return animate({ ...s, ultimate: 0, bossHp: Math.max(0, s.bossHp - amount), amount }, "ultimate")
    }
    case "ascend":
      if (!canAscend(s)) return s
      return animate(evolve(s), "ascend")
    case "next": {
      if (action.automatic && (s.phase !== action.automatic.phase || s.sequence !== action.automatic.sequence ||
          (s.phase === "feedback" && s.correct !== true))) return s
      if (s.phase === "zone") {
        if (s.world + 1 >= s.zones.length) return { ...s, phase: "result", endedAt: action.now }
        const world = s.world + 1
        return animate({ ...s, world, cursor: 0, trailSteps: 0, correct: null, retry: false,
          ...bossHealth(s.zones[world], s.creature, s.stage, s.energy, s.evolutionCosts, s.difficulty),
          recovered: false, shield: false, ultimate: 0 }, s.zones[world].training ? "walk" : "arrive", "travel")
      }
      if (s.phase !== "feedback") return s
      if (s.review) {
        if (s.reviewIndex + 1 < s.reviewQuestions.length && (s.review === "practice" || s.bossHp > 0 && s.hp > 0))
          return { ...s, phase: "question", correct: null, reviewIndex: s.reviewIndex + 1, sequence: s.sequence + 1 }
        return s.review === "practice" ? { ...s, review: null, phase: "result" } : advance({ ...s, review: null })
      }
      return advance(s)
    }
    case "recover": {
      if (s.phase !== "recovery" || s.recovered) return s
      const reviewQuestions = currentZone(s).questions.filter(q => s.entries[q.id] && !s.entries[q.id].first)
      if (!reviewQuestions.length) return s
      return { ...s, recovered: true, phase: "question", review: "recovery", reviewQuestions, reviewIndex: 0, correct: null,
        hp: Math.max(s.hp, Math.ceil(stats[s.stage].hp * .65)), sequence: s.sequence + 1 }
    }
    case "practice": {
      if (s.phase !== "result") return s
      const reviewQuestions = s.zones.flatMap(zone => zone.questions.filter(q => s.entries[q.id] && !s.entries[q.id].first))
      if (!reviewQuestions.length) return s
      return { ...s, phase: "question", review: "practice", reviewQuestions, reviewIndex: 0, correct: null, sequence: s.sequence + 1 }
    }
  }
}

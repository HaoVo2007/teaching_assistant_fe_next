import { difficultyCodes, type Question } from "@/lib/api/question"
import { playable } from "../knowledge-journey/engine"

export type Pair = readonly [Question, Question]

export function shuffle<T>(items: readonly T[], random: () => number = Math.random) {
  const shuffled = [...items]
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
  }
  return shuffled
}

export function seeded(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}

export const knownDifficulty = (q: Question) => difficultyCodes.includes(q.difficulty)

function closeness(a: Question, b: Question) {
  const difficulty = a.difficulty === b.difficulty ? 0 : 20 + Math.abs(difficultyCodes.indexOf(a.difficulty) - difficultyCodes.indexOf(b.difficulty))
  return difficulty + (a.type === b.type ? 0 : 4) + (a.subject === b.subject ? 0 : 3) + (a.grade === b.grade ? 0 : 2)
}

function pairGroup(group: Question[], pairs: Pair[], random: () => number) {
  while (group.length > 1) {
    const first = group.pop()!
    let best = 0
    for (let i = 1; i < group.length; i++) {
      if (closeness(first, group[i]) < closeness(first, group[best])) best = i
    }
    const other = group.splice(best, 1)[0]
    pairs.push(random() < .5 ? [first, other] : [other, first])
  }
  return group
}

export function balanceQuestions(questions: readonly Question[], seed: number) {
  const unique = [...new Map(questions.filter(question =>
    (question.type === "true_false" || question.type === "multiple_choice") && playable(question)).map(question => [question.id, question])).values()]
  const random = seeded(seed)
  const order = shuffle(unique, random)
  const matched: Pair[] = []
  const buckets = difficultyCodes.map(key => order.filter(question => question.difficulty === key))
  buckets.push(order.filter(question => !knownDifficulty(question)))
  const remaining = buckets.flatMap(bucket => pairGroup(bucket, matched, random))
  const crossDifficulty: Pair[] = []
  const spare = pairGroup(remaining, crossDifficulty, random)[0]
  return { pairs: [...shuffle(matched, random), ...crossDifficulty], spare }
}

export const equalDifficulty = ([a, b]: Pair) => knownDifficulty(a) && knownDifficulty(b) && a.difficulty === b.difficulty
export const fairReserve = (pairs: readonly Pair[]) => pairs.find(pair => equalDifficulty(pair) && pair[0].type === pair[1].type)

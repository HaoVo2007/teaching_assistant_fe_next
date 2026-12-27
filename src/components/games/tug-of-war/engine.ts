import type { Question } from "@/lib/api/question"
import { grade, type Draft } from "../knowledge-journey/engine"
import type { Pair } from "./balance"

export type Side = 0 | 1
export type Team = { name: string; color: string; students: string[] }
export type Teams = readonly [Team, Team]
export type Rules = { seconds: number; field: number; explain: boolean; combo: boolean; weighted: boolean }
export type Match = { teams: Teams; rounds: Pair[]; reserve?: Pair; rules: Rules; className?: string }
export type Reply = { question: Question; side: Side; correct: boolean; choice?: number; power: number }
type Pull = { id: number; reply: Reply; from: number; to: number }
type Score = { answered: number; correct: number; streak: number; best: number; power: number }
export type Result = { kind: "line" | "position" | "tie" | "stopped"; winner?: Side }
export type State = {
  phase: "intro" | "question" | "feedback" | "victory" | "result";
  match: Match; round: number; position: number; roundOrigin: number; scores: [Score, Score];
  replies: Reply[]; roundReplies: [Reply?, Reply?]; pull?: Pull; queuedPull?: Pull; result?: Result; paused: boolean
}
type Action = { type: "answer"; side: Side; choice: number; round: number } |
  { type: "timeout" | "next"; round: number } |
  { type: "sceneDone"; phase: "intro" | "victory" } |
  { type: "pullDone"; id: number } |
  { type: "stop" | "pause" }

const empty = (): Score => ({ answered: 0, correct: 0, streak: 0, best: 0, power: 0 })
export const startMatch = (match: Match): State => ({
  match, phase: "intro", round: 0, position: 0, roundOrigin: 0, scores: [empty(), empty()],
  replies: [], roundReplies: [], paused: false,
})
export const questionPair = (state: State) => state.match.rounds[state.round] ?? state.match.reserve
export const choiceDraft = (question: Question, choice: number): Draft =>
  question.type === "true_false" ? { bool: choice === 0 } : { index: choice }
export const choiceCount = (question: Question) => question.type === "true_false" ? 2 : question.content.options?.length ?? 0
export const sideAt = (position: number): Side | undefined => position === 0 ? undefined : position < 0 ? 0 : 1
export const atLine = (position: number) => Math.abs(position) >= 100
export const difficultyWeight = { easy: 1, medium: 1.25, hard: 1.5 }

function settleRound(s: State): State {
  if (!s.pull && s.roundReplies[0] && s.roundReplies[1]) return { ...s, phase: "feedback", paused: false }
  return s
}

function answer(s: State, side: Side, choice?: number): State {
  if (s.roundReplies[side]) return s
  const question = questionPair(s)?.[side]
  if (!question || choice !== undefined && (!Number.isInteger(choice) || choice < 0 || choice >= choiceCount(question))) return s
  const correct = choice !== undefined && grade(question, choiceDraft(question, choice)) === true
  const score = s.scores[side]
  const streak = correct ? score.streak + 1 : 0
  const combo = s.match.rules.combo ? streak === 5 ? 1.5 : streak === 3 ? 1.25 : 1 : 1
  const n = s.match.rounds.length
  const base = Math.ceil(100 / Math.min(n, n <= 5 ? 4 : n <= 10 ? 5 : n <= 15 ? 7 : 9))
  const weight = s.match.rules.weighted ? (difficultyWeight[question.difficulty] ?? 1) : 1
  const power = correct ? Math.min(100, Math.round(base * combo * weight * s.match.rules.field)) : 0
  const reply = { side, question, correct, choice, power }
  const roundReplies: State["roundReplies"] = [...s.roundReplies]
  roundReplies[side] = reply
  const position = Math.max(-100, Math.min(100, s.roundOrigin + (roundReplies[1]?.power ?? 0) - (roundReplies[0]?.power ?? 0)))
  const scores: State["scores"] = [...s.scores]
  scores[side] = { answered: score.answered + 1, correct: score.correct + Number(correct),
    streak, best: Math.max(score.best, streak), power: score.power + power }
  const updated = { ...s, position, scores, roundReplies, replies: [...s.replies, reply] }
  if (!correct) return settleRound(updated)
  const pull = { id: updated.replies.length, reply, from: s.position, to: position }
  return s.pull ? { ...updated, queuedPull: pull } : { ...updated, pull }
}

export function matchReducer(s: State, action: Action): State {
  switch (action.type) {
    case "stop":
      if (s.phase === "result") return s
      return { ...s, phase: "result", result: s.result ?? { kind: "stopped" }, paused: false, pull: undefined, queuedPull: undefined }
    case "pause":
      return s.phase === "question" && (!s.roundReplies[0] || !s.roundReplies[1]) ? { ...s, paused: !s.paused } : s
    case "sceneDone":
      if (s.phase !== action.phase) return s
      return { ...s, phase: action.phase === "intro" ? "question" : "result" }
    case "pullDone":
      if (s.pull?.id !== action.id) return s
      return settleRound({ ...s, pull: s.queuedPull, queuedPull: undefined })
    case "answer":
      if (s.phase !== "question" || s.round !== action.round || s.paused) return s
      return answer(s, action.side, action.choice)
    case "timeout":
      if (s.phase !== "question" || s.round !== action.round || s.paused) return s
      return answer(answer(s, 0), 1)
    case "next": {
      if (s.phase !== "feedback" || s.round !== action.round) return s
      const last = s.round + 1 >= s.match.rounds.length
      const extra = s.round === s.match.rounds.length
      const winner = sideAt(s.position)
      if (atLine(s.position) || last && (winner !== undefined || !s.match.reserve || extra)) {
        const kind = atLine(s.position) ? "line" : winner === undefined ? "tie" : "position"
        return { ...s, phase: "victory", result: { kind, winner } }
      }
      return { ...s, phase: "question", round: s.round + 1, roundOrigin: s.position, roundReplies: [] }
    }
  }
}

import type { Question } from "@/lib/api/question"
import { grade, playable } from "../knowledge-journey/engine"
import { centerHoldMs, classify, holdProgress, updateHold, type Calibration, type Direction, type Hold, type Pose, type Sample } from "./motion"

export type Round = { question: Question; options: readonly [number, number] }

function distractors(question: Question) {
  const options = question.content.options ?? []
  const correct = question.answer.correct_index
  const answer = correct === undefined ? "" : options[correct]?.trim().toLowerCase()
  return answer ? options.flatMap((option, index) => {
    const text = option.trim().toLowerCase()
    return index !== correct && text && text !== answer ? [index] : []
  }) : []
}

export function headMotionQuestions(questions: Question[]) {
  return [...new Map(questions.filter(question =>
    question.type === "multiple_choice" && playable(question) && distractors(question).length > 0,
  ).map(question => [question.id, question])).values()]
}

export function prepareRounds(questions: Question[]): Round[] {
  return questions.map(question => {
    const wrong = distractors(question)
    const distractor = wrong[Math.floor(Math.random() * wrong.length)]
    const correct = question.answer.correct_index!
    return { question, options: Math.random() < .5 ? [correct, distractor] : [distractor, correct] }
  })
}

type Reply = { direction: Direction; correct: boolean; points: number }
export type Quiz = {
  phase: "center" | "answer" | "feedback" | "done"
  rounds: Round[]
  index: number
  detected: Pose
  hold?: Hold
  progress: number
  replies: Reply[]
  score: number
  combo: number
  best: number
  feedbackUntil: number
}

export function startQuiz(rounds: Round[]): Quiz {
  return { rounds, phase: "center", index: 0, detected: "missing", progress: 0, replies: [], score: 0, combo: 0, best: 0, feedbackUntil: 0 }
}

export function trackQuiz(state: Quiz, { yaw, time }: Sample, orientation: Pick<Calibration, "neutral" | "thresholds">): Quiz {
  if (state.phase === "done") return state
  if (state.phase === "feedback") {
    if (time < state.feedbackUntil) return state
    const next = state.index + 1
    return next >= state.rounds.length
      ? { ...state, phase: "done" }
      : { ...state, phase: "center", index: next, hold: undefined, progress: 0, detected: "missing" }
  }
  const pose = classify(yaw, orientation)
  if (state.phase === "answer" && pose === "missing") {
    return { ...state, phase: "center", detected: pose, hold: undefined, progress: 0 }
  }
  if (state.phase === "center") {
    if (pose !== "center") return !state.hold && state.detected === pose ? state : { ...state, hold: undefined, detected: pose, progress: 0 }
    const hold = updateHold(state.hold, pose, time)
    const progress = holdProgress(hold, centerHoldMs)
    return progress < 1
      ? { ...state, detected: pose, hold, progress }
      : { ...state, phase: "answer", detected: pose, hold: undefined, progress: 0 }
  }
  if (pose !== "left" && pose !== "right") return state.detected === pose ? state : { ...state, detected: pose }
  const round = state.rounds[state.index]
  const correct = grade(round.question, { index: round.options[pose === "left" ? 0 : 1] }) === true
  const combo = correct ? state.combo + 1 : 0
  const points = correct ? 100 + Math.min(5, combo - 1) * 20 : 0
  return {
    ...state, phase: "feedback", detected: pose, hold: undefined, progress: 0,
    replies: [...state.replies, { direction: pose, correct, points }],
    score: state.score + points, combo, best: Math.max(state.best, combo),
    feedbackUntil: time + (correct ? 1250 : round.question.explanation?.text ? 4250 : 2400),
  }
}

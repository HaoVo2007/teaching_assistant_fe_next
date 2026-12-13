"use client"

import { useMutation, useQuery } from "@tanstack/react-query"
import { BarChart3, BookOpen, Check, ChevronLeft, ChevronRight, Clock, Home, Lightbulb, List, Trophy } from "lucide-react"
import { useEffect, useMemo, useState, type ReactNode } from "react"
import { toast } from "sonner"
import { answerText } from "@/components/dashboard/homework-questions"
import { LanguageSwitch } from "@/components/language-switch"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ApiRequestError } from "@/lib/api/errors"
import { publicHomework, submitPublicHomework, type PublicAnswer, type PublicSubmission } from "@/lib/api/homework"
import type { Question } from "@/lib/api/question"
import { translateError } from "@/lib/i18n/dictionaries"
import { homeworkCopy } from "@/lib/i18n/homework-copy"
import { useLanguage } from "@/lib/i18n/language"
import { gradeLabel, questionBankCopy } from "@/lib/i18n/question-bank-copy"
import { isFullOrder } from "@/lib/ordering"

type Pair = { left_id: string; right_id: string }
type Draft = { index?: number; bool?: boolean; pairs: Pair[]; order?: string[] }

export function TakeHomework({ homeworkId }: { homeworkId: string }) {
  const { locale } = useLanguage()
  const copy = homeworkCopy[locale]
  const bank = questionBankCopy[locale]
  const homework = useQuery({
    queryKey: ["public-homework", homeworkId],
    queryFn: () => publicHomework(homeworkId),
  })
  const [name, setName] = useState("")
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState<Record<string, Draft>>({})
  const [activeLeft, setActiveLeft] = useState<string | null>(null)
  const [result, setResult] = useState<Record<string, PublicSubmission["student_answers"][number]> | null>(null)
  const [score, setScore] = useState<{ total: number; max: number } | null>(null)
  const [elapsed, setElapsed] = useState(0)

  const questions = homework.data?.questions ?? []
  const current = questions[step]
  const feedback = current ? result?.[current.id] : undefined
  const gradedQuestion = feedback?.question ?? current
  const selectedOrder = feedback?.selected_order ?? (current ? answers[current.id]?.order : undefined) ?? []
  const doneCount = questions.filter((item) => isComplete(item, answers[item.id])).length
  const submitted = Boolean(result)

  useEffect(() => {
    if (submitted || !homework.data) return
    const timer = window.setInterval(() => setElapsed((value) => value + 1), 1000)
    return () => window.clearInterval(timer)
  }, [submitted, homework.data])

  const submit = useMutation({
    mutationFn: () => {
      if (!name.trim()) throw new ApiRequestError("Name", "REQUIRED_STUDENT_NAME")
      if (questions.some((item) => !isComplete(item, answers[item.id]))) throw new ApiRequestError("Answers", "REQUIRED_STUDENT_ANSWERS")
      return submitPublicHomework(homeworkId, name, questions.map((item) => toAnswer(item, answers[item.id])))
    },
    onSuccess: (submission) => {
      const marks: NonNullable<typeof result> = {}
      for (const answer of submission.student_answers ?? []) {
        if (answer.question?.id) marks[answer.question.id] = answer
      }
      setResult(marks)
      setScore({ total: submission.total_score, max: submission.max_score })
      setStep(0)
    },
    onError: (error) => {
      const code = error instanceof ApiRequestError ? error.code : undefined
      toast.error(code === "REQUIRED_STUDENT_ANSWERS" ? copy.answerAll : translateError(locale, code))
    },
  })

  const letters = useMemo(() => ["A", "B", "C", "D", "E", "F", "G", "H"], [])

  if (homework.isPending) {
    return <main className="grid min-h-svh place-items-center bg-[#f4fbff] px-4 text-lg font-bold text-[#8b938c]">{copy.loading}</main>
  }
  if (homework.isError || !homework.data) {
    const code = homework.error instanceof ApiRequestError ? homework.error.code : undefined
    return <main className="grid min-h-svh place-items-center bg-[#f4fbff] px-4 text-center text-lg font-bold text-[#d64545]">{translateError(locale, code)}</main>
  }

  const subject = questions[0]?.subject
  const grade = questions[0]?.grade
  const progress = questions.length === 0 ? 0 : Math.round(((step + 1) / questions.length) * 100)

  return (
    <main className="min-h-svh bg-[#f4fbff] px-4 py-4 pb-24 sm:px-6 sm:py-5 lg:pb-5">
      <div className="mx-auto flex max-w-6xl flex-col gap-4">
        <div className="flex justify-end">
          <LanguageSwitch variant="pill" />
        </div>

        <section className="relative">
          <div className="relative h-48 overflow-hidden rounded-[28px] bg-[#8fd3ff] sm:h-64">
            <img src="/homework_submission_image/background.png" alt="" className="absolute inset-0 h-full w-full object-cover" />
            <img src="/home_work.png" alt="" className="pointer-events-none absolute bottom-0 left-1 h-40 w-auto object-contain sm:left-4 sm:h-60" />
          </div>
          <div className="relative z-20 -mt-8 rounded-[24px] bg-white p-4 shadow-[0_10px_30px_rgba(40,80,40,0.08)] sm:absolute sm:top-4 sm:right-5 sm:bottom-4 sm:left-auto sm:mt-0 sm:w-[min(34rem,54%)] sm:overflow-auto sm:p-5">
            <div className="flex items-start gap-3">
              <div className="min-w-0">
                <h1 className="text-xl font-extrabold text-[#1c1c1c] sm:text-2xl">{homework.data.title}</h1>
                <p className="mt-1 text-sm font-semibold text-[#6b7280]">{homework.data.description || copy.takeLead}</p>
              </div>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <Chip icon={<List className="size-3.5" />}>{copy.questionCountChip.replace("{count}", String(questions.length))}</Chip>
              <Chip icon={<Clock className="size-3.5" />}>{copy.timeLabel}: {clock(elapsed)}</Chip>
            </div>
            <label className="mt-3 flex flex-col gap-1.5">
              <span className="text-xs font-bold text-[#8b938c]">{copy.studentName}</span>
              <Input id="student-name" value={name} placeholder={copy.studentNamePlaceholder} onChange={(event) => setName(event.target.value)} disabled={submitted} />
            </label>
          </div>
        </section>

        <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_34rem]">
          <section className="rounded-[28px] bg-white p-4 shadow-[0_10px_30px_rgba(40,80,40,0.05)] sm:p-6">
            {current ? (
              <>
                <div className="flex items-center justify-between gap-3">
                  <span className="rounded-full bg-[#e9f8e4] px-3 py-1 text-sm font-extrabold text-[#2f9d32]">
                    {copy.questionOf.replace("{current}", String(step + 1)).replace("{total}", String(questions.length))}
                  </span>
                  <span className="inline-flex items-center gap-1 text-sm font-extrabold text-[#6b7280]">
                    <Clock className="size-4" />
                    {clock(elapsed)}
                  </span>
                </div>
                <h2 className="mt-4 text-xl font-extrabold text-[#1c1c1c] sm:text-2xl">{current.content.question}</h2>
                {submitted ? (
                  <p className={feedback?.is_correct ? "mt-2 text-sm font-bold text-[#2f9d32]" : "mt-2 text-sm font-bold text-[#d64545]"}>
                    {feedback?.is_correct ? copy.correct : copy.incorrect}
                  </p>
                ) : null}
                {current.type === "multiple_choice" ? (
                  <div className="mt-3 flex flex-col gap-2">
                    {(current.content.options ?? []).map((option, index) => {
                      const selected = answers[current.id]?.index === index
                      const revealed = submitted ? optionMark(current, index, selected) : selected ? "selected" : "idle"
                      return (
                        <button
                          key={`${current.id}-${index}`}
                          type="button"
                          disabled={submitted}
                          onClick={() => setAnswers((state) => ({ ...state, [current.id]: { pairs: [], index } }))}
                          className={choiceClass(revealed)}
                        >
                          <span className={revealed === "wrong" ? "grid size-6 shrink-0 place-items-center rounded-full bg-[#d64545] text-[11px] font-extrabold text-white" : revealed === "idle" ? "grid size-6 shrink-0 place-items-center rounded-full border-2 border-[#d7dde3] text-[11px] font-extrabold text-[#6b7280]" : "grid size-6 shrink-0 place-items-center rounded-full bg-[#2FCB4E] text-[11px] font-extrabold text-white"}>
                            {letters[index] ?? index + 1}
                          </span>
                          <span className="min-w-0 flex-1">{option}</span>
                          {revealed !== "idle" ? <Check className="size-4 shrink-0" /> : null}
                        </button>
                      )
                    })}
                  </div>
                ) : null}
                {current.type === "true_false" ? (
                  <div className="mt-3 grid gap-2" style={{ gridTemplateColumns: "1fr 1fr" }}>
                    {[true, false].map((value) => {
                      const selected = answers[current.id]?.bool === value
                      const revealed = submitted ? boolMark(current, value, selected) : selected ? "selected" : "idle"
                      return (
                        <button key={String(value)} type="button" disabled={submitted} onClick={() => setAnswers((state) => ({ ...state, [current.id]: { pairs: [], bool: value } }))} className={choiceClass(revealed)}>
                          <span className="flex-1">{value ? bank.trueLabel : bank.falseLabel}</span>
                          {revealed !== "idle" ? <Check className="size-5" /> : null}
                        </button>
                      )
                    })}
                  </div>
                ) : null}
                {current.type === "matching" ? (
                  <MatchingPlay
                    question={current}
                    pairs={answers[current.id]?.pairs ?? []}
                    activeLeft={activeLeft}
                    hint={copy.pairHint}
                    empty={copy.notPaired}
                    locked={submitted}
                    onPickLeft={setActiveLeft}
                    onPair={(leftId, rightId) => {
                      setAnswers((state) => {
                        const pairs = (state[current.id]?.pairs ?? []).filter((pair) => pair.left_id !== leftId && pair.right_id !== rightId)
                        return { ...state, [current.id]: { pairs: [...pairs, { left_id: leftId, right_id: rightId }] } }
                      })
                      setActiveLeft(null)
                    }}
                  />
                ) : null}
                {current.type === "ordering" ? (
                  <fieldset disabled={submitted || submit.isPending} className="mt-4 grid gap-2">
                    {!submitted ? <legend className="mb-2 text-sm font-semibold text-muted-foreground">{bank.orderingPick}</legend> : null}
                    {(current.content.items ?? []).map((item) => {
                      const position = selectedOrder.indexOf(item.id)
                      return (
                        <button
                          key={item.id}
                          type="button"
                          aria-pressed={position >= 0}
                          className={choiceClass(position >= 0 ? "selected" : "idle")}
                          onClick={() => setAnswers((state) => {
                            const previous = state[current.id]?.order ?? []
                            const next = previous.includes(item.id)
                              ? previous.filter((id) => id !== item.id)
                              : [...previous, item.id]
                            return { ...state, [current.id]: { pairs: [], order: next } }
                          })}
                        >
                          <span className="grid size-7 shrink-0 place-items-center rounded-md border border-current text-xs font-bold">
                            {position >= 0 ? position + 1 : null}
                          </span>
                          <span className="min-w-0 flex-1">{item.text}</span>
                        </button>
                      )
                    })}
                  </fieldset>
                ) : null}
                {submitted ? (
                  <div className="mt-4 rounded-2xl bg-[#eefbf3] px-4 py-3">
                    <p className="flex items-center gap-2 text-sm font-extrabold text-[#2f9d32]">
                      <Lightbulb className="size-4" />
                      {copy.solution}
                    </p>
                    {current.type === "ordering" ? (
                      <>
                        <p className="mt-1 text-sm font-semibold text-[#3f6b45]">{bank.orderingCorrect}: {answerText(gradedQuestion, bank)}</p>
                        {gradedQuestion.explanation?.text ? <p className="mt-1 text-sm font-semibold text-[#3f6b45]">{gradedQuestion.explanation.text}</p> : null}
                      </>
                    ) : <p className="mt-1 text-sm font-semibold text-[#3f6b45]">{current.explanation?.text || `${copy.correctAnswer}: ${answerText(current, bank)}`}</p>}
                  </div>
                ) : null}
              </>
            ) : null}
          </section>

          <aside className="flex flex-col gap-4">
            <section className="rounded-[28px] bg-white p-4 shadow-[0_10px_30px_rgba(40,80,40,0.05)]">
              <h2 className="flex items-center gap-2 text-sm font-extrabold text-[#1c1c1c]">
                <BarChart3 className="size-4 text-[#2f9d32]" />
                {copy.progressTitle}
              </h2>
              <div className="mt-4 flex justify-center">
                <div className="grid size-32 place-items-center rounded-full" style={{ background: `conic-gradient(#2FCB4E ${progress}%, #e7f6ea 0)` }}>
                  <div className="grid size-24 place-items-center rounded-full bg-white text-center">
                    <span>
                      <span className="block text-2xl font-extrabold text-[#1c1c1c]">{Math.min(step + 1, questions.length)} / {questions.length}</span>
                      <span className="block text-xs font-bold text-[#8b938c]">{copy.answeredLabel}</span>
                    </span>
                  </div>
                </div>
              </div>
              <p className="mt-2 text-center text-xs font-bold text-[#8b938c]">{copy.answered.replace("{done}", String(doneCount)).replace("{total}", String(questions.length))}</p>
              <div className="mt-4 grid gap-1" style={{ gridTemplateColumns: "repeat(10, minmax(0, 1fr))" }}>
                {questions.map((item, index) => {
                  const done = isComplete(item, answers[item.id])
                  const active = index === step
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => { setActiveLeft(null); setStep(index) }}
                      className={active ? "grid h-12 min-w-0 place-items-center rounded-lg bg-[#2FCB4E] text-sm font-extrabold text-white lg:h-10" : done ? "grid h-10 min-w-0 place-items-center rounded-lg bg-[#e9f8e4] text-sm font-extrabold text-[#2f9d32] lg:h-10" : "grid h-10 min-w-0 place-items-center rounded-lg border border-[#e8eef2] bg-white text-sm font-extrabold text-[#4b5563] lg:h-10"}
                    >
                      {index + 1}
                    </button>
                  )
                })}
              </div>
              <Button type="button" className="mt-4 w-full" disabled={submitted || submit.isPending || questions.length === 0} onClick={() => submit.mutate()} style={{ borderRadius: 999, height: 48 }}>
                <Check />
                {submitted ? copy.doneTitle : submit.isPending ? copy.submitting : copy.submit}
              </Button>
            </section>
          </aside>
        </div>
      </div>
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[#eef3ee] bg-white px-4 py-3 lg:hidden">
        <div className="mx-auto flex max-w-6xl gap-3">
          <Button type="button" variant="outline" className="flex-1" disabled={step === 0} onClick={() => { setActiveLeft(null); setStep((value) => Math.max(0, value - 1)) }} style={{ borderRadius: 999, height: 48 }}>
            <ChevronLeft />
            {copy.previous}
          </Button>
          <Button type="button" className="flex-1" disabled={step >= questions.length - 1} onClick={() => { setActiveLeft(null); setStep((value) => Math.min(questions.length - 1, value + 1)) }} style={{ borderRadius: 999, height: 48 }}>
            {copy.nextQuestion}
            <ChevronRight />
          </Button>
        </div>
      </div>
    </main>
  )
}

function Chip({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f4f7fb] px-3 py-1 text-xs font-bold text-[#4b5563]">
      {icon}
      {children}
    </span>
  )
}

function MatchingPlay({
  question,
  pairs,
  activeLeft,
  hint,
  empty,
  locked,
  onPickLeft,
  onPair,
}: {
  question: Question
  pairs: Pair[]
  activeLeft: string | null
  hint: string
  empty: string
  locked: boolean
  onPickLeft: (id: string) => void
  onPair: (leftId: string, rightId: string) => void
}) {
  const rightText = new Map((question.content.right_items ?? []).map((item) => [item.id, item.text]))
  const pairOf = new Map(pairs.map((pair) => [pair.left_id, pair.right_id]))
  return (
    <div className="mt-4">
      <p className="text-sm font-semibold text-[#6b7280]">{hint}</p>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          {(question.content.left_items ?? []).map((item) => (
            <button key={item.id} type="button" disabled={locked} onClick={() => onPickLeft(item.id)} className={activeLeft === item.id ? "min-h-11 rounded-xl border-2 border-[#4C8DFF] bg-[#e7f6ff] px-3 text-left text-sm font-bold text-[#1d7ab5]" : "min-h-11 rounded-xl border-2 border-[#ececec] bg-white px-3 text-left text-sm font-bold text-[#1c1c1c]"}>
              {item.text}
              <span className="mt-1 block text-sm font-semibold text-[#2f9d32]">{rightText.get(pairOf.get(item.id) ?? "") ?? empty}</span>
            </button>
          ))}
        </div>
        <div className="flex flex-col gap-2">
          {(question.content.right_items ?? []).map((item) => (
            <button key={item.id} type="button" disabled={locked || !activeLeft} onClick={() => { if (activeLeft) onPair(activeLeft, item.id) }} className="min-h-11 rounded-xl border-2 border-[#ececec] bg-white px-3 text-left text-sm font-bold text-[#1c1c1c] disabled:opacity-60">
              {item.text}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

function choiceClass(state: "idle" | "selected" | "correct" | "wrong") {
  if (state === "wrong") return "flex min-h-11 items-center gap-2 rounded-xl border-2 border-[#f0a0a0] bg-[#fff5f5] px-3 text-left text-sm font-bold text-[#d64545]"
  if (state === "correct" || state === "selected") return "flex min-h-11 items-center gap-2 rounded-xl border-2 border-[#7dce63] bg-[#f3fbf4] px-3 text-left text-sm font-bold text-[#2f9d32]"
  return "flex min-h-11 items-center gap-2 rounded-xl border-2 border-[#e6ebf0] bg-white px-3 text-left text-sm font-bold text-[#1c1c1c]"
}

function optionMark(question: Question, index: number, selected: boolean) {
  if (question.answer.correct_index === index) return "correct" as const
  if (selected) return "wrong" as const
  return "idle" as const
}

function boolMark(question: Question, value: boolean, selected: boolean) {
  if (question.answer.correct_bool === value) return "correct" as const
  if (selected) return "wrong" as const
  return "idle" as const
}

function isComplete(question: Question, draft: Draft | undefined) {
  if (!draft) return false
  if (question.type === "multiple_choice") return draft.index !== undefined
  if (question.type === "true_false") return draft.bool !== undefined
  if (question.type === "ordering") return isFullOrder(question.content.items ?? [], draft.order ?? [])
  const left = question.content.left_items ?? []
  const used = new Set(draft.pairs.map((pair) => pair.left_id))
  return left.length > 0 && left.every((item) => used.has(item.id))
}

function toAnswer(question: Question, draft: Draft | undefined): PublicAnswer {
  if (question.type === "multiple_choice") return { question_id: question.id, selected_index: draft?.index ?? 0 }
  if (question.type === "true_false") return { question_id: question.id, selected_bool: draft?.bool ?? false }
  if (question.type === "ordering") return { question_id: question.id, selected_order: draft?.order ?? [] }
  return { question_id: question.id, selected_pairs: draft?.pairs ?? [] }
}

function formatScore(value: number) {
  return Number.isInteger(value) ? String(value) : value.toFixed(1)
}

function clock(total: number) {
  const minutes = Math.floor(total / 60)
  const seconds = total % 60
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`
}

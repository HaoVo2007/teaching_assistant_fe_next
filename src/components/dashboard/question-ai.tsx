"use client"

import { useMutation } from "@tanstack/react-query"
import { Check, Plus, Sparkles, X } from "lucide-react"
import Link from "next/link"
import { useRef, useState } from "react"
import { toast } from "sonner"
import { OrderingFields, OrderingAnswer } from "@/components/dashboard/ordering-fields"
import { MatchingFields, defaultLeft, defaultRight, matchingError, matchAnswerText } from "@/components/dashboard/matching-fields"
import { Badge } from "@/components/ui/badge"
import { QuestionCheckbox, QuestionFilterSelect, QuestionFilterSummary, questionFilterLabelClass } from "@/components/dashboard/question-filters"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet"
import { Textarea } from "@/components/ui/textarea"
import { getToken } from "@/lib/api/auth"
import { ApiRequestError } from "@/lib/api/errors"
import {
  createGeneratedQuestions,
  difficultyCodes,
  generateQuestions,
  gradeCodes,
  questionTypes,
  subjectCodes,
  type DifficultyCode,
  type GenerateQuestionsQuery,
  type GradeCode,
  type Question,
  type QuestionInput,
  type QuestionType,
  type MatchItem,
  type MatchPair,
  type OrderingItem,
  type SubjectCode,
} from "@/lib/api/question"
import { translateError } from "@/lib/i18n/dictionaries"
import {
  difficultyLabel,
  gradeLabel,
  questionBankCopy,
  questionTypeLabel,
} from "@/lib/i18n/question-bank-copy"
import { useLanguage } from "@/lib/i18n/language"
import { defaultOrderingDraft, orderingError, orderingQuestionParts } from "@/lib/ordering"

const optionLetters = ["A", "B", "C", "D", "E", "F", "G", "H"]
const generateWaitMs = 60_000

type PreviewItem = { key: string; question: Question }

type Draft = {
  type: QuestionType
  subject: SubjectCode
  grade: GradeCode
  difficulty: DifficultyCode
  question: string
  options: string[]
  correctIndex: number
  correctBool: boolean
  leftItems: MatchItem[]
  rightItems: MatchItem[]
  pairs: MatchPair[]
  orderingItems: OrderingItem[]
  correctOrder: string[]
  explanation: string
}

function isAbort(error: unknown) {
  return error instanceof Error && error.name === "AbortError"
}

function draftFromQuestion(question: Question): Draft {
  const difficulty = difficultyCodes.find((item) => item === question.difficulty) ?? "easy"
  return {
    type: question.type,
    subject: question.subject,
    grade: question.grade,
    difficulty,
    question: question.content.question,
    options: question.content.options ? [...question.content.options] : ["", "", "", ""],
    correctIndex: question.answer.correct_index ?? 0,
    correctBool: question.answer.correct_bool ?? false,
    leftItems: question.content.left_items?.length ? question.content.left_items.map((item) => ({ ...item })) : defaultLeft(),
    rightItems: question.content.right_items?.length ? question.content.right_items.map((item) => ({ ...item })) : defaultRight(),
    pairs: question.answer.pairs ? question.answer.pairs.map((pair) => ({ ...pair })) : [],
    ...(question.content.items
      ? { orderingItems: question.content.items.map((item) => ({ ...item })), correctOrder: question.answer.correct_order ?? [] }
      : defaultOrderingDraft()),
    explanation: question.explanation?.text ?? "",
  }
}

function draftError(draft: Draft) {
  if (!draft.question.trim()) return "REQUIRED_QUESTION"
  if (draft.type === "multiple_choice") {
    const options = draft.options.map((item) => item.trim())
    if (options.length < 2 || options.some((item) => item === "")) return "INVALID_QUESTION_CONTENT"
    if (draft.correctIndex < 0 || draft.correctIndex >= options.length) return "INVALID_CORRECT_INDEX"
  }
  if (draft.type === "matching") return matchingError(draft.leftItems, draft.rightItems, draft.pairs)
  if (draft.type === "ordering") return orderingError(draft.orderingItems, draft.correctOrder)
  if (draft.type === "true_false" && typeof draft.correctBool !== "boolean") return "REQUIRED_CORRECT_ANSWER"
  return undefined
}

export function questionError(question: Question) {
  if (!(subjectCodes as readonly string[]).includes(question.subject)) return "INVALID_SUBJECT"
  if (!(gradeCodes as readonly string[]).includes(question.grade)) return "INVALID_GRADE"
  if (!(difficultyCodes as readonly string[]).includes(question.difficulty)) return "INVALID_DIFFICULTY"
  if (question.type === "true_false" && typeof question.answer.correct_bool !== "boolean") return "REQUIRED_CORRECT_ANSWER"
  return draftError(draftFromQuestion(question))
}

export function toInput(question: Question): QuestionInput {
  const text = question.explanation?.text.trim() ?? ""
  const explanation = text ? { text } : null
  if (question.type === "ordering") {
    return {
      type: "ordering",
      subject: question.subject,
      grade: question.grade,
      difficulty: question.difficulty,
      ...orderingQuestionParts(question.content.question, question.content.items ?? [], question.answer.correct_order ?? []),
      explanation,
    }
  }
  if (question.type === "true_false") {
    return {
      type: "true_false",
      subject: question.subject,
      grade: question.grade,
      difficulty: question.difficulty,
      content: { question: question.content.question.trim() },
      answer: { correct_bool: question.answer.correct_bool ?? false },
      explanation,
    }
  }
  if (question.type === "matching") {
    return {
      type: "matching",
      subject: question.subject,
      grade: question.grade,
      difficulty: question.difficulty,
      content: {
        question: question.content.question.trim(),
        left_items: (question.content.left_items ?? []).map((item) => ({ id: item.id, text: item.text.trim() })),
        right_items: (question.content.right_items ?? []).map((item) => ({ id: item.id, text: item.text.trim() })),
      },
      answer: { pairs: question.answer.pairs ?? [] },
      explanation,
    }
  }
  return {
    type: "multiple_choice",
    subject: question.subject,
    grade: question.grade,
    difficulty: question.difficulty,
    content: {
      question: question.content.question.trim(),
      options: (question.content.options ?? []).map((item) => item.trim()),
    },
    answer: { correct_index: question.answer.correct_index ?? 0 },
    explanation,
  }
}

export function blankQuestion(subject: SubjectCode, grade: GradeCode): Question {
  return {
    id: "",
    type: "multiple_choice",
    subject,
    grade,
    difficulty: "easy",
    content: { question: "", options: ["", "", "", ""] },
    answer: { correct_index: 0 },
    explanation: undefined,
    correct_rate: 0,
    total_answer: 0,
    created_by: "",
    created_at: "",
    updated_at: "",
  }
}

function applyDraft(source: Question, draft: Draft): Question {
  const text = draft.explanation.trim()
  const shared = {
    id: "",
    subject: draft.subject,
    grade: draft.grade,
    difficulty: draft.difficulty,
    created_by: source.created_by,
    created_at: source.created_at,
    updated_at: source.updated_at,
    correct_rate: source.correct_rate,
    total_answer: source.total_answer,
    explanation: text ? { text } : undefined,
  }
  if (draft.type === "ordering") {
    return {
      ...shared,
      type: "ordering",
      ...orderingQuestionParts(draft.question, draft.orderingItems, draft.correctOrder),
    }
  }
  if (draft.type === "true_false") {
    return {
      ...shared,
      type: "true_false",
      content: { question: draft.question.trim() },
      answer: { correct_bool: draft.correctBool },
    }
  }
  if (draft.type === "matching") {
    return {
      ...shared,
      type: "matching",
      content: {
        question: draft.question.trim(),
        left_items: draft.leftItems.map((item) => ({ id: item.id, text: item.text.trim() })),
        right_items: draft.rightItems.map((item) => ({ id: item.id, text: item.text.trim() })),
      },
      answer: { pairs: draft.pairs },
    }
  }
  return {
    ...shared,
    type: "multiple_choice",
    content: {
      question: draft.question.trim(),
      options: draft.options.map((item) => item.trim()),
    },
    answer: { correct_index: draft.correctIndex },
  }
}

export function QuestionAi({
  open,
  onClose,
  onSaved,
}: {
  open: boolean
  onClose: () => void
  onSaved: () => void
}) {
  const { locale, t } = useLanguage()
  const copy = questionBankCopy[locale]
  const abortRef = useRef<AbortController | null>(null)
  const abortReason = useRef<"timeout" | "cancel" | null>(null)
  const [step, setStep] = useState<"setup" | "preview" | "edit">("setup")
  const [items, setItems] = useState<PreviewItem[]>([])
  const [editingKey, setEditingKey] = useState<string | null>(null)
  const [pendingRemoveKey, setPendingRemoveKey] = useState<string | null>(null)
  const [type, setType] = useState<QuestionType>("multiple_choice")
  const [subject, setSubject] = useState<SubjectCode>("mathematics")
  const [grade, setGrade] = useState<GradeCode>("3")
  const [difficulties, setDifficulties] = useState<DifficultyCode[]>(["easy"])
  const [quantity, setQuantity] = useState("5")
  const [description, setDescription] = useState("")
  const [notice, setNotice] = useState<string | undefined>()

  const generate = useMutation({
    mutationFn: async (query: GenerateQuestionsQuery) => {
      const token = getToken()
      if (!token) throw new ApiRequestError("Unauthorized", "UNAUTHORIZED")
      const controller = new AbortController()
      abortRef.current = controller
      abortReason.current = null
      const timer = window.setTimeout(() => {
        abortReason.current = "timeout"
        controller.abort()
      }, generateWaitMs)
      try {
        return await generateQuestions(query, token, controller.signal)
      } finally {
        window.clearTimeout(timer)
        if (abortRef.current === controller) abortRef.current = null
      }
    },
    onSuccess: (data) => {
      if (data.length === 0) {
        setNotice("LLM_INVALID_RESPONSE")
        toast.error(translateError(locale, "LLM_INVALID_RESPONSE"))
        return
      }
      setNotice(undefined)
      setItems(data.map((question, index) => ({ key: `preview-${Date.now()}-${index}`, question })))
      setPendingRemoveKey(null)
      setEditingKey(null)
      setStep("preview")
      toast.success(copy.aiPreviewReady.replace("{count}", String(data.length)))
    },
    onError: (error) => {
      if (isAbort(error)) {
        if (abortReason.current === "timeout") {
          setNotice(undefined)
          toast.error(copy.aiTimeout)
        }
        return
      }
      const code = error instanceof ApiRequestError ? error.code : undefined
      setNotice(code)
      toast.error(translateError(locale, code))
    },
  })

  const save = useMutation({
    mutationFn: (body: QuestionInput[]) => {
      const token = getToken()
      if (!token) throw new ApiRequestError("Unauthorized", "UNAUTHORIZED")
      return createGeneratedQuestions(body, token)
    },
    onSuccess: (data) => {
      toast.success(copy.aiSavedMany.replace("{count}", String(data?.length ?? items.length)))
      setItems([])
      setStep("setup")
      setNotice(undefined)
      onSaved()
    },
    onError: (error) => {
      const code = error instanceof ApiRequestError ? error.code : undefined
      setNotice(code)
      toast.error(translateError(locale, code))
    },
  })

  function close() {
    abortReason.current = "cancel"
    abortRef.current?.abort()
    setPendingRemoveKey(null)
    setEditingKey(null)
    onClose()
  }

  function toggleDifficulty(code: DifficultyCode, checked: boolean) {
    setDifficulties((current) => {
      if (checked) return difficultyCodes.filter((item) => item === code || current.includes(item))
      return current.filter((item) => item !== code)
    })
  }

  function startGenerate() {
    if (difficulties.length === 0) {
      setNotice("REQUIRED_DIFFICULTY")
      toast.error(translateError(locale, "REQUIRED_DIFFICULTY"))
      return
    }
    const rawQuantity = quantity.trim()
    let parsedQuantity: number | undefined
    if (rawQuantity !== "") {
      const value = Number(rawQuantity)
      if (!Number.isInteger(value) || value < 1 || value > 20) {
        setNotice("INVALID_QUANTITY")
        toast.error(translateError(locale, "INVALID_QUANTITY"))
        return
      }
      parsedQuantity = value
    }
    setNotice(undefined)
    generate.mutate({
      question_type: type,
      grade,
      subject,
      difficulty: difficulties.length === difficultyCodes.length ? "mixed" : difficulties.join(","),
      quantity: parsedQuantity,
      description,
    })
  }

  function saveAll() {
    if (items.length === 0) {
      setNotice("INVALID_QUANTITY")
      toast.error(translateError(locale, "INVALID_QUANTITY"))
      return
    }
    const body: QuestionInput[] = []
    for (const item of items) {
      const code = questionError(item.question)
      if (code) {
        setNotice(code)
        setEditingKey(item.key)
        setStep("edit")
        toast.error(translateError(locale, code))
        return
      }
      body.push(toInput(item.question))
    }
    setNotice(undefined)
    save.mutate(body)
  }

  function confirmRemove() {
    if (!pendingRemoveKey) return
    setItems((current) => current.filter((item) => item.key !== pendingRemoveKey))
    setPendingRemoveKey(null)
    toast.success(copy.aiRemoved)
  }

  const editing = items.find((item) => item.key === editingKey) ?? null
  const noticeText = notice ? translateError(locale, notice) : null

  return (
    <Sheet open={open} onOpenChange={(next) => { if (!next) close() }}>
      <SheetContent
        side="right"
        className="w-full gap-0 bg-card p-0"
        style={{ width: "100%", maxWidth: "40rem", height: "100dvh" }}
      >
        {step === "edit" && editing ? (
          <AiQuestionForm
            key={`${editing.key}-${locale}`}
            question={editing.question}
            onCancel={() => {
              setEditingKey(null)
              setStep("preview")
            }}
            onSave={(next) => {
              setItems((current) => current.map((item) => (item.key === editing.key ? { ...item, question: next } : item)))
              setEditingKey(null)
              setStep("preview")
              setNotice(undefined)
              toast.success(copy.aiUpdated)
            }}
          />
        ) : step === "preview" ? (
          <div className="flex h-full min-h-0 flex-col">
            <div className="border-b px-5 py-5 pr-14">
              <SheetTitle className="text-2xl font-extrabold">
                {copy.aiPreviewTitle.replace("{count}", String(items.length))}
              </SheetTitle>
              <SheetDescription className="mt-1">{copy.aiPreviewLead}</SheetDescription>
            </div>
            <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-5 py-5">
              {items.length === 0 ? (
                <p className="rounded-xl border bg-card px-5 py-4 font-bold shadow-sm">{copy.aiEmptyPreview}</p>
              ) : (
                items.map((item, index) => (
                  <PreviewCard
                    key={item.key}
                    index={index}
                    question={item.question}
                    pending={pendingRemoveKey === item.key}
                    onEdit={() => {
                      setPendingRemoveKey(null)
                      setEditingKey(item.key)
                      setStep("edit")
                    }}
                    onAskRemove={() => setPendingRemoveKey(item.key)}
                  />
                ))
              )}
            </div>
            {pendingRemoveKey ? (
              <div className="mx-5 mb-3 rounded-xl border bg-card px-4 py-3 shadow-sm">
                <p className="font-extrabold">{copy.aiConfirmRemoveTitle}</p>
                <p className="mt-1 text-sm text-muted-foreground">{copy.aiConfirmRemoveBody}</p>
                <div className="mt-3 flex gap-2">
                  <Button type="button" variant="outline" size="sm" onClick={() => setPendingRemoveKey(null)}>
                    {copy.cancel}
                  </Button>
                  <Button type="button" variant="destructive" size="sm" onClick={confirmRemove}>
                    {copy.aiDrop}
                  </Button>
                </div>
              </div>
            ) : null}
            {noticeText ? <ErrorLine code={notice} text={noticeText} loginTitle={t.login.title} /> : null}
            <div className="flex gap-3 border-t p-4">
              <Button type="button" variant="outline" className="flex-1" onClick={() => setStep("setup")}>
                {copy.aiGenerateAgain}
              </Button>
              <Button type="button" className="flex-1" disabled={items.length === 0 || save.isPending} onClick={saveAll}>
                <Check />
                {copy.aiSaveMany.replace("{count}", String(items.length))}
              </Button>
            </div>
          </div>
        ) : (
          <div className="flex h-full min-h-0 flex-col">
            <div className="border-b px-5 py-5 pr-14">
              <SheetTitle className="text-2xl font-extrabold">{copy.aiTitle}</SheetTitle>
              <SheetDescription className="mt-1">{copy.aiLead}</SheetDescription>
            </div>
            <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-5 py-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <QuestionFilterSelect
                  label={copy.subject}
                  value={subject}
                  onChange={setSubject}
                  disabled={generate.isPending}
                  options={subjectCodes.map((item) => ({ value: item, label: copy.subjects[item] }))}
                />
                <QuestionFilterSelect
                  label={copy.grade}
                  value={grade}
                  onChange={setGrade}
                  disabled={generate.isPending}
                  options={gradeCodes.map((item) => ({ value: item, label: gradeLabel(copy, item) }))}
                />
                <QuestionFilterSelect
                  label={copy.type}
                  value={type}
                  onChange={setType}
                  disabled={generate.isPending}
                  options={questionTypes.map((item) => ({ value: item, label: questionTypeLabel(copy, item) }))}
                />
                <div className="flex flex-col gap-2">
                  <Label htmlFor="ai-quantity">{copy.aiQuantity}</Label>
                  <Input
                    id="ai-quantity"
                    inputMode="numeric"
                    value={quantity}
                    disabled={generate.isPending}
                    onChange={(event) => setQuantity(event.target.value)}
                  />
                  <p className="text-sm text-muted-foreground">{copy.aiQuantityHint}</p>
                </div>
              </div>
              <fieldset className="flex flex-col gap-2" disabled={generate.isPending}>
                <legend className={questionFilterLabelClass}>{copy.difficulty}</legend>
                <p className="text-sm text-muted-foreground">{copy.aiDifficultyHint}</p>
                <div className="flex flex-wrap gap-4">
                  {difficultyCodes.map((code) => (
                    <label key={code} className="inline-flex cursor-pointer items-center gap-2 text-sm font-bold has-disabled:cursor-not-allowed">
                      <QuestionCheckbox
                        checked={difficulties.includes(code)}
                        onChange={(event) => toggleDifficulty(code, event.target.checked)}
                      />
                      {difficultyLabel(copy, code)}
                    </label>
                  ))}
                </div>
              </fieldset>
              <QuestionFilterSummary
                filters={[
                  { key: "type", label: copy.type, value: questionTypeLabel(copy, type) },
                  { key: "subject", label: copy.subject, value: copy.subjects[subject] },
                  { key: "grade", label: copy.grade, value: gradeLabel(copy, grade) },
                  difficulties.length ? { key: "difficulty", label: copy.difficulty, value: difficulties.map((code) => difficultyLabel(copy, code)).join(", ") } : null,
                ]}
              />
              <div className="flex flex-col gap-2">
                <Label htmlFor="ai-description">{copy.aiDescription}</Label>
                <Textarea
                  id="ai-description"
                  value={description}
                  placeholder={copy.aiDescriptionPlaceholder}
                  disabled={generate.isPending}
                  onChange={(event) => setDescription(event.target.value)}
                />
              </div>
              {generate.isPending ? <p className="font-bold text-info">{copy.aiGenerating}</p> : null}
            </div>
            {items.length > 0 ? (
              <div className="px-5">
                <Button type="button" variant="ghost" onClick={() => setStep("preview")}>
                  {copy.aiReview.replace("{count}", String(items.length))}
                </Button>
              </div>
            ) : null}
            {noticeText ? <ErrorLine code={notice} text={noticeText} loginTitle={t.login.title} /> : null}
            <div className="flex gap-3 border-t p-4">
              <Button type="button" variant="outline" className="flex-1" onClick={close}>
                {copy.cancel}
              </Button>
              <Button type="button" className="flex-1" disabled={generate.isPending} onClick={startGenerate}>
                <Sparkles />
                {copy.aiGenerate}
              </Button>
            </div>
          </div>
        )}
      </SheetContent>
    </Sheet>
  )
}

function ErrorLine({ code, text, loginTitle }: { code?: string; text: string; loginTitle: string }) {
  return (
    <p className="mx-5 mb-2 rounded-xl border bg-card px-5 py-4 font-bold text-destructive shadow-sm">
      {text}
      {code === "UNAUTHORIZED" ? (
        <>
          {" "}
          <Link href="/login" className="text-info">{loginTitle}</Link>
        </>
      ) : null}
    </p>
  )
}

export function PreviewCard({
  index,
  question,
  pending,
  onEdit,
  onAskRemove,
}: {
  index: number
  question: Question
  pending: boolean
  onEdit: () => void
  onAskRemove: () => void
}) {
  const { locale } = useLanguage()
  const copy = questionBankCopy[locale]
  const options = question.content.options ?? []
  return (
    <article
      className={
        pending
          ? "flex flex-col gap-3 rounded-xl border-2 border-destructive bg-card p-4 shadow-sm"
          : "flex flex-col gap-3 rounded-xl border bg-card p-4 shadow-sm"
      }
    >
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="outline">{index + 1}</Badge>
        <Badge variant="info">{questionTypeLabel(copy, question.type)}</Badge>
        <Badge>{difficultyLabel(copy, question.difficulty)}</Badge>
        <Badge variant="outline">{copy.subjects[question.subject]}</Badge>
        <Badge variant="outline">{gradeLabel(copy, question.grade)}</Badge>
      </div>
      <p className="font-bold">{question.content.question}</p>
      {question.type === "multiple_choice" ? (
        <ul className="flex flex-col gap-2">
          {options.map((option, optionIndex) => {
            const correct = optionIndex === question.answer.correct_index
            return (
              <li
                key={optionIndex}
                className={
                  correct
                    ? "flex items-center gap-2 rounded-xl border-2 border-primary bg-success-soft px-3 py-2 font-bold"
                    : "flex items-center gap-2 rounded-xl bg-muted px-3 py-2 font-medium"
                }
              >
                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-card text-sm font-extrabold">
                  {optionLetters[optionIndex] ?? optionIndex + 1}
                </span>
                <span className="min-w-0 flex-1">{option}</span>
                {correct ? <Badge variant="success">{copy.correctBadge}</Badge> : null}
              </li>
            )
          })}
        </ul>
      ) : question.type === "ordering" ? (
        <OrderingAnswer items={question.content.items} order={question.answer.correct_order} label={copy.orderingCorrect} />
      ) : question.type === "matching" ? (
        <p className="text-sm font-bold text-[#2f9d32]">
          {matchAnswerText(question.content.left_items, question.content.right_items, question.answer.pairs)}
        </p>
      ) : (
        <p className="font-bold">
          {question.answer.correct_bool ? copy.trueLabel : copy.falseLabel}
          {" "}
          <Badge variant="success">{copy.correctBadge}</Badge>
        </p>
      )}
      {question.explanation?.text ? (
        <p className="text-sm text-muted-foreground">
          <span className="font-bold text-foreground">{copy.explanation}: </span>
          {question.explanation.text}
        </p>
      ) : null}
      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" size="sm" onClick={onEdit}>
          {copy.edit}
        </Button>
        <Button type="button" variant="destructive" size="sm" onClick={onAskRemove}>
          {copy.delete}
        </Button>
      </div>
    </article>
  )
}

export function AiQuestionForm({
  question,
  onCancel,
  onSave,
}: {
  question: Question
  onCancel: () => void
  onSave: (next: Question) => void
}) {
  const { locale, t } = useLanguage()
  const copy = questionBankCopy[locale]
  const [draft, setDraft] = useState<Draft>(() => draftFromQuestion(question))
  const [localCode, setLocalCode] = useState<string | undefined>()

  function setQuestionType(next: QuestionType) {
    setDraft((current) => {
      if (next === "true_false" || next === "ordering") return { ...current, type: next }
      if (next === "matching") {
        return {
          ...current,
          type: next,
          leftItems: current.leftItems.length >= 2 ? current.leftItems : defaultLeft(),
          rightItems: current.rightItems.length >= 2 ? current.rightItems : defaultRight(),
        }
      }
      const options = current.options.length >= 2 ? current.options : ["", "", "", ""]
      return { ...current, type: next, options, correctIndex: Math.min(current.correctIndex, options.length - 1) }
    })
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="border-b px-5 py-5 pr-14">
        <Badge variant="success">{copy.editing}</Badge>
        <h2 className="mt-3 text-2xl font-extrabold">{copy.editTitle}</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {draft.type === "multiple_choice"
            ? copy.editLeadChoice
            : draft.type === "matching"
              ? copy.editLeadMatching
              : draft.type === "ordering"
                ? copy.editLeadOrdering
                : copy.editLeadBool}
        </p>
      </div>
      <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-5 py-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <FieldSelect
            label={copy.subject}
            value={draft.subject}
            onChange={(value) => setDraft((current) => ({ ...current, subject: value as SubjectCode }))}
            options={subjectCodes.map((item) => ({ value: item, label: copy.subjects[item] }))}
          />
          <FieldSelect
            label={copy.grade}
            value={draft.grade}
            onChange={(value) => setDraft((current) => ({ ...current, grade: value as GradeCode }))}
            options={gradeCodes.map((item) => ({ value: item, label: gradeLabel(copy, item) }))}
          />
          <FieldSelect
            label={copy.type}
            value={draft.type}
            onChange={(value) => setQuestionType(value as QuestionType)}
            options={questionTypes.map((item) => ({ value: item, label: questionTypeLabel(copy, item) }))}
          />
          <FieldSelect
            label={copy.difficulty}
            value={draft.difficulty}
            onChange={(value) => setDraft((current) => ({ ...current, difficulty: value as DifficultyCode }))}
            options={difficultyCodes.map((item) => ({ value: item, label: difficultyLabel(copy, item) }))}
          />
        </div>
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-3">
            <Label htmlFor="ai-question-content">{copy.questionContent}</Label>
            <span className="text-sm font-medium text-muted-foreground">
              {copy.characterCount.replace("{count}", String(draft.question.length))}
            </span>
          </div>
          <Textarea
            id="ai-question-content"
            value={draft.question}
            onChange={(event) => setDraft((current) => ({ ...current, question: event.target.value }))}
          />
        </div>
        {draft.type === "multiple_choice" ? (
          <fieldset className="flex flex-col gap-3">
            <legend className="mb-2 text-[15px] font-bold">{copy.optionsTitle}</legend>
            {draft.options.map((option, index) => {
              const correct = index === draft.correctIndex
              return (
                <div
                  key={index}
                  className={
                    correct
                      ? "flex items-center gap-2 rounded-xl border-2 border-primary bg-success-soft p-2"
                      : "flex items-center gap-2 rounded-xl border-2 border-transparent bg-muted p-2"
                  }
                >
                  <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-card text-sm font-extrabold">
                    {optionLetters[index] ?? index + 1}
                  </span>
                  <Input
                    className="min-w-0 flex-1"
                    value={option}
                    aria-label={`${copy.optionsTitle} ${optionLetters[index] ?? index + 1}`}
                    onChange={(event) => {
                      const value = event.target.value
                      setDraft((current) => ({
                        ...current,
                        options: current.options.map((item, itemIndex) => (itemIndex === index ? value : item)),
                      }))
                    }}
                  />
                  {correct ? (
                    <Badge variant="success">{copy.correctBadge}</Badge>
                  ) : (
                    <button
                      type="button"
                      className="inline-flex shrink-0 items-center gap-2 rounded-lg px-2 py-1 text-sm font-bold text-muted-foreground"
                      onClick={() => setDraft((current) => ({ ...current, correctIndex: index }))}
                    >
                      <span className="size-4 rounded-full border-2 border-current" />
                      {copy.markCorrect}
                    </button>
                  )}
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-label={copy.removeOption}
                    disabled={draft.options.length <= 2}
                    onClick={() => {
                      setDraft((current) => {
                        if (current.options.length <= 2) return current
                        const options = current.options.filter((_, itemIndex) => itemIndex !== index)
                        let correctIndex = current.correctIndex
                        if (index === correctIndex) correctIndex = 0
                        else if (index < correctIndex) correctIndex -= 1
                        return { ...current, options, correctIndex }
                      })
                    }}
                  >
                    <X />
                  </Button>
                </div>
              )
            })}
            <Button
              type="button"
              variant="ghost"
              className="self-start"
              onClick={() => setDraft((current) => ({ ...current, options: [...current.options, ""] }))}
            >
              <Plus />
              {copy.addOption}
            </Button>
          </fieldset>
        ) : draft.type === "ordering" ? (
          <OrderingFields
            orderingItems={draft.orderingItems}
            correctOrder={draft.correctOrder}
            onChange={(next) => setDraft((current) => ({ ...current, ...next }))}
          />
        ) : draft.type === "matching" ? (
          <MatchingFields
            leftItems={draft.leftItems}
            rightItems={draft.rightItems}
            pairs={draft.pairs}
            onChange={(next) => setDraft((current) => ({ ...current, ...next }))}
          />
        ) : (
          <fieldset className="flex flex-col gap-3">
            <legend className="mb-2 text-[15px] font-bold">{copy.optionsTitle}</legend>
            <div className="grid gap-2 sm:grid-cols-2">
              {[true, false].map((value) => {
                const correct = draft.correctBool === value
                return (
                  <button
                    key={String(value)}
                    type="button"
                    onClick={() => setDraft((current) => ({ ...current, correctBool: value }))}
                    className={
                      correct
                        ? "flex items-center justify-between rounded-xl border-2 border-primary bg-success-soft px-4 py-3 font-bold text-success-foreground"
                        : "flex items-center justify-between rounded-xl border-2 border-transparent bg-muted px-4 py-3 font-bold"
                    }
                  >
                    {value ? copy.trueLabel : copy.falseLabel}
                    {correct ? <Badge variant="success">{copy.correctBadge}</Badge> : null}
                  </button>
                )
              })}
            </div>
          </fieldset>
        )}
        <div className="flex flex-col gap-2">
          <Label htmlFor="ai-question-explanation">{copy.explanation}</Label>
          <Textarea
            id="ai-question-explanation"
            value={draft.explanation}
            onChange={(event) => setDraft((current) => ({ ...current, explanation: event.target.value }))}
          />
        </div>
      </div>
      {localCode ? (
        <p className="mx-5 mb-2 rounded-xl border bg-card px-5 py-4 font-bold text-destructive shadow-sm">
          {translateError(locale, localCode)}
          {localCode === "UNAUTHORIZED" ? (
            <>
              {" "}
              <Link href="/login" className="text-info">{t.login.title}</Link>
            </>
          ) : null}
        </p>
      ) : null}
      <div className="flex gap-3 border-t p-4">
        <Button type="button" variant="outline" className="flex-1" onClick={onCancel}>
          {copy.aiBackToPreview}
        </Button>
        <Button
          type="button"
          className="flex-1"
          onClick={() => {
            const code = draftError(draft)
            if (code) {
              setLocalCode(code)
              toast.error(translateError(locale, code))
              return
            }
            setLocalCode(undefined)
            onSave(applyDraft(question, draft))
          }}
        >
          <Check />
          {copy.save}
        </Button>
      </div>
    </div>
  )
}

export function FieldSelect({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: string
  options: { value: string; label: string }[]
  onChange: (value: string) => void
}) {
  return (
    <div className="flex flex-col gap-2">
      <Label>{label}</Label>
      <Select
        value={value}
        items={options}
        onValueChange={(next) => {
          if (next) onChange(next)
        }}
      >
        <SelectTrigger className="w-full normal-case tracking-normal">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}

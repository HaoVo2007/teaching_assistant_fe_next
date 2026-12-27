"use client"

import { useMutation, useQuery } from "@tanstack/react-query"
import { Check, Plus, X } from "lucide-react"
import Link from "next/link"
import { useState } from "react"
import { toast } from "sonner"
import { OrderingFields } from "@/components/dashboard/ordering-fields"
import { MatchingFields, defaultLeft, defaultRight, matchingError } from "@/components/dashboard/matching-fields"
import { Badge } from "@/components/ui/badge"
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
import { Skeleton } from "@/components/ui/skeleton"
import { Textarea } from "@/components/ui/textarea"
import { canManageQuestion } from "@/lib/api/question-scope"
import { getToken } from "@/lib/api/auth"
import { ApiRequestError } from "@/lib/api/errors"
import {
  createQuestion,
  difficultyCodes,
  gradeCodes,
  questionDetail,
  questionTypes,
  subjectCodes,
  updateQuestion,
  type QuestionInput,
  type DifficultyCode,
  type GradeCode,
  type MatchItem,
  type MatchPair,
  type OrderingItem,
  type Question,
  type QuestionType,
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

function emptyDraft(): Draft {
  return {
    type: "multiple_choice",
    subject: "mathematics",
    grade: "3",
    difficulty: "easy",
    question: "",
    options: ["", ""],
    correctIndex: 0,
    correctBool: true,
    leftItems: defaultLeft(),
    rightItems: defaultRight(),
    pairs: [],
    ...defaultOrderingDraft(),
    explanation: "",
  }
}

function draftFromQuestion(question: Question): Draft {
  const difficulty = difficultyCodes.find((item) => item === question.difficulty) ?? "easy"
  return {
    type: question.type,
    subject: question.subject,
    grade: question.grade,
    difficulty,
    question: question.content.question,
    options: question.content.options ? [...question.content.options] : [],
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

function draftToInput(draft: Draft): QuestionInput {
  const explanation = draft.explanation.trim() ? { text: draft.explanation.trim() } : null
  if (draft.type === "ordering") {
    return {
      type: "ordering",
      subject: draft.subject,
      grade: draft.grade,
      difficulty: draft.difficulty,
      ...orderingQuestionParts(draft.question, draft.orderingItems, draft.correctOrder),
      explanation,
    }
  }
  if (draft.type === "true_false") {
    return {
      type: "true_false",
      subject: draft.subject,
      grade: draft.grade,
      difficulty: draft.difficulty,
      content: { question: draft.question.trim() },
      answer: { correct_bool: draft.correctBool },
      explanation,
    }
  }
  if (draft.type === "matching") {
    return {
      type: "matching",
      subject: draft.subject,
      grade: draft.grade,
      difficulty: draft.difficulty,
      content: {
        question: draft.question.trim(),
        left_items: draft.leftItems.map((item) => ({ id: item.id, text: item.text.trim() })),
        right_items: draft.rightItems.map((item) => ({ id: item.id, text: item.text.trim() })),
      },
      answer: { pairs: draft.pairs },
      explanation,
    }
  }
  return {
    type: "multiple_choice",
    subject: draft.subject,
    grade: draft.grade,
    difficulty: draft.difficulty,
    content: {
      question: draft.question.trim(),
      options: draft.options.map((item) => item.trim()),
    },
    answer: { correct_index: draft.correctIndex },
    explanation,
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
  return undefined
}

export function QuestionEditor({
  mode,
  questionId,
  onClose,
  onSaved,
}: {
  mode: "create" | "edit" | null
  questionId: string | null
  onClose: () => void
  onSaved: () => void
}) {
  const { locale, t } = useLanguage()
  const copy = questionBankCopy[locale]
  const detail = useQuery({
    queryKey: ["question", questionId],
    enabled: mode === "edit" && questionId !== null,
    queryFn: () => {
      const token = getToken()
      if (!token || !questionId) throw new ApiRequestError("Unauthorized", "UNAUTHORIZED")
      return questionDetail(questionId, token)
    },
  })
  const errorCode = detail.error instanceof ApiRequestError ? detail.error.code : undefined
  const waiting = mode === "edit" && detail.isPending
  const editable = !detail.isError && detail.data && canManageQuestion(detail.data, getToken())

  return (
    <Sheet open={mode !== null} onOpenChange={(open) => { if (!open) onClose() }}>
      <SheetContent
        side="right"
        className="w-full gap-0 bg-card p-0"
        style={{ width: "100%", maxWidth: "40rem", height: "100dvh" }}
      >
        {mode === "edit" && detail.isError ? (
          <p className="m-5 rounded-xl border bg-card px-5 py-4 font-bold text-destructive shadow-sm">
            {translateError(locale, errorCode)}
            {errorCode === "UNAUTHORIZED" ? (
              <>
                {" "}
                <Link href="/login" className="text-info">{t.login.title}</Link>
              </>
            ) : null}
          </p>
        ) : null}

        {waiting ? (
          <div className="flex flex-col gap-4 p-5">
            <SheetTitle className="sr-only">{copy.editTitle}</SheetTitle>
            <Skeleton className="h-28 rounded-xl" />
            <Skeleton className="h-28 rounded-xl" />
            <Skeleton className="h-28 rounded-xl" />
          </div>
        ) : mode === "edit" && detail.data && !editable ? (
          <div className="p-5">
            <SheetTitle>{copy.editTitle}</SheetTitle>
            <p role="alert" className="mt-3 text-destructive">{translateError(locale, "QUESTION_FORBIDDEN")}</p>
          </div>
        ) : mode === "create" || editable ? (
          <QuestionEditorForm
            key={detail.data ? `${detail.data.id}-${locale}` : `create-${locale}`}
            question={detail.data ?? null}
            onClose={onClose}
            onSaved={onSaved}
          />
        ) : (
          <SheetTitle className="sr-only">{copy.editTitle}</SheetTitle>
        )}
      </SheetContent>
    </Sheet>
  )
}

function QuestionEditorForm({
  question,
  onClose,
  onSaved,
}: {
  question: Question | null
  onClose: () => void
  onSaved: () => void
}) {
  const { locale, t } = useLanguage()
  const copy = questionBankCopy[locale]
  const [draft, setDraft] = useState<Draft>(() => (question ? draftFromQuestion(question) : emptyDraft()))
  const [localCode, setLocalCode] = useState<string | undefined>()
  const save = useMutation({
    mutationFn: (body: QuestionInput) => {
      const token = getToken()
      if (!token) throw new ApiRequestError("Unauthorized", "UNAUTHORIZED")
      if (question && !canManageQuestion(question, token)) throw new ApiRequestError("Forbidden", "QUESTION_FORBIDDEN")
      return question ? updateQuestion(question.id, body, token) : createQuestion(body, token)
    },
    onSuccess: () => {
      toast.success(question ? copy.saved : copy.created)
      onSaved()
    },
    onError: (error) => {
      const code = error instanceof ApiRequestError ? error.code : undefined
      toast.error(translateError(locale, code))
    },
  })
  const saveCode = localCode ?? (save.error instanceof ApiRequestError ? save.error.code : undefined)

  function setType(next: QuestionType) {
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
      const options = current.options.length >= 2 ? current.options : ["", ""]
      return {
        ...current,
        type: next,
        options,
        correctIndex: Math.min(current.correctIndex, options.length - 1),
      }
    })
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="border-b px-5 py-5 pr-14">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          {question ? <Badge variant="outline">{question.id}</Badge> : null}
          <Badge variant="success">{question ? copy.editing : copy.createQuestion}</Badge>
        </div>
        <SheetTitle className="text-2xl font-extrabold">{question ? copy.editTitle : copy.createQuestion}</SheetTitle>
        <SheetDescription className="mt-1">
          {draft.type === "multiple_choice"
            ? copy.editLeadChoice
            : draft.type === "matching"
              ? copy.editLeadMatching
              : draft.type === "ordering"
                ? copy.editLeadOrdering
                : copy.editLeadBool}
        </SheetDescription>
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-5 py-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <EditorSelect
            label={copy.subject}
            value={draft.subject}
            onChange={(value) => setDraft((current) => ({ ...current, subject: value as SubjectCode }))}
            options={subjectCodes.map((item) => ({ value: item, label: copy.subjects[item] }))}
          />
          <EditorSelect
            label={copy.grade}
            value={draft.grade}
            onChange={(value) => setDraft((current) => ({ ...current, grade: value as GradeCode }))}
            options={gradeCodes.map((item) => ({ value: item, label: gradeLabel(copy, item) }))}
          />
          <EditorSelect
            label={copy.type}
            value={draft.type}
            onChange={(value) => setType(value as QuestionType)}
            options={questionTypes.map((item) => ({ value: item, label: questionTypeLabel(copy, item) }))}
          />
          <EditorSelect
            label={copy.difficulty}
            value={draft.difficulty}
            onChange={(value) => setDraft((current) => ({ ...current, difficulty: value as DifficultyCode }))}
            options={difficultyCodes.map((item) => ({ value: item, label: difficultyLabel(copy, item) }))}
          />
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-3">
            <Label htmlFor="question-content">{copy.questionContent}</Label>
            <span className="text-sm font-medium text-muted-foreground">
              {copy.characterCount.replace("{count}", String(draft.question.length))}
            </span>
          </div>
          <Textarea
            id="question-content"
            value={draft.question}
            onChange={(event) => setDraft((current) => ({ ...current, question: event.target.value }))}
          />
        </div>

        {draft.type === "multiple_choice" ? (
          <fieldset className="flex flex-col gap-3">
            <legend className="text-[15px] font-bold mb-2">{copy.optionsTitle}</legend>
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
            <legend className="text-[15px] font-bold mb-2">{copy.optionsTitle}</legend>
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
          <Label htmlFor="question-explanation">{copy.explanation}</Label>
          <Textarea
            id="question-explanation"
            value={draft.explanation}
            onChange={(event) => setDraft((current) => ({ ...current, explanation: event.target.value }))}
          />
        </div>
      </div>

      {saveCode ? (
        <p className="mx-5 mb-2 rounded-xl border bg-card px-5 py-4 font-bold text-destructive shadow-sm">
          {translateError(locale, saveCode)}
          {saveCode === "UNAUTHORIZED" ? (
            <>
              {" "}
              <Link href="/login" className="text-info">{t.login.title}</Link>
            </>
          ) : null}
        </p>
      ) : null}
      <div className="flex gap-3 border-t p-4">
        <Button type="button" variant="outline" className="flex-1" onClick={onClose}>
          {copy.cancel}
        </Button>
        <Button
          type="button"
          className="flex-1"
          disabled={save.isPending}
          onClick={() => {
            const code = draftError(draft)
            if (code) {
              setLocalCode(code)
              toast.error(translateError(locale, code))
              return
            }
            setLocalCode(undefined)
            save.mutate(draftToInput(draft))
          }}
        >
          <Check />
          {copy.save}
        </Button>
      </div>
    </div>
  )
}

function EditorSelect({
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

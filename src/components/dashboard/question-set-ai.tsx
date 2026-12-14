"use client"

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { Check, ChevronLeft, ChevronRight, Plus, Sparkles } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useRef, useState } from "react"
import { toast } from "sonner"
import { AiQuestionForm, PreviewCard, blankQuestion, questionError, toInput } from "@/components/dashboard/question-ai"
import { QuestionCheckbox, QuestionFilterSearch, QuestionFilterSelect, QuestionFilterSummary, questionFilterLabelClass } from "@/components/dashboard/question-filters"
import { Button, buttonVariants } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { useDebouncedValue } from "@/hooks/use-debounced-value"
import { getToken } from "@/lib/api/auth"
import { ApiRequestError } from "@/lib/api/errors"
import {
  difficultyCodes,
  gradeCodes,
  questionTypes,
  subjectCodes,
  type DifficultyCode,
  type GradeCode,
  type Question,
  type QuestionInput,
  type QuestionType,
  type SubjectCode,
} from "@/lib/api/question"
import {
  generateLlmQuestionSet,
  listLessonsForSubjects,
  saveLlmQuestionSet,
  type LessonKnowledge,
  type LlmQuestionDraft,
} from "@/lib/api/question-set"
import { translateError } from "@/lib/i18n/dictionaries"
import { useLanguage } from "@/lib/i18n/language"
import { difficultyLabel, gradeLabel, questionBankCopy, questionTypeLabel } from "@/lib/i18n/question-bank-copy"
import { questionSetCopy } from "@/lib/i18n/question-set-copy"

const pageSizes = [10, 20, 50]
const generateWaitMs = 90_000

type PreviewItem = { key: string; question: Question }

function isAbort(error: unknown) {
  return error instanceof Error && error.name === "AbortError"
}

function toPreviewQuestion(item: LlmQuestionDraft): Question {
  const text = item.explanation?.text?.trim() ?? ""
  return {
    id: "",
    type: item.type,
    subject: item.subject,
    grade: item.grade,
    difficulty: (difficultyCodes as readonly string[]).includes(item.difficulty) ? item.difficulty : "easy",
    content: item.content,
    answer: item.answer,
    explanation: text ? { text } : undefined,
    correct_rate: 0,
    total_answer: 0,
    created_by: "",
    created_at: "",
    updated_at: "",
  }
}

export function QuestionSetAi() {
  const { locale, t } = useLanguage()
  const copy = questionSetCopy[locale]
  const bank = questionBankCopy[locale]
  const router = useRouter()
  const queryClient = useQueryClient()
  const abortRef = useRef<AbortController | null>(null)
  const abortReason = useRef<"timeout" | "cancel" | null>(null)
  const nextPreviewKey = useRef(0)
  const [step, setStep] = useState<"setup" | "preview" | "edit">("setup")
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [subjects, setSubjects] = useState<SubjectCode[]>(["mathematics"])
  const [lessonSubject, setLessonSubject] = useState<SubjectCode | "all">("all")
  const [grade, setGrade] = useState<GradeCode>("3")
  const [quantity, setQuantity] = useState("5")
  const [difficulties, setDifficulties] = useState<DifficultyCode[]>(["easy"])
  const [types, setTypes] = useState<QuestionType[]>(["matching"])
  const [lessonSearch, setLessonSearch] = useState("")
  const [lessonPage, setLessonPage] = useState(1)
  const [lessonPageSize, setLessonPageSize] = useState(10)
  const [lessonSelections, setLessonSelections] = useState<LessonKnowledge[]>([])
  const [items, setItems] = useState<PreviewItem[]>([])
  const [editingKey, setEditingKey] = useState<string | null>(null)
  const [pendingRemoveKey, setPendingRemoveKey] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | undefined>()
  const lessonTitleQuery = useDebouncedValue(lessonSearch.trim(), 300)
  const waitingForSearch = lessonSearch.trim() !== lessonTitleQuery
  const selectedLessons = lessonSelections.filter(matchesLessonScope)
  const lessonSubjects = lessonSubject === "all" ? subjects : [lessonSubject]
  const missingLessonSubjects = subjects.filter((subject) => !selectedLessons.some((lesson) => lesson.subject === subject))

  const lessons = useQuery({
    queryKey: ["lesson-knowledge", lessonSubjects, grade, lessonTitleQuery, lessonPage, lessonPageSize],
    enabled: subjects.length > 0 && !waitingForSearch,
    queryFn: ({ signal }) => {
      const token = getToken()
      if (!token) throw new ApiRequestError("Unauthorized", "UNAUTHORIZED")
      return listLessonsForSubjects({
        page_index: lessonPage,
        page_size: lessonPageSize,
        grade,
        title: lessonTitleQuery,
      }, lessonSubjects, token, signal)
    },
  })

  const generate = useMutation({
    mutationFn: async () => {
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
        return await generateLlmQuestionSet({
          title: title.trim(),
          description,
          quantity: Number(quantity.trim()),
          difficulty: difficulties,
          subjects,
          grade,
          lesson: selectedLessons.map((item) => item.lesson_id),
          question_type: types,
        }, token, controller.signal)
      } finally {
        window.clearTimeout(timer)
        if (abortRef.current === controller) abortRef.current = null
      }
    },
    onSuccess: (data) => {
      const questions = data.questions ?? []
      if (questions.length === 0) {
        setNotice("LLM_INVALID_RESPONSE")
        toast.error(translateError(locale, "LLM_INVALID_RESPONSE"))
        return
      }
      setNotice(undefined)
      if (!title.trim() && data.title) setTitle(data.title)
      if (!description.trim() && data.description) setDescription(data.description)
      setItems(questions.map((question) => ({
        key: `preview-${nextPreviewKey.current++}`,
        question: toPreviewQuestion(question),
      })))
      setPendingRemoveKey(null)
      setEditingKey(null)
      setStep("preview")
      toast.success(bank.aiPreviewReady.replace("{count}", String(questions.length)))
    },
    onError: (error) => {
      if (isAbort(error)) {
        if (abortReason.current === "timeout") {
          setNotice(undefined)
          toast.error(bank.aiTimeout)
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
      return saveLlmQuestionSet({ title: title.trim(), description, questions: body }, token)
    },
    onSuccess: () => {
      toast.success(copy.created)
      void queryClient.invalidateQueries({ queryKey: ["question-sets"] })
      router.push("/dashboard/question-sets")
    },
    onError: (error) => {
      const code = error instanceof ApiRequestError ? error.code : undefined
      setNotice(code)
      toast.error(translateError(locale, code))
    },
  })

  function startGenerate() {
    if (!title.trim()) {
      setNotice("REQUIRED_TITLE")
      toast.error(translateError(locale, "REQUIRED_TITLE"))
      return
    }
    if (difficulties.length === 0) {
      setNotice("REQUIRED_DIFFICULTY")
      toast.error(translateError(locale, "REQUIRED_DIFFICULTY"))
      return
    }
    if (types.length === 0) {
      setNotice("REQUIRED_QUESTION_TYPE")
      toast.error(translateError(locale, "REQUIRED_QUESTION_TYPE"))
      return
    }
    if (selectedLessons.length === 0) {
      setNotice("REQUIRED_LESSON")
      toast.error(translateError(locale, "REQUIRED_LESSON"))
      return
    }
    if (missingLessonSubjects.length > 0) {
      toast.error(copy.lessonRequiredPerSubject.replace("{subjects}", missingLessonSubjects.map((code) => bank.subjects[code]).join(", ")))
      return
    }
    const value = Number(quantity.trim())
    if (!Number.isInteger(value) || value < 1 || value > 50) {
      setNotice("INVALID_QUANTITY")
      toast.error(translateError(locale, "INVALID_QUANTITY"))
      return
    }
    setNotice(undefined)
    generate.mutate()
  }

  function saveAll() {
    if (!title.trim()) {
      setNotice("REQUIRED_TITLE")
      toast.error(translateError(locale, "REQUIRED_TITLE"))
      return
    }
    if (items.length === 0 || items.length > 50) {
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

  function toggleLesson(lesson: LessonKnowledge) {
    setLessonSelections((current) => {
      if (current.some((item) => item.lesson_id === lesson.lesson_id)) {
        return current.filter((item) => item.lesson_id !== lesson.lesson_id)
      }
      return [...current, lesson]
    })
  }

  function matchesLessonScope(lesson: LessonKnowledge) {
    return subjects.includes(lesson.subject) && lesson.grade === grade
  }

  function clearSelectedLessons() {
    setLessonSelections((current) => current.filter((lesson) => !matchesLessonScope(lesson)))
  }

  function addBlank() {
    if (items.length >= 50) {
      setNotice("INVALID_QUANTITY")
      toast.error(translateError(locale, "INVALID_QUANTITY"))
      return
    }
    const key = `preview-${nextPreviewKey.current++}`
    const source = items[0]?.question ?? selectedLessons[0]
    setItems((current) => [...current, { key, question: blankQuestion(source?.subject ?? subjects[0] ?? "mathematics", source?.grade ?? grade) }])
    setEditingKey(key)
    setPendingRemoveKey(null)
    setStep("edit")
  }

  const editing = items.find((item) => item.key === editingKey) ?? null
  const noticeText = notice ? translateError(locale, notice) : null
  const lessonResult = waitingForSearch ? undefined : lessons.data
  const gradeOptions = gradeCodes.map((code) => ({ value: code, label: gradeLabel(bank, code) }))
  const subjectOptions = subjectCodes.map((code) => ({ value: code, label: bank.subjects[code] }))
  const selectedSubjectNames = subjects.map((code) => bank.subjects[code]).join(", ")
  const lessonPageNumber = lessonResult?.meta.page && lessonResult.meta.page > 0 ? lessonResult.meta.page : 1
  const lessonTotalPages = lessonResult?.meta.total_pages && lessonResult.meta.total_pages > 0 ? lessonResult.meta.total_pages : 1
  const lessonError = lessons.error instanceof ApiRequestError ? lessons.error.code : undefined

  if (step === "edit" && editing) {
    return (
      <div className="overflow-hidden rounded-[28px] border border-[#eef3ee] bg-white shadow-[0_10px_30px_rgba(40,80,40,0.05)]">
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
            toast.success(bank.aiUpdated)
          }}
        />
      </div>
    )
  }

  if (step === "preview") {
    return (
      <div className="flex flex-col gap-5">
        <Link href="/dashboard/question-sets" className="inline-flex items-center gap-1 text-sm font-bold text-[#2f9d32]">
          <ChevronLeft className="size-4" />
          {copy.back}
        </Link>
        <section className="rounded-[28px] border border-[#eef3ee] bg-white p-5 shadow-[0_10px_30px_rgba(40,80,40,0.04)] sm:p-7">
          <h1 className="text-[28px] leading-tight font-extrabold text-[#1c1c1c]">{bank.aiPreviewTitle.replace("{count}", String(items.length))}</h1>
          <p className="mt-2 text-sm font-medium text-[#8b938c]">{bank.aiPreviewLead}</p>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-2 sm:col-span-2">
              <Label htmlFor="ai-set-title">{copy.name}</Label>
              <Input id="ai-set-title" value={title} placeholder={copy.namePlaceholder} onChange={(event) => setTitle(event.target.value)} />
            </div>
            <div className="flex flex-col gap-2 sm:col-span-2">
              <Label htmlFor="ai-set-description">{copy.description}</Label>
              <Textarea id="ai-set-description" value={description} placeholder={copy.descriptionPlaceholder} onChange={(event) => setDescription(event.target.value)} />
            </div>
          </div>
        </section>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Button type="button" variant="outline" onClick={addBlank}>
            <Plus />
            {copy.aiAddQuestion}
          </Button>
        </div>
        {items.length === 0 ? (
          <p className="rounded-[22px] border border-[#eef3ee] bg-white px-5 py-8 text-center text-sm font-bold text-[#8b938c]">{bank.aiEmptyPreview}</p>
        ) : (
          <ul className="flex flex-col gap-3">
            {items.map((item, index) => (
              <li key={item.key}>
                <PreviewCard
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
              </li>
            ))}
          </ul>
        )}
        {pendingRemoveKey ? (
          <div className="rounded-[22px] border border-[#ffd5d5] bg-white px-5 py-4">
            <p className="font-extrabold text-[#1c1c1c]">{bank.aiConfirmRemoveTitle}</p>
            <p className="mt-1 text-sm font-semibold text-[#6b7280]">{bank.aiConfirmRemoveBody}</p>
            <div className="mt-3 flex gap-2">
              <Button type="button" variant="outline" size="sm" onClick={() => setPendingRemoveKey(null)}>{copy.cancel}</Button>
              <Button
                type="button"
                variant="destructive"
                size="sm"
                onClick={() => {
                  setItems((current) => current.filter((item) => item.key !== pendingRemoveKey))
                  setPendingRemoveKey(null)
                  toast.success(bank.aiRemoved)
                }}
              >
                {bank.aiDrop}
              </Button>
            </div>
          </div>
        ) : null}
        {noticeText ? (
          <p className="rounded-2xl border border-[#ffd5d5] bg-white px-5 py-4 font-bold text-destructive">
            {noticeText}
            {notice === "UNAUTHORIZED" ? <> <Link href="/login" className="text-[#3b82f6]">{t.login.title}</Link></> : null}
          </p>
        ) : null}
        <div className="flex flex-wrap gap-3">
          <Button type="button" variant="outline" className="flex-1" onClick={() => setStep("setup")}>{bank.aiGenerateAgain}</Button>
          <Button type="button" className="flex-1" disabled={items.length === 0 || save.isPending} onClick={saveAll}>
            <Check />
            {copy.aiSaveSet}
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-5">
      <Link href="/dashboard/question-sets" className="inline-flex items-center gap-1 text-sm font-bold text-[#2f9d32]">
        <ChevronLeft className="size-4" />
        {copy.back}
      </Link>
      <header className="flex items-center gap-4">
        <div>
          <h1 className="text-[32px] leading-none font-extrabold text-[#1c1c1c]">{copy.aiTitle}</h1>
          <p className="mt-2 text-sm font-medium text-[#8b938c]">{copy.aiLead}</p>
        </div>
      </header>

      <section className="rounded-[28px] border border-[#eef3ee] bg-white p-5 shadow-[0_10px_30px_rgba(40,80,40,0.04)] sm:p-7">
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="flex flex-col gap-2 sm:col-span-3">
            <Label htmlFor="set-ai-title">{copy.name}</Label>
            <Input id="set-ai-title" value={title} placeholder={copy.namePlaceholder} disabled={generate.isPending} onChange={(event) => setTitle(event.target.value)} />
          </div>
          <div className="flex min-w-0 flex-col gap-1.5">
            <label htmlFor="set-ai-subjects" className={questionFilterLabelClass}>{bank.subject}</label>
            <Select
              multiple
              value={subjects}
              items={subjectOptions}
              disabled={generate.isPending}
              onValueChange={(values) => {
                const next = subjectCodes.filter((code) => values.includes(code))
                setSubjects(next)
                setLessonSelections((current) => current.filter((lesson) => next.includes(lesson.subject)))
                if (lessonSubject !== "all" && !next.includes(lessonSubject)) setLessonSubject("all")
                setLessonPage(1)
              }}
            >
              <SelectTrigger id="set-ai-subjects" size="sm" className="w-full min-w-0 border-[#e8e8e8] bg-white font-bold normal-case tracking-normal shadow-none">
                <SelectValue className="min-w-0" placeholder={copy.aiSubjectPlaceholder}>
                  {subjects.length > 0
                    ? <span className="truncate" title={selectedSubjectNames}>{selectedSubjectNames}</span>
                    : undefined}
                </SelectValue>
              </SelectTrigger>
              <SelectContent alignItemWithTrigger={false}>
                {subjectOptions.map(({ value, label }) => (
                  <SelectItem key={value} value={value}>{label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <QuestionFilterSelect
            label={bank.grade}
            value={grade}
            options={gradeOptions}
            disabled={generate.isPending}
            onChange={(value) => {
              setGrade(value)
              setLessonPage(1)
            }}
          />
          <div className="flex flex-col gap-2">
            <Label htmlFor="set-ai-quantity">{bank.aiQuantity}</Label>
            <Input id="set-ai-quantity" inputMode="numeric" value={quantity} disabled={generate.isPending} onChange={(event) => setQuantity(event.target.value)} />
            <p className="text-sm font-medium text-[#8b938c]">{copy.aiQuantityHint}</p>
          </div>
          <div className="flex flex-col gap-2 sm:col-span-3">
            <Label htmlFor="set-ai-description">{bank.aiDescription}</Label>
            <Textarea id="set-ai-description" value={description} placeholder={bank.aiDescriptionPlaceholder} disabled={generate.isPending} onChange={(event) => setDescription(event.target.value)} />
          </div>
        </div>
        <fieldset className="mt-5 flex flex-col gap-2" disabled={generate.isPending}>
          <legend className={questionFilterLabelClass}>{bank.difficulty}</legend>
          <p className="text-sm text-muted-foreground">{bank.aiDifficultyHint}</p>
          <div className="flex flex-wrap gap-4">
            {difficultyCodes.map((code) => (
              <label key={code} className="inline-flex cursor-pointer items-center gap-2 text-sm font-bold has-disabled:cursor-not-allowed">
                <QuestionCheckbox
                  checked={difficulties.includes(code)}
                  onChange={(event) => {
                    setDifficulties((current) => {
                      if (event.target.checked) return difficultyCodes.filter((item) => item === code || current.includes(item))
                      return current.filter((item) => item !== code)
                    })
                  }}
                />
                {difficultyLabel(bank, code)}
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset className="mt-5 flex flex-col gap-2" disabled={generate.isPending}>
          <legend className={questionFilterLabelClass}>{bank.type}</legend>
          <p className="text-sm text-muted-foreground">{copy.aiTypesHint}</p>
          <div className="flex flex-wrap gap-4">
            {questionTypes.map((code) => (
              <label key={code} className="inline-flex cursor-pointer items-center gap-2 text-sm font-bold has-disabled:cursor-not-allowed">
                <QuestionCheckbox
                  checked={types.includes(code)}
                  onChange={(event) => {
                    setTypes((current) => {
                      if (event.target.checked) return questionTypes.filter((item) => item === code || current.includes(item))
                      return current.filter((item) => item !== code)
                    })
                  }}
                />
                {questionTypeLabel(bank, code)}
              </label>
            ))}
          </div>
        </fieldset>
        <QuestionFilterSummary
          className="mt-4"
          filters={[
            types.length ? { key: "type", label: bank.type, value: types.map((code) => questionTypeLabel(bank, code)).join(", ") } : null,
            subjects.length ? { key: "subject", label: bank.subject, value: selectedSubjectNames } : null,
            { key: "grade", label: bank.grade, value: gradeLabel(bank, grade) },
            difficulties.length ? { key: "difficulty", label: bank.difficulty, value: difficulties.map((code) => difficultyLabel(bank, code)).join(", ") } : null,
          ]}
        />
      </section>

      <section className="rounded-[28px] border border-[#eef3ee] bg-white p-5 shadow-[0_10px_30px_rgba(40,80,40,0.04)] sm:p-7">
        <h2 className="text-lg font-extrabold text-[#1c1c1c]">{copy.lesson}</h2>
        <div className="mt-4 grid items-end gap-3 sm:grid-cols-[minmax(12rem,1fr)_2fr]">
          <QuestionFilterSelect<SubjectCode | "all">
            label={copy.lessonSubjectFilter}
            value={lessonSubject}
            options={[{ value: "all", label: copy.lessonAllSelectedSubjects }, ...subjectOptions.filter(({ value }) => subjects.includes(value))]}
            disabled={generate.isPending || subjects.length === 0}
            onChange={(value) => {
              setLessonSubject(value)
              setLessonPage(1)
            }}
          />
          <QuestionFilterSearch
            aria-label={copy.lessonSearch}
            placeholder={copy.lessonSearchPlaceholder}
            value={lessonSearch}
            disabled={generate.isPending || subjects.length === 0}
            onChange={(event) => {
              setLessonSearch(event.target.value)
              setLessonPage(1)
            }}
          />
        </div>
        <div className="mt-4 rounded-2xl border border-[#e2eee0] px-4 py-3">
          <p role="status" className="text-sm font-bold text-[#1c1c1c]">
            {copy.lessonSelected.replace("{count}", String(selectedLessons.length))}
          </p>
          <QuestionFilterSummary
            className="mt-2"
            disabled={generate.isPending}
            filters={selectedLessons.map((lesson) => {
              const name = lesson.title || lesson.lesson_id
              return {
                key: lesson.lesson_id,
                value: name,
                remove: {
                  label: copy.lessonRemove.replace("{title}", name),
                  onClick: () => toggleLesson(lesson),
                },
              }
            })}
            clear={{ label: copy.lessonClearSelections, onClick: clearSelectedLessons }}
          />
        </div>
        {subjects.length === 0 ? (
          <p className="mt-6 text-center text-sm font-bold text-[#8b938c]">{copy.lessonChooseSubjects}</p>
        ) : waitingForSearch || lessons.isPending ? (
          <p className="mt-6 text-center text-sm font-bold text-[#8b938c]">{copy.lessonLoading}</p>
        ) : lessons.isError ? (
          <p className="mt-4 rounded-2xl border border-[#ffd5d5] bg-[#fff8f8] px-5 py-4 font-bold text-destructive">
            {translateError(locale, lessonError)}
            {lessonError === "UNAUTHORIZED" ? <> <Link href="/login" className="text-[#3b82f6]">{t.login.title}</Link></> : null}
          </p>
        ) : (lessonResult?.lessons ?? []).length === 0 ? (
          <p className="mt-6 text-center text-sm font-bold text-[#8b938c]">{copy.lessonEmpty}</p>
        ) : (
          <ul className="mt-4 flex flex-col gap-2">
            {(lessonResult?.lessons ?? []).map((lesson) => {
              const selected = selectedLessons.some((item) => item.lesson_id === lesson.lesson_id)
              return (
                <li key={lesson.lesson_id}>
                  <label
                    className="flex cursor-pointer items-start gap-3 rounded-2xl border border-[#eef3ee] bg-white px-4 py-3 hover:border-[#a8d69e] has-checked:border-[#7dce63] has-checked:bg-[#f3fbf4] has-disabled:cursor-not-allowed"
                  >
                    <QuestionCheckbox
                      checked={selected}
                      disabled={generate.isPending}
                      onChange={() => toggleLesson(lesson)}
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-extrabold text-[#1c1c1c]">{lesson.title || lesson.lesson_id}</span>
                      <span className="mt-1 block text-xs font-semibold text-[#8b938c]">
                        {bank.subjects[lesson.subject]} · {lesson.lesson_id}
                        {lesson.chapter ? ` · ${lesson.chapter}` : ""}
                        {lesson.book ? ` · ${copy.book.replace("{book}", lesson.book)}` : ""}
                        {lesson.pages ? ` · ${copy.pages.replace("{pages}", lesson.pages)}` : ""}
                      </span>
                    </span>
                  </label>
                </li>
              )
            })}
          </ul>
        )}
        {lessonResult && lessonResult.meta.total > 0 ? (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#eef3ee] pt-4">
            <p className="text-sm font-bold text-[#6b7280]">{copy.page.replace("{page}", String(lessonPageNumber)).replace("{totalPages}", String(lessonTotalPages))}</p>
            <div className="flex flex-wrap items-center gap-2">
              <QuestionFilterSelect
                inline
                label={copy.lessonPageSize}
                value={String(lessonPageSize)}
                options={pageSizes.map((size) => ({ value: String(size), label: String(size) }))}
                disabled={generate.isPending}
                onChange={(value) => {
                  setLessonPageSize(Number(value))
                  setLessonPage(1)
                }}
              />
              <Button type="button" variant="outline" size="sm" disabled={lessonPageNumber <= 1 || generate.isPending} onClick={() => setLessonPage(lessonPageNumber - 1)}>
                <ChevronLeft />
                {copy.prev}
              </Button>
              <Button type="button" variant="outline" size="sm" disabled={lessonPageNumber >= lessonTotalPages || generate.isPending} onClick={() => setLessonPage(lessonPageNumber + 1)}>
                {copy.next}
                <ChevronRight />
              </Button>
            </div>
          </div>
        ) : null}
      </section>

      {generate.isPending ? <p className="font-bold text-[#1d7ab5]">{bank.aiGenerating}</p> : null}
      {noticeText ? (
        <p className="rounded-2xl border border-[#ffd5d5] bg-white px-5 py-4 font-bold text-destructive">
          {noticeText}
          {notice === "UNAUTHORIZED" ? <> <Link href="/login" className="text-[#3b82f6]">{t.login.title}</Link></> : null}
        </p>
      ) : null}
      {items.length > 0 ? (
        <Button type="button" variant="ghost" className="self-start" onClick={() => setStep("preview")}>
          {bank.aiReview.replace("{count}", String(items.length))}
        </Button>
      ) : null}
      <div className="flex flex-wrap gap-3">
        <Link href="/dashboard/question-sets" className={buttonVariants({ variant: "outline", className: "flex-1" })}>{copy.cancel}</Link>
        <Button type="button" className="flex-1" disabled={generate.isPending || subjects.length === 0} onClick={startGenerate}>
          <Sparkles />
          {bank.aiGenerate}
        </Button>
      </div>
    </div>
  )
}

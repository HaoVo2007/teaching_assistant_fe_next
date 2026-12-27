"use client"

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { ArrowDown, ArrowRight, ArrowUp, Check, ChevronLeft, ChevronRight, Plus, Search, X } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { toast } from "sonner"
import { QuestionFilterSelect, QuestionFilterSummary, useFilterPage } from "@/components/dashboard/question-filters"
import { Button, buttonVariants } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Skeleton } from "@/components/ui/skeleton"
import { Textarea } from "@/components/ui/textarea"
import { useDebouncedValue } from "@/hooks/use-debounced-value"
import { canManageQuestionSet, type ScopeSelection } from "@/lib/api/question-scope"
import { QuestionMetadata, QuestionSetMetadata, ScopeBadge, ScopeFilter, SharedSetNotice, VerificationBadge, scopeFilterSummary } from "./question-scope"
import { getToken } from "@/lib/api/auth"
import { ApiRequestError } from "@/lib/api/errors"
import {
  difficultyCodes,
  gradeCodes,
  listQuestions,
  questionTypes,
  subjectCodes,
  type DifficultyCode,
  type GradeCode,
  type Question,
  type QuestionQuery,
  type QuestionType,
  type SubjectCode,
} from "@/lib/api/question"
import { createQuestionSet, questionSetDetail, updateQuestionSet } from "@/lib/api/question-set"
import { translateError } from "@/lib/i18n/dictionaries"
import { useLanguage } from "@/lib/i18n/language"
import { difficultyLabel, gradeLabel, questionBankCopy, questionTypeLabel, type QuestionBankCopy } from "@/lib/i18n/question-bank-copy"
import { matchAnswerText } from "@/components/dashboard/matching-fields"
import { OrderingAnswer } from "@/components/dashboard/ordering-fields"
import { orderAnswerText } from "@/lib/ordering"
import { questionSetCopy } from "@/lib/i18n/question-set-copy"

const pageSizes = [10, 20, 50]
const panelClass = "@container/selection flex min-w-0 flex-col gap-4 rounded-[28px] border border-[#eef3ee] bg-white p-4 shadow-[0_10px_30px_rgba(40,80,40,0.04)] sm:p-5"

export function QuestionSetEditor({ setId }: { setId: string | null }) {
  const { locale, t } = useLanguage()
  const copy = questionSetCopy[locale]
  const bank = questionBankCopy[locale]
  const router = useRouter()
  const queryClient = useQueryClient()
  const editing = setId !== null
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [selected, setSelected] = useState<Question[]>([])
  const [openIds, setOpenIds] = useState<string[]>([])
  const [loadedId, setLoadedId] = useState<string | null>(null)

  const detail = useQuery({
    queryKey: ["question-set", setId],
    enabled: editing,
    queryFn: () => {
      const token = getToken()
      if (!token || !setId) throw new ApiRequestError("Unauthorized", "UNAUTHORIZED")
      return questionSetDetail(setId, token)
    },
  })

  const readOnly = Boolean(detail.data && !canManageQuestionSet(detail.data))
  if (detail.data && loadedId !== detail.data.id) {
    setLoadedId(detail.data.id)
    setTitle(detail.data.title)
    setDescription(detail.data.description ?? "")
    setSelected(detail.data.questions ?? [])
  }

  const save = useMutation({
    mutationFn: () => {
      const token = getToken()
      if (!token) throw new ApiRequestError("Unauthorized", "UNAUTHORIZED")
      if (editing && (!detail.data || !canManageQuestionSet(detail.data))) {
        throw new ApiRequestError("Forbidden", "QUESTION_SET_FORBIDDEN")
      }
      const input = {
        title: title.trim(),
        description,
        questions: selected.map((item) => item.id),
      }
      return editing && setId ? updateQuestionSet(setId, input, token) : createQuestionSet(input, token)
    },
    onSuccess: () => {
      toast.success(editing ? copy.saved : copy.created)
      void queryClient.invalidateQueries({ queryKey: ["question-sets"] })
      void queryClient.invalidateQueries({ queryKey: ["question-set", setId] })
      void queryClient.invalidateQueries({ queryKey: ["question-summary"] })
      router.push("/dashboard/question-sets")
    },
    onError: (error) => {
      const code = error instanceof ApiRequestError ? error.code : undefined
      toast.error(translateError(locale, code))
    },
  })

  function submit() {
    if (readOnly) return
    if (!title.trim()) {
      toast.error(translateError(locale, "REQUIRED_TITLE"))
      return
    }
    if (selected.length === 0) {
      toast.error(translateError(locale, "REQUIRED_QUESTIONS"))
      return
    }
    save.mutate()
  }

  function addQuestions(questions: Question[]) {
    setSelected((current) => {
      const byId = new Map(current.map((item) => [item.id, item]))
      for (const item of questions) if (!byId.has(item.id)) byId.set(item.id, item)
      return [...byId.values()]
    })
  }

  function removeQuestion(id: string) {
    setSelected((current) => current.filter((item) => item.id !== id))
  }

  function clearSelected() {
    setSelected([])
    setOpenIds([])
  }

  function moveQuestion(index: number, delta: number) {
    setSelected((current) => {
      const target = index + delta
      if (target < 0 || target >= current.length) return current
      const next = [...current]
      const [item] = next.splice(index, 1)
      next.splice(target, 0, item)
      return next
    })
  }

  const detailCode = detail.error instanceof ApiRequestError ? detail.error.code : undefined
  const subject = sameValue(selected, (item) => item.subject)
  const grade = sameValue(selected, (item) => item.grade)

  if (editing && detail.isPending) {
    return (
      <div className="@container"><div className="grid gap-5 @min-[49rem]:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
        <Skeleton className="h-96 rounded-[28px] bg-white" />
        <Skeleton className="h-96 rounded-[28px] bg-white" />
      </div></div>
    )
  }

  if (editing && detail.isError) {
    return (
      <div className="flex flex-col gap-4">
        <Link href="/dashboard/question-sets" className="inline-flex w-fit items-center gap-1 text-sm font-bold text-[#2f9d32]">
          <ChevronLeft className="size-4" />
          {copy.back}
        </Link>
        <p className="rounded-2xl border border-[#ffd5d5] bg-white px-5 py-4 font-bold text-destructive">
          {translateError(locale, detailCode)}
          {detailCode === "UNAUTHORIZED" ? (
            <> <Link href="/login" className="text-[#3b82f6]">{t.login.title}</Link></>
          ) : null}
        </p>
      </div>
    )
  }

  return (
    <div className="@container flex min-w-0 flex-col gap-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <Link href="/dashboard/question-sets" className="inline-flex items-center gap-1 text-sm font-bold text-[#2f9d32]">
            <ChevronLeft className="size-4" />
            {copy.back}
          </Link>
          <h1 className="mt-2 wrap-break-word text-[32px] leading-tight font-extrabold text-[#1c1c1c]">{readOnly ? title : editing ? copy.editTitle : copy.createTitle}</h1>
          <div className="mt-2">{readOnly ? <SharedSetNotice /> : <p className="text-sm font-medium text-[#8b938c]">{editing ? copy.editLead : copy.createLead}</p>}</div>
        </div>
        {!readOnly && <div className="flex shrink-0 flex-wrap gap-3">
          <Link href="/dashboard/question-sets" className={buttonVariants({ variant: "outline" })}>{copy.cancel}</Link>
          <Button type="button" disabled={(editing && !detail.data) || save.isPending} onClick={submit}>{copy.save}</Button>
        </div>}
      </div>

      <div className={readOnly ? "grid gap-5" : "grid items-start gap-5 @min-[49rem]:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]"}>
        {!readOnly && <QuestionPicker locale={locale} selectedIds={selected.map((item) => item.id)} onAdd={addQuestions} />}

        <section className={readOnly ? panelClass : `${panelClass} @min-[49rem]:sticky @min-[49rem]:top-4`}>
          {readOnly ? (description ? <p className="wrap-break-word text-sm text-muted-foreground">{description}</p> : null) : <>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="set-title">{copy.name}</Label>
            <Input id="set-title" value={title} placeholder={copy.namePlaceholder} onChange={(event) => setTitle(event.target.value)} />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="set-description">{copy.description}</Label>
            <Textarea id="set-description" value={description} rows={3} placeholder={copy.descriptionPlaceholder} onChange={(event) => setDescription(event.target.value)} />
          </div>
          </>}
          <div className="flex flex-wrap gap-2">
            <ScopeBadge scope={detail.data?.scope} />
            {!readOnly && subject ? <span className="inline-flex h-7 items-center rounded-full bg-[#e7f6e4] px-3 text-xs font-bold text-[#3d8f2e]">{bank.subjects[subject]}</span> : null}
            {!readOnly && grade ? <span className="inline-flex h-7 items-center rounded-full bg-[#e7f6ff] px-3 text-xs font-bold text-[#1d7ab5]">{gradeLabel(bank, grade)}</span> : null}
            <span className="inline-flex h-7 items-center rounded-full bg-[#f3e8ff] px-3 text-xs font-bold text-[#7c4dbe]">{copy.questions.replace("{count}", String(selected.length))}</span>
          </div>
          {readOnly && detail.data && <QuestionSetMetadata item={detail.data} detail />}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-sm font-extrabold text-[#1c1c1c]">{readOnly ? (locale === "vi" ? "Danh sách câu hỏi" : "Questions") : copy.addedTitle}</h2>
            {!readOnly && <Button type="button" variant="outline" size="xs" disabled={selected.length === 0} onClick={clearSelected}>{copy.clearSelected}</Button>}
          </div>
          {selected.length === 0 ? (
            <p className="rounded-2xl bg-[#f7f8f7] px-4 py-8 text-center text-sm font-semibold text-[#8b938c]">{copy.addedEmpty}</p>
          ) : (
            <ol className={readOnly ? "flex flex-col gap-2" : "flex flex-col gap-2 @min-[49rem]:max-h-[32rem] @min-[49rem]:overflow-y-auto"}>
              {selected.map((item, index) => {
                const open = openIds.includes(item.id)
                return (
                  <li key={item.id} className="rounded-2xl border border-[#eef3ee] px-3 py-3">
                    <div className="grid min-w-0 grid-cols-[auto_minmax(0,1fr)] items-start gap-x-2 gap-y-1 @min-[19rem]/selection:grid-cols-[auto_minmax(0,1fr)_auto]">
                      <span className="grid size-7 shrink-0 place-items-center rounded-full bg-[#e9f8e4] text-xs font-extrabold text-[#2f9d32]">{index + 1}</span>
                      <button
                        type="button"
                        className="min-w-0 flex-1 text-left"
                        aria-expanded={open}
                        onClick={() => {
                          setOpenIds((current) => current.includes(item.id) ? current.filter((id) => id !== item.id) : [...current, item.id])
                        }}
                      >
                        <span className={open ? "block wrap-break-word text-sm font-bold text-[#1c1c1c]" : "line-clamp-2 wrap-break-word text-sm font-bold text-[#1c1c1c]"}>{item.content.question}</span>
                      </button>
                      <div className="col-start-2 flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
                        <span className="text-xs font-semibold text-[#6b7280]">
                          {questionTypeLabel(bank, item.type)} · {difficultyLabel(bank, item.difficulty)}
                        </span>
                        <ScopeBadge scope={item.scope} />
                        <VerificationBadge status={item.review_status} />
                      </div>
                      {!readOnly && <div className="col-start-2 flex flex-wrap gap-1 @min-[19rem]/selection:col-start-3 @min-[19rem]/selection:row-start-1">
                        <Button type="button" variant="ghost" size="icon-xs" aria-label={copy.moveUp} disabled={index === 0} onClick={() => moveQuestion(index, -1)}>
                          <ArrowUp />
                        </Button>
                        <Button type="button" variant="ghost" size="icon-xs" aria-label={copy.moveDown} disabled={index === selected.length - 1} onClick={() => moveQuestion(index, 1)}>
                          <ArrowDown />
                        </Button>
                        <Button type="button" variant="ghost" size="icon-xs" aria-label={copy.remove} onClick={() => removeQuestion(item.id)}>
                          <X />
                        </Button>
                      </div>}
                    </div>
                    <QuestionMetadata item={item} curriculumOnly detail={open} />
                    {open ? <SelectedQuestionDetail item={item} bank={bank} /> : null}
                  </li>
                )
              })}
            </ol>
          )}
          <div className="flex items-center justify-between rounded-2xl bg-[#e9f8e4] px-4 py-3">
            <span className="text-sm font-bold text-[#2f9d32]">{copy.total}</span>
            <span className="text-lg font-extrabold text-[#2f9d32]">{selected.length}</span>
          </div>
        </section>
      </div>
    </div>
  )
}

const optionLetters = ["A", "B", "C", "D", "E", "F", "G", "H"]

function SelectedQuestionDetail({ item, bank }: { item: Question; bank: QuestionBankCopy }) {
  if (item.type === "multiple_choice") {
    const options = item.content.options ?? []
    return (
      <ul className="mt-3 flex flex-col gap-1.5">
        {options.map((option, index) => {
          const correct = index === item.answer.correct_index
          return (
            <li
              key={`${item.id}-${index}`}
              className={
                correct
                  ? "flex items-center gap-2 rounded-xl border border-[#7dce63] bg-[#f3fbf4] px-2.5 py-1.5 text-sm font-bold text-[#2f9d32]"
                  : "flex items-center gap-2 rounded-xl border border-[#ececec] px-2.5 py-1.5 text-sm font-semibold text-[#4b5563]"
              }
            >
              <span className="grid size-6 shrink-0 place-items-center rounded-md bg-white text-xs font-extrabold text-[#9aa39a]">{optionLetters[index] ?? index + 1}</span>
              <span className="min-w-0 flex-1">{option}</span>
              {correct ? <Check className="size-4 shrink-0" /> : null}
            </li>
          )
        })}
      </ul>
    )
  }

  if (item.type === "matching") {
    const left = item.content.left_items ?? []
    const rightText = new Map((item.content.right_items ?? []).map((entry) => [entry.id, entry.text]))
    const pairByLeft = new Map((item.answer.pairs ?? []).map((pair) => [pair.left_id, pair.right_id]))
    return (
      <ul className="mt-3 flex flex-col gap-1.5">
        {left.map((entry) => (
          <li key={entry.id} className="flex items-center gap-2 rounded-xl border border-[#7dce63] bg-[#f3fbf4] px-2.5 py-1.5 text-sm font-bold">
            <span className="min-w-0 flex-1 text-[#1c1c1c]">{entry.text}</span>
            <ArrowRight className="size-4 shrink-0 text-[#2f9d32]" />
            <span className="min-w-0 flex-1 text-[#2f9d32]">{rightText.get(pairByLeft.get(entry.id) ?? "") ?? ""}</span>
          </li>
        ))}
      </ul>
    )
  }

  if (item.type === "ordering") {
    return <OrderingAnswer items={item.content.items} order={item.answer.correct_order} label={bank.orderingCorrect} />
  }

  return (
    <p className="mt-3 rounded-xl border border-[#7dce63] bg-[#f3fbf4] px-2.5 py-1.5 text-sm font-bold text-[#2f9d32]">
      {item.answer.correct_bool ? bank.trueLabel : bank.falseLabel}
    </p>
  )
}

function QuestionPicker({
  locale,
  selectedIds,
  onAdd,
}: {
  locale: "vi" | "en"
  selectedIds: string[]
  onAdd: (questions: Question[]) => void
}) {
  const { t } = useLanguage()
  const copy = questionSetCopy[locale]
  const bank = questionBankCopy[locale]
  const [name, setName] = useState("")
  const [scope, setScope] = useState<ScopeSelection>("all")
  const [type, setType] = useState<QuestionType | "all">("all")
  const [subject, setSubject] = useState<SubjectCode | "all">("all")
  const [grade, setGrade] = useState<GradeCode | "all">("all")
  const [difficulty, setDifficulty] = useState<DifficultyCode | "all">("all")
  const [onlyNew, setOnlyNew] = useState(false)
  const [pageSize, setPageSize] = useState(10)
  const questionName = useDebouncedValue(name, 300)
  const selected = new Set(selectedIds)

  const [pageIndex, setPageIndex] = useFilterPage([scope, questionName, type, subject, grade, difficulty, pageSize, onlyNew])

  const query: QuestionQuery = {
    page_index: pageIndex,
    page_size: pageSize,
    question_name: questionName,
    scope: scope === "all" ? undefined : scope,
    question_type: type === "all" ? undefined : type,
    subject: subject === "all" ? undefined : subject,
    grade: grade === "all" ? undefined : grade,
    difficulty: difficulty === "all" ? undefined : difficulty,
    sort_by: "desc_created_at",
  }
  const questions = useQuery({
    queryKey: ["questions", query],
    queryFn: () => {
      const token = getToken()
      if (!token) throw new ApiRequestError("Unauthorized", "UNAUTHORIZED")
      return listQuestions(query, token)
    },
  })
  const result = questions.data
  const errorCode = questions.error instanceof ApiRequestError ? questions.error.code : undefined
  const visible = (result?.questions ?? []).filter((item) => !onlyNew || !selected.has(item.id))
  const availableOnPage = visible.filter((item) => !selected.has(item.id))
  const page = result?.meta.page && result.meta.page > 0 ? result.meta.page : 1
  const totalPages = result?.meta.total_pages && result.meta.total_pages > 0 ? result.meta.total_pages : 1
  const activeFilters = [
    scopeFilterSummary(locale, scope),
    name.trim() ? { key: "name", label: bank.search, value: name.trim() } : null,
    type !== "all" ? { key: "type", label: bank.type, value: questionTypeLabel(bank, type) } : null,
    subject !== "all" ? { key: "subject", label: bank.subject, value: bank.subjects[subject] } : null,
    grade !== "all" ? { key: "grade", label: bank.grade, value: gradeLabel(bank, grade) } : null,
    difficulty !== "all" ? { key: "difficulty", label: bank.difficulty, value: difficultyLabel(bank, difficulty) } : null,
    onlyNew ? { key: "new", label: copy.addedTitle, value: copy.onlyNew } : null,
  ]

  function clearFilters() {
    setName("")
    setScope("all")
    setType("all")
    setSubject("all")
    setGrade("all")
    setDifficulty("all")
    setOnlyNew(false)
  }

  return (
    <section className="@container min-w-0 rounded-[28px] border border-[#eef3ee] bg-white p-4 shadow-[0_10px_30px_rgba(40,80,40,0.04)] sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-extrabold text-[#1c1c1c]">{copy.picker}</h2>
        <Button variant="outline" size="sm" disabled={questions.isError || availableOnPage.length === 0} onClick={() => onAdd(availableOnPage)}>
          <Plus />{locale === "vi" ? "Thêm câu ở trang này" : "Add questions on this page"}
        </Button>
      </div>
      <div className="mt-4 grid gap-3 @min-[22rem]:grid-cols-2 @min-[33rem]:grid-cols-[minmax(0,1fr)_minmax(8rem,auto)_auto] @min-[33rem]:items-end">
        <div className="relative min-w-0 @min-[22rem]:col-span-2 @min-[33rem]:col-span-1">
          <Search className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-[#b0b7b0]" />
          <input
            value={name}
            placeholder={bank.searchPlaceholder}
            aria-label={bank.search}
            onChange={(event) => setName(event.target.value)}
            className="h-12 w-full rounded-2xl bg-[#f5f6f7] pr-4 pl-11 text-[15px] font-medium text-[#2c2c2c] outline-none placeholder:font-medium placeholder:text-[#b0b7b0]"
          />
        </div>
        <ScopeFilter value={scope} onChange={setScope} />
        <button type="button" aria-pressed={onlyNew} onClick={() => setOnlyNew((value) => !value)} className={onlyNew ? "h-12 shrink-0 rounded-2xl bg-[#e9f8e4] px-4 text-sm font-bold text-[#2f9d32]" : "h-12 shrink-0 rounded-2xl bg-[#f5f6f7] px-4 text-sm font-bold text-[#4b5563]"}>
          {copy.onlyNew}
        </button>
      </div>
      <div className="mt-4 grid gap-3 @min-[15rem]:grid-cols-2 @min-[36rem]:grid-cols-4">
        <QuestionFilterSelect label={bank.type} value={type} onChange={(value) => setType(value)} options={[{ value: "all", label: bank.allTypes }, ...questionTypes.map((item) => ({ value: item, label: questionTypeLabel(bank, item) }))]} />
        <QuestionFilterSelect label={bank.subject} value={subject} onChange={(value) => setSubject(value)} options={[{ value: "all", label: bank.allSubjects }, ...subjectCodes.map((item) => ({ value: item, label: bank.subjects[item] }))]} />
        <QuestionFilterSelect label={bank.grade} value={grade} onChange={(value) => setGrade(value)} options={[{ value: "all", label: bank.allGrades }, ...gradeCodes.map((item) => ({ value: item, label: gradeLabel(bank, item) }))]} />
        <QuestionFilterSelect label={bank.difficulty} value={difficulty} onChange={(value) => setDifficulty(value)} options={[{ value: "all", label: bank.allDifficulties }, ...difficultyCodes.map((item) => ({ value: item, label: difficultyLabel(bank, item) }))]} />
      </div>
      <QuestionFilterSummary className="mt-4" filters={activeFilters} clear={{ label: copy.clear, onClick: clearFilters }} />

      {questions.isError ? (
        <p className="mt-4 rounded-2xl border border-[#ffd5d5] bg-white px-4 py-3 text-sm font-bold text-destructive">
          {translateError(locale, errorCode)}
          {errorCode === "UNAUTHORIZED" ? (
            <> <Link href="/login" className="text-[#3b82f6]">{t.login.title}</Link></>
          ) : null}
        </p>
      ) : questions.isPending ? (
        <p className="mt-4 text-sm font-semibold text-[#8b938c]">{copy.pickerLoading}</p>
      ) : visible.length === 0 ? (
        <p className="mt-4 rounded-2xl bg-[#f7f8f7] px-4 py-8 text-center text-sm font-semibold text-[#8b938c]">{copy.pickerEmpty}</p>
      ) : (
        <ul className="mt-4 flex flex-col gap-3">
          {visible.map((item) => {
            const added = selected.has(item.id)
            return (
              <li key={item.id} className="flex items-start gap-3 rounded-2xl border border-[#eef3ee] px-4 py-3">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap gap-1.5"><ScopeBadge scope={item.scope} /><VerificationBadge status={item.review_status} /></div>
                  <p className="mt-1 wrap-break-word text-sm font-bold text-[#1c1c1c]">{item.content.question}</p>
                  <QuestionMetadata item={item} />
                  {item.type === "matching" ? (
                    <p className="mt-1 line-clamp-2 text-xs font-medium text-[#6b7280]">
                      {matchAnswerText(item.content.left_items, item.content.right_items, item.answer.pairs)}
                    </p>
                  ) : item.type === "ordering" ? (
                    <p className="mt-1 line-clamp-2 text-xs font-medium text-[#6b7280]">
                      {orderAnswerText(item.content.items, item.answer.correct_order)}
                    </p>
                  ) : item.content.options?.length ? (
                    <p className="mt-1 line-clamp-1 text-xs font-medium text-[#6b7280]">{item.content.options.join(" · ")}</p>
                  ) : null}
                </div>
                <Button type="button" size="icon-sm" variant={added ? "outline" : "default"} aria-label={added ? copy.remove : copy.add} disabled={added} onClick={() => onAdd([item])}>
                  <Plus />
                </Button>
              </li>
            )
          })}
        </ul>
      )}
      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="w-full sm:w-40">
          <QuestionFilterSelect label={bank.pageSize} value={String(pageSize)} onChange={(value) => setPageSize(Number(value))} options={pageSizes.map((size) => ({ value: String(size), label: String(size) }))} />
        </div>
        <div className="flex items-center justify-between gap-3 sm:justify-end sm:pb-1">
          <p className="text-sm font-semibold text-[#6b7280]">
            {bank.page.replace("{page}", String(page)).replace("{totalPages}", String(totalPages))}
          </p>
          <div className="flex gap-2">
            <Button type="button" variant="outline" size="icon-sm" aria-label={copy.prev} disabled={page <= 1} onClick={() => setPageIndex(page - 1)}>
              <ChevronLeft />
            </Button>
            <Button type="button" variant="outline" size="icon-sm" aria-label={copy.next} disabled={page >= totalPages} onClick={() => setPageIndex(page + 1)}>
              <ChevronRight />
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}

function sameValue<T, V extends string>(items: T[], pick: (item: T) => V): V | null {
  if (items.length === 0) return null
  const first = pick(items[0])
  return items.every((item) => pick(item) === first) ? first : null
}

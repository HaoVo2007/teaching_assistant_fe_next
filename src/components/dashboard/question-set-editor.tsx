"use client"

import { keepPreviousData, useMutation, useQuery } from "@tanstack/react-query"
import { ArrowDown, ArrowRight, ArrowUp, Check, ChevronDown, ChevronLeft, ChevronRight, Plus, Search, X } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { toast } from "sonner"
import { Button, buttonVariants } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { Textarea } from "@/components/ui/textarea"
import { useDebouncedValue } from "@/hooks/use-debounced-value"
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
import { questionSetCopy } from "@/lib/i18n/question-set-copy"

const pageSizes = [10, 20, 50]

export function QuestionSetEditor({ setId }: { setId: string | null }) {
  const { locale, t } = useLanguage()
  const copy = questionSetCopy[locale]
  const bank = questionBankCopy[locale]
  const router = useRouter()
  const editing = setId !== null
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [selected, setSelected] = useState<Question[]>([])
  const [openIds, setOpenIds] = useState<string[]>([])
  const [ready, setReady] = useState(!editing)

  const detail = useQuery({
    queryKey: ["question-set", setId],
    enabled: editing,
    queryFn: () => {
      const token = getToken()
      if (!token || !setId) throw new ApiRequestError("Unauthorized", "UNAUTHORIZED")
      return questionSetDetail(setId, token)
    },
  })

  useEffect(() => {
    if (!detail.data) return
    setTitle(detail.data.title)
    setDescription(detail.data.description ?? "")
    setSelected(detail.data.questions ?? [])
    setReady(true)
  }, [detail.data])

  const save = useMutation({
    mutationFn: () => {
      const token = getToken()
      if (!token) throw new ApiRequestError("Unauthorized", "UNAUTHORIZED")
      const input = {
        title: title.trim(),
        description,
        questions: selected.map((item) => item.id),
      }
      return editing && setId ? updateQuestionSet(setId, input, token) : createQuestionSet(input, token)
    },
    onSuccess: () => {
      toast.success(editing ? copy.saved : copy.created)
      router.push("/dashboard/question-sets")
    },
    onError: (error) => {
      const code = error instanceof ApiRequestError ? error.code : undefined
      toast.error(translateError(locale, code))
    },
  })

  function submit() {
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

  function addQuestion(question: Question) {
    setSelected((current) => current.some((item) => item.id === question.id) ? current : [...current, question])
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
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.15fr)_minmax(22rem,0.85fr)]">
        <Skeleton className="h-96 rounded-[28px] bg-white" />
        <Skeleton className="h-96 rounded-[28px] bg-white" />
      </div>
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
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Link href="/dashboard/question-sets" className="inline-flex items-center gap-1 text-sm font-bold text-[#2f9d32]">
            <ChevronLeft className="size-4" />
            {copy.back}
          </Link>
          <h1 className="mt-2 text-[32px] leading-none font-extrabold text-[#1c1c1c]">{editing ? copy.editTitle : copy.createTitle}</h1>
          <p className="mt-2 text-sm font-medium text-[#8b938c]">{editing ? copy.editLead : copy.createLead}</p>
        </div>
        <div className="flex gap-3">
          <Link href="/dashboard/question-sets" className={buttonVariants({ variant: "outline" })}>{copy.cancel}</Link>
          <Button type="button" disabled={!ready || save.isPending} onClick={submit}>{copy.save}</Button>
        </div>
      </div>

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.15fr)_minmax(22rem,0.85fr)]">
        <QuestionPicker locale={locale} selectedIds={selected.map((item) => item.id)} onAdd={addQuestion} />

        <section className="flex flex-col gap-4 rounded-[28px] border border-[#eef3ee] bg-white p-5 shadow-[0_10px_30px_rgba(40,80,40,0.04)] xl:sticky xl:top-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="set-title">{copy.name}</Label>
            <Input id="set-title" value={title} placeholder={copy.namePlaceholder} onChange={(event) => setTitle(event.target.value)} />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="set-description">{copy.description}</Label>
            <Textarea id="set-description" value={description} rows={3} placeholder={copy.descriptionPlaceholder} onChange={(event) => setDescription(event.target.value)} />
          </div>
          <div className="flex flex-wrap gap-2">
            {subject ? <span className="inline-flex h-7 items-center rounded-full bg-[#e7f6e4] px-3 text-xs font-bold text-[#3d8f2e]">{bank.subjects[subject]}</span> : null}
            {grade ? <span className="inline-flex h-7 items-center rounded-full bg-[#e7f6ff] px-3 text-xs font-bold text-[#1d7ab5]">{gradeLabel(bank, grade)}</span> : null}
            <span className="inline-flex h-7 items-center rounded-full bg-[#f3e8ff] px-3 text-xs font-bold text-[#7c4dbe]">{copy.questions.replace("{count}", String(selected.length))}</span>
          </div>
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-sm font-extrabold text-[#1c1c1c]">{copy.addedTitle}</h2>
            <Button type="button" variant="outline" size="xs" disabled={selected.length === 0} onClick={clearSelected}>{copy.clearSelected}</Button>
          </div>
          {selected.length === 0 ? (
            <p className="rounded-2xl bg-[#f7f8f7] px-4 py-8 text-center text-sm font-semibold text-[#8b938c]">{copy.addedEmpty}</p>
          ) : (
            <ol className="flex max-h-[32rem] flex-col gap-2 overflow-y-auto">
              {selected.map((item, index) => {
                const open = openIds.includes(item.id)
                return (
                  <li key={item.id} className="rounded-2xl border border-[#eef3ee] px-3 py-3">
                    <div className="flex items-start gap-2">
                      <span className="grid size-7 shrink-0 place-items-center rounded-full bg-[#e9f8e4] text-xs font-extrabold text-[#2f9d32]">{index + 1}</span>
                      <button
                        type="button"
                        className="min-w-0 flex-1 text-left"
                        aria-expanded={open}
                        onClick={() => {
                          setOpenIds((current) => current.includes(item.id) ? current.filter((id) => id !== item.id) : [...current, item.id])
                        }}
                      >
                        <span className="flex items-start gap-2">
                          <span className={open ? "min-w-0 flex-1 text-sm font-bold text-[#1c1c1c]" : "line-clamp-2 min-w-0 flex-1 text-sm font-bold text-[#1c1c1c]"}>{item.content.question}</span>
                        </span>
                        <span className="mt-1 block text-xs font-semibold text-[#8b938c]">
                          {questionTypeLabel(bank, item.type)} · {difficultyLabel(bank, item.difficulty)}
                        </span>
                      </button>
                      <div className="flex shrink-0 gap-1">
                        <Button type="button" variant="ghost" size="icon-xs" aria-label={copy.moveUp} disabled={index === 0} onClick={() => moveQuestion(index, -1)}>
                          <ArrowUp />
                        </Button>
                        <Button type="button" variant="ghost" size="icon-xs" aria-label={copy.moveDown} disabled={index === selected.length - 1} onClick={() => moveQuestion(index, 1)}>
                          <ArrowDown />
                        </Button>
                        <Button type="button" variant="ghost" size="icon-xs" aria-label={copy.remove} onClick={() => removeQuestion(item.id)}>
                          <X />
                        </Button>
                      </div>
                    </div>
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
  onAdd: (question: Question) => void
}) {
  const { t } = useLanguage()
  const copy = questionSetCopy[locale]
  const bank = questionBankCopy[locale]
  const [name, setName] = useState("")
  const [type, setType] = useState<QuestionType | "all">("all")
  const [subject, setSubject] = useState<SubjectCode | "all">("all")
  const [grade, setGrade] = useState<GradeCode | "all">("all")
  const [difficulty, setDifficulty] = useState<DifficultyCode | "all">("all")
  const [onlyNew, setOnlyNew] = useState(false)
  const [pageSize, setPageSize] = useState(10)
  const [pageIndex, setPageIndex] = useState(1)
  const questionName = useDebouncedValue(name, 300)
  const selected = new Set(selectedIds)

  useEffect(() => {
    setPageIndex(1)
  }, [questionName, type, subject, grade, difficulty, pageSize])

  const query: QuestionQuery = {
    page_index: pageIndex,
    page_size: pageSize,
    question_name: questionName,
    question_type: type === "all" ? undefined : type,
    subject: subject === "all" ? undefined : subject,
    grade: grade === "all" ? undefined : grade,
    difficulty: difficulty === "all" ? undefined : difficulty,
    sort_by: "desc_created_at",
  }
  const questions = useQuery({
    queryKey: ["questions", query],
    placeholderData: keepPreviousData,
    queryFn: () => {
      const token = getToken()
      if (!token) throw new ApiRequestError("Unauthorized", "UNAUTHORIZED")
      return listQuestions(query, token)
    },
  })
  const result = questions.data
  const errorCode = questions.error instanceof ApiRequestError ? questions.error.code : undefined
  const visible = (result?.questions ?? []).filter((item) => !onlyNew || !selected.has(item.id))
  const page = result?.meta.page && result.meta.page > 0 ? result.meta.page : 1
  const totalPages = result?.meta.total_pages && result.meta.total_pages > 0 ? result.meta.total_pages : 1
  const activeFilters = [
    name.trim() ? { key: "name", label: bank.search, value: name.trim() } : null,
    type !== "all" ? { key: "type", label: bank.type, value: questionTypeLabel(bank, type) } : null,
    subject !== "all" ? { key: "subject", label: bank.subject, value: bank.subjects[subject] } : null,
    grade !== "all" ? { key: "grade", label: bank.grade, value: gradeLabel(bank, grade) } : null,
    difficulty !== "all" ? { key: "difficulty", label: bank.difficulty, value: difficultyLabel(bank, difficulty) } : null,
    onlyNew ? { key: "new", label: copy.addedTitle, value: copy.onlyNew } : null,
  ].filter((item) => item !== null)

  function clearFilters() {
    setName("")
    setType("all")
    setSubject("all")
    setGrade("all")
    setDifficulty("all")
    setOnlyNew(false)
  }

  return (
    <section className="rounded-[28px] border border-[#eef3ee] bg-white p-5 shadow-[0_10px_30px_rgba(40,80,40,0.04)]">
      <h2 className="text-lg font-extrabold text-[#1c1c1c]">{copy.picker}</h2>
      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative min-w-0 flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-[#b0b7b0]" />
          <input
            value={name}
            placeholder={bank.searchPlaceholder}
            aria-label={bank.search}
            onChange={(event) => setName(event.target.value)}
            className="h-12 w-full rounded-2xl bg-[#f5f6f7] pr-4 pl-11 text-[15px] font-medium text-[#2c2c2c] outline-none placeholder:font-medium placeholder:text-[#b0b7b0]"
          />
        </div>
        <button type="button" onClick={() => setOnlyNew((value) => !value)} className={onlyNew ? "h-12 shrink-0 rounded-2xl bg-[#e9f8e4] px-4 text-sm font-bold text-[#2f9d32]" : "h-12 shrink-0 rounded-2xl bg-[#f5f6f7] px-4 text-sm font-bold text-[#4b5563]"}>
          {copy.onlyNew}
        </button>
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <FilterSelect label={bank.type} value={type} onChange={(value) => setType(value as QuestionType | "all")} options={[{ value: "all", label: bank.allTypes }, ...questionTypes.map((item) => ({ value: item, label: questionTypeLabel(bank, item) }))]} />
        <FilterSelect label={bank.subject} value={subject} onChange={(value) => setSubject(value as SubjectCode | "all")} options={[{ value: "all", label: bank.allSubjects }, ...subjectCodes.map((item) => ({ value: item, label: bank.subjects[item] }))]} />
        <FilterSelect label={bank.grade} value={grade} onChange={(value) => setGrade(value as GradeCode | "all")} options={[{ value: "all", label: bank.allGrades }, ...gradeCodes.map((item) => ({ value: item, label: gradeLabel(bank, item) }))]} />
        <FilterSelect label={bank.difficulty} value={difficulty} onChange={(value) => setDifficulty(value as DifficultyCode | "all")} options={[{ value: "all", label: bank.allDifficulties }, ...difficultyCodes.map((item) => ({ value: item, label: difficultyLabel(bank, item) }))]} />
      </div>
      {activeFilters.length > 0 ? (
        <p className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-semibold text-[#6b7280]">
          {activeFilters.map((item, index) => (
            <span key={item.key}>
              {index > 0 ? <span className="mr-2 text-[#d0d5d0]">·</span> : null}
              <span className="text-[#7d8a78]">{item.label}: </span>
              <span className="font-bold text-[#1c1c1c]">{item.value}</span>
            </span>
          ))}
          <button type="button" onClick={clearFilters} className="inline-flex h-6 items-center gap-1 rounded-full bg-[#ffe8e8] px-2.5 text-xs font-bold text-[#d64545]">
            <X className="size-3.5" />
            {copy.clear}
          </button>
        </p>
      ) : null}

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
                  <p className="text-xs font-bold text-[#8b938c]">
                    {bank.subjects[item.subject]} · {gradeLabel(bank, item.grade)} · {difficultyLabel(bank, item.difficulty)} · {questionTypeLabel(bank, item.type)}
                  </p>
                  <p className="mt-1 text-sm font-bold text-[#1c1c1c]">{item.content.question}</p>
                  {item.type === "matching" ? (
                    <p className="mt-1 line-clamp-2 text-xs font-medium text-[#6b7280]">
                      {matchAnswerText(item.content.left_items, item.content.right_items, item.answer.pairs)}
                    </p>
                  ) : item.content.options?.length ? (
                    <p className="mt-1 line-clamp-1 text-xs font-medium text-[#6b7280]">{item.content.options.join(" · ")}</p>
                  ) : null}
                </div>
                <Button type="button" size="icon-sm" variant={added ? "outline" : "default"} aria-label={added ? copy.remove : copy.add} disabled={added} onClick={() => onAdd(item)}>
                  <Plus />
                </Button>
              </li>
            )
          })}
        </ul>
      )}
      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="w-full sm:w-40">
          <FilterSelect label={bank.pageSize} value={String(pageSize)} onChange={(value) => setPageSize(Number(value))} options={pageSizes.map((size) => ({ value: String(size), label: String(size) }))} />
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

function FilterSelect({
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
    <label className="flex min-w-0 flex-col gap-1.5">
      <span className="text-[13px] font-semibold text-[#8b938c]">{label}</span>
      <Select value={value} items={options} onValueChange={(next) => { if (next) onChange(next) }}>
        <SelectTrigger size="sm" className="w-full normal-case tracking-normal shadow-none" style={{ height: 40, borderColor: "#e8e8e8", background: "#fff", textTransform: "none", fontWeight: 700 }}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>
          ))}
        </SelectContent>
      </Select>
    </label>
  )
}

function sameValue<T, V extends string>(items: T[], pick: (item: T) => V): V | null {
  if (items.length === 0) return null
  const first = pick(items[0])
  return items.every((item) => pick(item) === first) ? first : null
}

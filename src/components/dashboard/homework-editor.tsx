"use client"

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, Plus, Search, X } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { toast } from "sonner"
import { QuestionAnswer } from "@/components/dashboard/homework-questions"
import { QuestionSetPicker } from "./question-set-picker"
import { QuestionFilterSelect, QuestionFilterSummary, useFilterPage } from "@/components/dashboard/question-filters"
import { Button, buttonVariants } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { Textarea } from "@/components/ui/textarea"
import { useDebouncedValue } from "@/hooks/use-debounced-value"
import { type ScopeSelection } from "@/lib/api/question-scope"
import { QuestionMetadata, ScopeBadge, ScopeFilter, VerificationBadge, scopeFilterSummary } from "./question-scope"
import { getToken } from "@/lib/api/auth"
import { listClasses } from "@/lib/api/class"
import { ApiRequestError } from "@/lib/api/errors"
import { createHomework, homeworkDetail, updateHomework } from "@/lib/api/homework"
import { difficultyCodes, gradeCodes, listQuestions, questionTypes, subjectCodes, type DifficultyCode, type GradeCode, type Question, type QuestionQuery, type QuestionType, type SubjectCode } from "@/lib/api/question"
import { questionSetDetail } from "@/lib/api/question-set"
import { translateError } from "@/lib/i18n/dictionaries"
import { homeworkCopy } from "@/lib/i18n/homework-copy"
import { useLanguage } from "@/lib/i18n/language"
import { difficultyLabel, gradeLabel, questionBankCopy, questionTypeLabel } from "@/lib/i18n/question-bank-copy"

const questionPageSizes = [10, 20, 50]

export function HomeworkEditor({ homeworkId }: { homeworkId?: string }) {
  const { locale, t } = useLanguage()
  const copy = homeworkCopy[locale]
  const bank = questionBankCopy[locale]
  const router = useRouter()
  const queryClient = useQueryClient()
  const editing = Boolean(homeworkId)
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [isPublic, setIsPublic] = useState(false)
  const [classId, setClassId] = useState("")
  const [dueDate, setDueDate] = useState("")
  const [selected, setSelected] = useState<Question[]>([])
  const [openIds, setOpenIds] = useState<string[]>([])
  const [source, setSource] = useState<"questions" | "sets">("questions")
  const [loadedId, setLoadedId] = useState<string>()
  const ready = !homeworkId || loadedId === homeworkId

  const detail = useQuery({
    queryKey: ["homework", homeworkId],
    enabled: editing,
    refetchOnMount: "always",
    queryFn: () => {
      const token = getToken()
      if (!token || !homeworkId) throw new ApiRequestError("Unauthorized", "UNAUTHORIZED")
      return homeworkDetail(homeworkId, token)
    },
  })

  if (editing && !ready && detail.isFetchedAfterMount && detail.isSuccess && !detail.isFetching) {
    setLoadedId(homeworkId)
    setTitle(detail.data.title)
    setDescription(detail.data.description ?? "")
    setIsPublic(detail.data.is_public)
    setClassId(detail.data.class_id)
    setDueDate(detail.data.due_date || "")
    setSelected(detail.data.questions ?? [])
  }

  const classes = useQuery({
    queryKey: ["classes", "homework-create"],
    queryFn: () => {
      const token = getToken()
      if (!token) throw new ApiRequestError("Unauthorized", "UNAUTHORIZED")
      return listClasses({ page_index: 1, page_size: 100 }, token)
    },
  })

  const save = useMutation({
    mutationFn: async () => {
      const token = getToken()
      if (!token) throw new ApiRequestError("Unauthorized", "UNAUTHORIZED")
      if (!homeworkId) {
        await createHomework({
          title,
          description,
          is_public: isPublic,
          class_id: classId,
          question_ids: selected.map((item) => item.id),
          due_date: dueDate || null,
        }, token)
        return "created" as const
      }
      if (!detail.data) throw new ApiRequestError("Not found", "HOMEWORK_NOT_FOUND")
      await updateHomework(homeworkId, {
        class_id: isPublic ? "" : classId,
        title: title.trim(),
        description: description.trim(),
        question_ids: selected.map((item) => item.id),
        due_date: dueDate.trim(),
      }, token)
      return "saved" as const
    },
    onSuccess: async (result) => {
      await queryClient.invalidateQueries({ queryKey: ["homeworks"] })
      if (homeworkId) await queryClient.invalidateQueries({ queryKey: ["homework", homeworkId] })
      toast.success(result === "created" ? copy.created : copy.saved)
      router.push(isPublic ? "/dashboard/homeworks?scope=public" : "/dashboard/homeworks?scope=class")
    },
    onError: (error) => {
      const code = error instanceof ApiRequestError ? error.code : undefined
      if (code === "HOMEWORK_IN_USE") {
        void queryClient.invalidateQueries({ queryKey: ["homeworks"] })
        if (homeworkId) void queryClient.invalidateQueries({ queryKey: ["homework", homeworkId] })
      }
      toast.error(translateError(locale, code))
    },
  })

  const addSet = useMutation({
    mutationFn: (setId: string) => {
      const token = getToken()
      if (!token) throw new ApiRequestError("Unauthorized", "UNAUTHORIZED")
      return questionSetDetail(setId, token)
    },
    onSuccess: (detail) => {
      const incoming = detail.questions ?? []
      const known = new Set(selected.map((item) => item.id))
      const extra = incoming.filter((item) => {
        if (known.has(item.id)) return false
        known.add(item.id)
        return true
      })
      if (extra.length === 0) {
        toast.message(copy.skippedAll)
        return
      }
      setSelected((current) => {
        const currentIds = new Set(current.map((item) => item.id))
        return [...current, ...extra.filter((item) => !currentIds.has(item.id))]
      })
      toast.success(copy.addedFromSet.replace("{count}", String(extra.length)))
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
    if (!isPublic && !classId) {
      toast.error(translateError(locale, "REQUIRED_CLASS_ID"))
      return
    }
    if (selected.length === 0) {
      toast.error(translateError(locale, "REQUIRED_QUESTIONS"))
      return
    }
    save.mutate()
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

  const classOptions = (classes.data?.classes ?? []).map((item) => ({ value: item.id, label: item.name }))
  const errorCode = detail.error instanceof ApiRequestError ? detail.error.code : undefined

  if (editing && !ready && !detail.isError) {
    return <Skeleton className="h-[32rem] rounded-[28px] bg-white" />
  }
  if (editing && detail.isError) {
    return (
      <p className="rounded-2xl border border-[#ffd5d5] bg-white px-5 py-4 font-bold text-destructive">
        {translateError(locale, errorCode)}
        {errorCode === "UNAUTHORIZED" ? <> <Link href="/login" className="text-[#3b82f6]">{t.login.title}</Link></> : null}
      </p>
    )
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <Link href="/dashboard/homeworks" className="inline-flex items-center gap-1 text-sm font-bold text-[#2f9d32]">
            <ChevronLeft className="size-4" />
            {copy.back}
          </Link>
          <h1 className="mt-3 text-[32px] leading-none font-extrabold text-[#1c1c1c]">{editing ? copy.editTitle : copy.createTitle}</h1>
          <p className="mt-2 text-sm font-medium text-[#8b938c]">{editing ? copy.editLead : copy.createLead}</p>
        </div>
        <div className="flex gap-3">
          <Link href="/dashboard/homeworks" className={buttonVariants({ variant: "outline" })}>{copy.cancel}</Link>
          <Button type="button" disabled={save.isPending} onClick={submit}>{copy.save}</Button>
        </div>
      </div>

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.15fr)_minmax(22rem,0.85fr)]">
        <section className="rounded-[28px] border border-[#eef3ee] bg-white p-5 shadow-[0_10px_30px_rgba(40,80,40,0.04)]">
          <div className="grid grid-cols-2 gap-2">
            <button type="button" onClick={() => setSource("questions")} className={source === "questions" ? "h-11 rounded-xl bg-[#e9f8e4] text-sm font-bold text-[#2f9d32]" : "h-11 rounded-xl bg-[#f5f6f7] text-sm font-bold text-[#4b5563]"}>
              {copy.sourceQuestions}
            </button>
            <button type="button" onClick={() => setSource("sets")} className={source === "sets" ? "h-11 rounded-xl bg-[#e9f8e4] text-sm font-bold text-[#2f9d32]" : "h-11 rounded-xl bg-[#f5f6f7] text-sm font-bold text-[#4b5563]"}>
              {copy.sourceSets}
            </button>
          </div>
          {source === "questions" ? (
            <QuestionSource
              locale={locale}
              selectedIds={selected.map((item) => item.id)}
              canClear={selected.length > 0}
              onClear={() => { setSelected([]); setOpenIds([]) }}
              onAdd={(question) => setSelected((current) => current.some((item) => item.id === question.id) ? current : [...current, question])}
            />
          ) : (
            <QuestionSetPicker pending={addSet.isPending} onAdd={(id) => addSet.mutate(id)} />
          )}
        </section>

        <section className="flex flex-col gap-4 rounded-[28px] border border-[#eef3ee] bg-white p-5 shadow-[0_10px_30px_rgba(40,80,40,0.04)] xl:sticky xl:top-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="homework-title">{copy.name}</Label>
            <Input id="homework-title" value={title} placeholder={copy.namePlaceholder} onChange={(event) => setTitle(event.target.value)} />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="homework-description">{copy.description}</Label>
            <Textarea id="homework-description" value={description} rows={3} placeholder={copy.descriptionPlaceholder} onChange={(event) => setDescription(event.target.value)} />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button type="button" disabled={editing} onClick={() => { if (!editing) setIsPublic(false) }} className={!isPublic ? "h-11 rounded-xl bg-[#e9f8e4] text-sm font-bold text-[#2f9d32]" : "h-11 rounded-xl bg-[#f5f6f7] text-sm font-bold text-[#4b5563]"}>
              {copy.classWork}
            </button>
            <button type="button" disabled={editing} onClick={() => { if (!editing) setIsPublic(true) }} className={isPublic ? "h-11 rounded-xl bg-[#e7f6ff] text-sm font-bold text-[#1d7ab5]" : "h-11 rounded-xl bg-[#f5f6f7] text-sm font-bold text-[#4b5563]"}>
              {copy.publicLabel}
            </button>
          </div>
          {editing ? <p className="text-xs font-medium text-[#8b938c]">{copy.audienceFixed}</p> : null}
          {isPublic ? null : classes.isPending ? (
            <p className="text-sm font-semibold text-[#8b938c]">{copy.loading}</p>
          ) : classes.isError ? (
            <p className="text-sm font-bold text-destructive">{translateError(locale, classes.error instanceof ApiRequestError ? classes.error.code : undefined)} {classes.error instanceof ApiRequestError && classes.error.code === "UNAUTHORIZED" ? <Link href="/login" className="text-[#3b82f6]">{t.login.title}</Link> : null}</p>
          ) : classOptions.length === 0 ? (
            <p className="text-sm font-semibold text-[#8b938c]">{copy.noClass}</p>
          ) : (
            <label className="flex flex-col gap-1.5">
              <span className="text-[13px] font-semibold text-[#8b938c]">{copy.classLabel}</span>
              <Select value={classId} items={classOptions} onValueChange={(value) => { if (value) setClassId(value) }}>
                <SelectTrigger className="w-full normal-case tracking-normal" aria-label={copy.classLabel} style={{ height: 44, borderColor: "#e8e8e8", textTransform: "none", fontWeight: 700 }}>
                  <SelectValue placeholder={copy.chooseClass} />
                </SelectTrigger>
                <SelectContent>
                  {classOptions.map((item) => <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </label>
          )}
          <label className="flex flex-col gap-1.5">
            <span className="text-[13px] font-semibold text-[#8b938c]">{copy.dueDate}</span>
            <input type="date" value={dueDate} onChange={(event) => setDueDate(event.target.value)} className="h-11 rounded-xl border border-[#e8e8e8] bg-white px-3 text-sm font-bold text-[#1c1c1c]" />
            <span className="text-xs font-medium text-[#8b938c]">{copy.dueHint}</span>
          </label>
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-sm font-extrabold text-[#1c1c1c]">{copy.addedTitle}</h2>
            <Button type="button" variant="outline" size="xs" disabled={selected.length === 0} onClick={() => { setSelected([]); setOpenIds([]) }}>{copy.clearSelected}</Button>
          </div>
          {selected.length === 0 ? (
            <p className="rounded-2xl bg-[#f7f8f7] px-4 py-8 text-center text-sm font-semibold text-[#8b938c]">{copy.addedEmpty}</p>
          ) : (
            <ol className="flex max-h-[28rem] flex-col gap-2 overflow-y-auto">
              {selected.map((item, index) => {
                const open = openIds.includes(item.id)
                return (
                  <li key={`${item.id}-${index}`} className="rounded-2xl border border-[#eef3ee] px-3 py-3">
                    <div className="flex items-start gap-2">
                      <span className="grid size-7 shrink-0 place-items-center rounded-full bg-[#e9f8e4] text-xs font-extrabold text-[#2f9d32]">{index + 1}</span>
                      <button
                        type="button"
                        className="min-w-0 flex-1 text-left"
                        aria-expanded={open}
                        onClick={() => setOpenIds((current) => current.includes(item.id) ? current.filter((id) => id !== item.id) : [...current, item.id])}
                      >
                        <span className="flex items-start gap-2">
                          <span className="min-w-0 flex-1 text-sm font-bold text-[#1c1c1c]">{item.content.question}</span>
                        </span>
                        <span className="mt-1 block text-xs font-semibold text-[#8b938c]">{questionTypeLabel(bank, item.type)}</span>
                      </button>
                      <div className="flex shrink-0 gap-1">
                        <Button type="button" variant="ghost" size="icon-xs" aria-label={copy.moveUp} disabled={index === 0} onClick={() => moveQuestion(index, -1)}><ArrowUp /></Button>
                        <Button type="button" variant="ghost" size="icon-xs" aria-label={copy.moveDown} disabled={index === selected.length - 1} onClick={() => moveQuestion(index, 1)}><ArrowDown /></Button>
                        <Button type="button" variant="ghost" size="icon-xs" aria-label={copy.remove} onClick={() => setSelected((current) => current.filter((_, itemIndex) => itemIndex !== index))}><X /></Button>
                      </div>
                    </div>
                    {open ? <QuestionAnswer item={item} bank={bank} /> : null}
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

function QuestionSource({
  locale,
  selectedIds,
  canClear,
  onClear,
  onAdd,
}: {
  locale: "vi" | "en"
  selectedIds: string[]
  canClear: boolean
  onClear: () => void
  onAdd: (question: Question) => void
}) {
  const { t } = useLanguage()
  const copy = homeworkCopy[locale]
  const bank = questionBankCopy[locale]
  const [name, setName] = useState("")
  const [scope, setScope] = useState<ScopeSelection>("all")
  const [type, setType] = useState<QuestionType | "all">("all")
  const [subject, setSubject] = useState<SubjectCode | "all">("all")
  const [grade, setGrade] = useState<GradeCode | "all">("all")
  const [difficulty, setDifficulty] = useState<DifficultyCode | "all">("all")
  const [pageSize, setPageSize] = useState(10)
  const questionName = useDebouncedValue(name, 300)
  const selected = new Set(selectedIds)
  const [pageIndex, setPageIndex] = useFilterPage([scope, questionName, type, subject, grade, difficulty, pageSize])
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
  const activeFilters = [
    scopeFilterSummary(locale, scope),
    name.trim() ? { key: "name", label: bank.search, value: name.trim() } : null,
    type !== "all" ? { key: "type", label: bank.type, value: questionTypeLabel(bank, type) } : null,
    subject !== "all" ? { key: "subject", label: bank.subject, value: bank.subjects[subject] } : null,
    grade !== "all" ? { key: "grade", label: bank.grade, value: gradeLabel(bank, grade) } : null,
    difficulty !== "all" ? { key: "difficulty", label: bank.difficulty, value: difficultyLabel(bank, difficulty) } : null,
  ]

  function clearFilters() {
    setName("")
    setScope("all")
    setType("all")
    setSubject("all")
    setGrade("all")
    setDifficulty("all")
  }
  const questions = useQuery({
    queryKey: ["questions", "homework-picker", query],
    queryFn: () => {
      const token = getToken()
      if (!token) throw new ApiRequestError("Unauthorized", "UNAUTHORIZED")
      return listQuestions(query, token)
    },
  })
  const result = questions.data
  const errorCode = questions.error instanceof ApiRequestError ? questions.error.code : undefined
  const page = result?.meta.page && result.meta.page > 0 ? result.meta.page : 1
  const totalPages = result?.meta.total_pages && result.meta.total_pages > 0 ? result.meta.total_pages : 1
  return (
    <div className="mt-4">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-extrabold text-[#1c1c1c]">{copy.picker}</h2>
        <Button type="button" variant="outline" size="xs" disabled={!canClear} onClick={onClear}>{copy.clearSelected}</Button>
      </div>
      <div className="relative mt-3">
        <Search className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-[#b0b7b0]" />
        <input value={name} placeholder={bank.searchPlaceholder} aria-label={bank.search} onChange={(event) => setName(event.target.value)} className="h-12 w-full rounded-2xl bg-[#f5f6f7] pr-4 pl-11 text-[15px] font-medium outline-none" />
      </div>
      <div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        <ScopeFilter value={scope} onChange={setScope} />
        <QuestionFilterSelect label={bank.type} value={type} options={[{ value: "all", label: bank.allTypes }, ...questionTypes.map((item) => ({ value: item, label: questionTypeLabel(bank, item) }))]} onChange={setType} />
        <QuestionFilterSelect label={bank.subject} value={subject} options={[{ value: "all", label: bank.allSubjects }, ...subjectCodes.map((item) => ({ value: item, label: bank.subjects[item] }))]} onChange={setSubject} />
        <QuestionFilterSelect label={bank.grade} value={grade} options={[{ value: "all", label: bank.allGrades }, ...gradeCodes.map((item) => ({ value: item, label: gradeLabel(bank, item) }))]} onChange={setGrade} />
        <QuestionFilterSelect label={bank.difficulty} value={difficulty} options={[{ value: "all", label: bank.allDifficulties }, ...difficultyCodes.map((item) => ({ value: item, label: difficultyLabel(bank, item) }))]} onChange={setDifficulty} />
      </div>
      <QuestionFilterSummary className="mt-4" filters={activeFilters} clear={{ label: bank.clear, onClick: clearFilters }} />
      {questions.isError ? (
        <p className="mt-4 text-sm font-bold text-destructive">{translateError(locale, errorCode)} {errorCode === "UNAUTHORIZED" ? <Link href="/login" className="text-[#3b82f6]">{t.login.title}</Link> : null}</p>
      ) : questions.isPending ? (
        <p className="mt-4 text-sm font-semibold text-[#8b938c]">{copy.pickerLoading}</p>
      ) : (result?.questions.length ?? 0) === 0 ? (
        <p className="mt-4 rounded-2xl bg-[#f7f8f7] px-4 py-8 text-center text-sm font-semibold text-[#8b938c]">{copy.pickerEmpty}</p>
      ) : (
        <ul className="mt-4 flex flex-col gap-3">
          {result?.questions.map((item) => {
            const added = selected.has(item.id)
            return (
              <li key={item.id} className="flex items-start gap-3 rounded-2xl border border-[#eef3ee] px-4 py-3">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap gap-1.5"><ScopeBadge scope={item.scope} /><VerificationBadge status={item.review_status} /></div>
                  <QuestionMetadata item={item} />
                  <p className="mt-1 text-sm font-bold text-[#1c1c1c]">{item.content.question}</p>
                </div>
                <Button type="button" size="icon-sm" variant={added ? "outline" : "default"} aria-label={copy.add} disabled={added} onClick={() => onAdd(item)}>
                  <Plus />
                </Button>
              </li>
            )
          })}
        </ul>
      )}
      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="w-full sm:w-40">
          <QuestionFilterSelect label={bank.pageSize} value={String(pageSize)} options={questionPageSizes.map((size) => ({ value: String(size), label: String(size) }))} onChange={(value) => setPageSize(Number(value))} />
        </div>
        <div className="flex items-center justify-between gap-3 sm:justify-end sm:pb-1">
          <p className="text-sm font-semibold text-[#6b7280]">
            {bank.page.replace("{page}", String(page)).replace("{totalPages}", String(totalPages))}
          </p>
          <div className="flex gap-2">
            <Button type="button" variant="outline" size="icon-sm" aria-label={copy.prev} disabled={page <= 1} onClick={() => setPageIndex(page - 1)}><ChevronLeft /></Button>
            <Button type="button" variant="outline" size="icon-sm" aria-label={copy.nextPage} disabled={page >= totalPages} onClick={() => setPageIndex(page + 1)}><ChevronRight /></Button>
          </div>
        </div>
      </div>
    </div>
  )
}

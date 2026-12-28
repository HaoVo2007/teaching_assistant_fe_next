"use client"

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  BarChart3,
  CalendarDays,
  Download,
  Eye,
  FileSpreadsheet,
  FolderPlus,
  MoreVertical,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
  Upload,
} from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { useEffect, useRef, useState } from "react"
import { toast } from "sonner"
import { QuestionAi } from "@/components/dashboard/question-ai"
import { QuestionFilterSearch, QuestionFilterSelect, QuestionFilterSummary, useFilterPage } from "@/components/dashboard/question-filters"
import { QuestionEditor } from "@/components/dashboard/question-editor"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Skeleton } from "@/components/ui/skeleton"
import { useDebouncedValue } from "@/hooks/use-debounced-value"
import { canManageQuestion, canManageQuestionSet, type ScopeSelection } from "@/lib/api/question-scope"
import { questionSetDetail, updateQuestionSet } from "@/lib/api/question-set"
import { QuestionSetPicker } from "./question-set-picker"
import { questionSetCopy } from "@/lib/i18n/question-set-copy"
import { QuestionMetadata, ScopeBadge, ScopeFilter, VerificationBadge, scopeFilterSummary } from "./question-scope"
import { getToken } from "@/lib/api/auth"
import { ApiRequestError } from "@/lib/api/errors"
import {
  deleteQuestion,
  deleteQuestions,
  exportQuestionsFile,
  getImportJob,
  importFileError,
  importQuestionsFile,
  difficultyCodes,
  gradeCodes,
  listQuestions,
  type CreatedAtSort,
  questionTypes,
  subjectCodes,
  type DifficultyCode,
  type GradeCode,
  type ImportJob,
  type Question,
  type QuestionQuery,
  type QuestionType,
  type SubjectCode,
} from "@/lib/api/question"
import { translateError } from "@/lib/i18n/dictionaries"
import {
  difficultyLabel,
  gradeLabel,
  questionBankCopy,
  questionTypeLabel,
  type QuestionBankCopy,
} from "@/lib/i18n/question-bank-copy"
import { matchAnswerText } from "@/components/dashboard/matching-fields"
import { orderAnswerText } from "@/lib/ordering"
import { useLanguage } from "@/lib/i18n/language"

const pageSizes = [10, 20, 50]
const optionLetters = ["A", "B", "C", "D", "E", "F"]

const subjectBadge: Record<SubjectCode, string> = {
  vietnamese: "bg-[#e7f1ff] text-[#3b6fd8]",
  mathematics: "bg-[#e7f6e4] text-[#3d8f2e]",
  ethics: "bg-[#ffe8e8] text-[#d64545]",
  english: "bg-[#e7f6ff] text-[#1d7ab5]",
  nature_and_society: "bg-[#f3e8ff] text-[#7c4dbe]",
  history_and_geography: "bg-[#e7f6ff] text-[#1d7ab5]",
  science: "bg-[#e5f8f2] text-[#0f8a62]",
  informatics: "bg-[#eef2ff] text-[#4f46e5]",
  technology: "bg-[#fff4e5] text-[#c2410c]",
  physical_education: "bg-[#e7f6e4] text-[#3d8f2e]",
  music: "bg-[#fde8f3] text-[#be185d]",
  art: "bg-[#fff4e5] text-[#c2410c]",
  experiential_activities: "bg-[#f3e8ff] text-[#7c4dbe]",
}

export function QuestionBank() {
  const { locale, t } = useLanguage()
  const copy = questionBankCopy[locale]
  const queryClient = useQueryClient()
  const [name, setName] = useState("")
  const [scope, setScope] = useState<ScopeSelection>("all")
  const [type, setType] = useState<QuestionType | "all">("all")
  const [subject, setSubject] = useState<SubjectCode | "all">("all")
  const [grade, setGrade] = useState<GradeCode | "all">("all")
  const [difficulty, setDifficulty] = useState<DifficultyCode | "all">("all")
  const [pageSize, setPageSize] = useState(20)
  const [sortBy, setSortBy] = useState<CreatedAtSort>("desc_created_at")
  const questionName = useDebouncedValue(name, 300)
  const [editor, setEditor] = useState<null | { mode: "create" } | { mode: "edit"; id: string }>(null)
  const [aiOpen, setAiOpen] = useState(false)
  const [pendingDelete, setPendingDelete] = useState<Question | null>(null)
  const [selected, setSelected] = useState<Question[]>([])
  const [attach, setAttach] = useState<string[]>([])
  const selectedIds = selected.map((item) => item.id)
  const deletable = selected.filter((item) => canManageQuestion(item, getToken()))
  const [pendingBatch, setPendingBatch] = useState(false)
  const [importJobId, setImportJobId] = useState<string | null>(null)
  const [importFileName, setImportFileName] = useState("")
  const fileInputRef = useRef<HTMLInputElement>(null)
  const settledImportId = useRef<string | null>(null)

  const [pageIndex, setPageIndex] = useFilterPage([scope, questionName, type, subject, grade, difficulty, pageSize, sortBy])

  const query: QuestionQuery = {
    page_index: pageIndex,
    page_size: pageSize,
    question_name: questionName,
    scope: scope === "all" ? undefined : scope,
    question_type: type === "all" ? undefined : type,
    subject: subject === "all" ? undefined : subject,
    grade: grade === "all" ? undefined : grade,
    difficulty: difficulty === "all" ? undefined : difficulty,
    sort_by: sortBy,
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

  function refreshQuestions() {
    setEditor(null)
    void queryClient.invalidateQueries({ queryKey: ["questions"] })
    void queryClient.invalidateQueries({ queryKey: ["question"] })
    void queryClient.invalidateQueries({ queryKey: ["question-summary"] })
  }

  const removeOne = useMutation({
    mutationFn: (item: Question) => {
      const token = getToken()
      if (!token) throw new ApiRequestError("Unauthorized", "UNAUTHORIZED")
      if (!canManageQuestion(item, token)) throw new ApiRequestError("Forbidden", "QUESTION_FORBIDDEN")
      return deleteQuestion(item.id, token)
    },
    onSuccess: (_data, deleted) => {
      setSelected((current) => current.filter((item) => item.id !== deleted.id))
      toast.success(copy.deleted)
      refreshQuestions()
    },
    onError: (error) => {
      const code = error instanceof ApiRequestError ? error.code : undefined
      toast.error(translateError(locale, code))
    },
  })
  const deleteCode = removeOne.error instanceof ApiRequestError ? removeOne.error.code : undefined
  const importJob = useQuery({
    queryKey: ["question-import", importJobId],
    enabled: importJobId !== null,
    refetchInterval: (query) => {
      const status = query.state.data?.status
      if (!status || status === "done" || status === "failed" || query.state.error) return false
      return 1500
    },
    refetchIntervalInBackground: true,
    queryFn: () => {
      const token = getToken()
      if (!token || !importJobId) throw new ApiRequestError("Unauthorized", "UNAUTHORIZED")
      return getImportJob(importJobId, token)
    },
  })
  const activeImport = importJob.data ?? null
  const importBusy = activeImport?.status === "queued" || activeImport?.status === "running" || (importJob.isPending && importJobId !== null)

  useEffect(() => {
    const job = importJob.data
    if (!job || (job.status !== "done" && job.status !== "failed")) return
    if (settledImportId.current === job.id) return
    settledImportId.current = job.id
    if (job.status === "done") {
      toast.success(copy.importDone)
      void queryClient.invalidateQueries({ queryKey: ["questions"] })
      void queryClient.invalidateQueries({ queryKey: ["question"] })
      return
    }
    toast.error(copy.importFailed)
  }, [importJob.data, copy.importDone, copy.importFailed, queryClient])

  const exportFile = useMutation({
    mutationFn: () => {
      const token = getToken()
      if (!token) throw new ApiRequestError("Unauthorized", "UNAUTHORIZED")
      return exportQuestionsFile(token)
    },
    onSuccess: ({ blob, filename }) => {
      const url = URL.createObjectURL(blob)
      const link = document.createElement("a")
      link.href = url
      link.download = filename
      link.click()
      URL.revokeObjectURL(url)
      toast.success(copy.exported)
    },
    onError: (error) => {
      const code = error instanceof ApiRequestError ? error.code : undefined
      toast.error(translateError(locale, code))
    },
  })

  const importFile = useMutation({
    mutationFn: (file: File) => {
      const token = getToken()
      if (!token) throw new ApiRequestError("Unauthorized", "UNAUTHORIZED")
      return importQuestionsFile(file, token)
    },
    onSuccess: (job, file) => {
      queryClient.setQueryData(["question-import", job.id], job)
      setImportFileName(file.name)
      setImportJobId(job.id)
    },
    onError: (error) => {
      const code = error instanceof ApiRequestError ? error.code : undefined
      toast.error(translateError(locale, code))
    },
  })

  function chooseImport(file: File | undefined) {
    if (!file) return
    const code = importFileError(file)
    if (code) {
      toast.error(translateError(locale, code))
      return
    }
    importFile.mutate(file)
  }
  const removeMany = useMutation({
    mutationFn: (items: Question[]) => {
      const token = getToken()
      if (!token) throw new ApiRequestError("Unauthorized", "UNAUTHORIZED")
      if (items.length === 0 || items.some((item) => !canManageQuestion(item, token))) {
        throw new ApiRequestError("Forbidden", "QUESTION_FORBIDDEN")
      }
      return deleteQuestions(items.map((item) => item.id), token)
    },
    onSuccess: (_data, items) => {
      const deleted = new Set(items.map((item) => item.id))
      toast.success(copy.deletedMany.replace("{count}", String(deleted.size)))
      setSelected((current) => current.filter((item) => !deleted.has(item.id)))
      setPendingBatch(false)
      refreshQuestions()
    },
    onError: (error) => {
      const code = error instanceof ApiRequestError ? error.code : undefined
      toast.error(translateError(locale, code))
    },
  })
  const attachToSet = useMutation({
    mutationFn: async (id: string) => {
      const token = getToken()
      if (!token) throw new ApiRequestError("Unauthorized", "UNAUTHORIZED")
      const target = await questionSetDetail(id, token)
      if (!canManageQuestionSet(target)) throw new ApiRequestError("Forbidden", "QUESTION_SET_FORBIDDEN")
      const existing = (target.questions ?? []).map((item) => item.id)
      const questions = [...new Set([...existing, ...attach])]
      if (questions.length === existing.length) return false
      await updateQuestionSet(id, { title: target.title, description: target.description ?? "", questions }, token)
      return true
    },
    onSuccess: (added) => {
      setAttach([])
      if (added) {
        toast.success(questionSetCopy[locale].saved)
        void queryClient.invalidateQueries({ queryKey: ["question-set"] })
        void queryClient.invalidateQueries({ queryKey: ["question-sets"] })
        void queryClient.invalidateQueries({ queryKey: ["question-summary"] })
      } else {
        toast.message(locale === "vi" ? "Các câu đã có trong bộ." : "These questions are already in the set.")
      }
    },
    onError: (error) => toast.error(translateError(locale, error instanceof ApiRequestError ? error.code : undefined)),
  })
  const pageIds = result?.questions.map((item) => item.id) ?? []
  const allPageSelected = pageIds.length > 0 && pageIds.every((id) => selectedIds.includes(id))
  const activeFilters = [
    scopeFilterSummary(locale, scope),
    name.trim() ? { key: "name", label: copy.search, value: name.trim() } : null,
    type !== "all" ? { key: "type", label: copy.type, value: questionTypeLabel(copy, type) } : null,
    subject !== "all" ? { key: "subject", label: copy.subject, value: copy.subjects[subject] } : null,
    grade !== "all" ? { key: "grade", label: copy.grade, value: gradeLabel(copy, grade) } : null,
    difficulty !== "all" ? { key: "difficulty", label: copy.difficulty, value: difficultyLabel(copy, difficulty) } : null,
  ]

  function clearFilters() {
    setName("")
    setScope("all")
    setType("all")
    setSubject("all")
    setGrade("all")
    setDifficulty("all")
  }
  const pageText = result
    ? copy.page
        .replace("{page}", String(result.meta.page > 0 ? result.meta.page : 1))
        .replace("{totalPages}", String(result.meta.total_pages > 0 ? result.meta.total_pages : 1))
    : null

  return (
    <div className="flex flex-col gap-5">
      <header className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex items-center gap-4">
          <Image src="/education-icons/headers/questions.webp" alt="" width={128} height={128} className="size-28 object-contain" />
          <div>
            <h1 className="text-[32px] leading-none font-extrabold text-[#1c1c1c]">{t.dashboard.bankTitle}</h1>
            <p className="mt-2 text-sm font-medium text-[#8b938c]">{copy.lead}</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button type="button" variant="secondary" onClick={() => setAiOpen(true)}>
            <Sparkles />
            {copy.createWithAi}
          </Button>
          <Button type="button" onClick={() => setEditor({ mode: "create" })}>
            <Plus />
            {copy.createQuestion}
          </Button>
          {selectedIds.length > 0 && <Button type="button" variant="outline" onClick={() => setAttach(selectedIds)}>
            <FolderPlus />{copy.attachSet} ({selectedIds.length})
          </Button>}
          <Button
            type="button"
            variant="destructive"
            disabled={deletable.length === 0}
            onClick={() => setPendingBatch(true)}
          >
            <Trash2 />
            {copy.deleteSelected.replace("{count}", String(deletable.length))}
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger render={<Button type="button" variant="outline" />}>
              <FileSpreadsheet />
              {copy.fileActions}
              <ChevronDown />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" style={{ minWidth: "14rem" }}>
              <DropdownMenuItem
                disabled={importBusy || importFile.isPending}
                style={{ paddingBlock: 8, paddingInline: 10 }}
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload />
                {copy.importExcel}
              </DropdownMenuItem>
              <DropdownMenuItem
                disabled={exportFile.isPending}
                style={{ paddingBlock: 8, paddingInline: 10 }}
                onClick={() => exportFile.mutate()}
              >
                <Download />
                {copy.exportExcel}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <input
            ref={fileInputRef}
            type="file"
            accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
            className="hidden"
            onChange={(event) => {
              const file = event.target.files?.[0]
              event.target.value = ""
              chooseImport(file)
            }}
          />
        </div>
      </header>

      {importJobId && activeImport ? (
        <ImportProgress
          job={activeImport}
          fileName={importFileName}
          copy={copy}
          onDismiss={activeImport.status === "done" || activeImport.status === "failed" ? () => setImportJobId(null) : undefined}
        />
      ) : null}

      <section className="rounded-[28px] border border-[#eef3ee] bg-white p-5 shadow-[0_10px_30px_rgba(40,80,40,0.04)]">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <QuestionFilterSearch
            id="question-name"
            className="flex-1"
            value={name}
            placeholder={copy.searchPlaceholder}
            aria-label={copy.search}
            onChange={(event) => setName(event.target.value)}
          />
          <QuestionFilterSelect
            inline
            label={copy.sort}
            value={sortBy}
            onChange={setSortBy}
            options={[
              { value: "desc_created_at", label: copy.newest },
              { value: "asc_created_at", label: copy.oldest },
            ]}
          />
        </div>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          <ScopeFilter value={scope} onChange={setScope} />
          <QuestionFilterSelect
            label={copy.type}
            value={type}
            onChange={(value) => setType(value)}
            options={[
              { value: "all", label: copy.allTypes },
              ...questionTypes.map((item) => ({ value: item, label: questionTypeLabel(copy, item) })),
            ]}
          />
          <QuestionFilterSelect
            label={copy.subject}
            value={subject}
            onChange={(value) => setSubject(value)}
            options={[
              { value: "all", label: copy.allSubjects },
              ...subjectCodes.map((item) => ({ value: item, label: copy.subjects[item] })),
            ]}
          />
          <QuestionFilterSelect
            label={copy.grade}
            value={grade}
            onChange={(value) => setGrade(value)}
            options={[
              { value: "all", label: copy.allGrades },
              ...gradeCodes.map((item) => ({ value: item, label: gradeLabel(copy, item) })),
            ]}
          />
          <QuestionFilterSelect
            label={copy.difficulty}
            value={difficulty}
            onChange={(value) => setDifficulty(value)}
            options={[
              { value: "all", label: copy.allDifficulties },
              ...difficultyCodes.map((item) => ({ value: item, label: difficultyLabel(copy, item) })),
            ]}
          />
        </div>
        <QuestionFilterSummary className="mt-4" filters={activeFilters} clear={{ label: copy.clear, onClick: clearFilters }} />
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          {pageIds.length > 0 ? (
            <label className="inline-flex items-center gap-2 text-sm font-bold text-[#4b5563]">
              <input
                type="checkbox"
                className="size-4 accent-[#2FCB4E]"
                checked={allPageSelected}
                aria-label={copy.selectAll}
                onChange={() => {
                  setSelected((current) => {
                    if (allPageSelected) return current.filter((item) => !pageIds.includes(item.id))
                    const ids = new Set(current.map((item) => item.id))
                    return [...current, ...(result?.questions ?? []).filter((item) => !ids.has(item.id))]
                  })
                }}
              />
              {copy.selectAll}
            </label>
          ) : null}
          <p className="text-sm font-semibold text-[#6b7280]">
            {result
              ? copy.showing.replace("{total}", String(result.meta.total))
              : questions.isPending
                ? copy.loading
                : null}
          </p>
          {pageText ? (
            <span className="inline-flex h-7 items-center rounded-full bg-[#e7f8df] px-3 text-[13px] font-bold text-[#2f9d32]">
              {pageText}
            </span>
          ) : null}
        </div>
        <QuestionFilterSelect
          inline
          label={copy.pageSize}
          value={String(pageSize)}
          onChange={(value) => setPageSize(Number(value))}
          options={pageSizes.map((size) => ({ value: String(size), label: String(size) }))}
        />
      </div>

      {removeOne.isError ? (
        <p className="rounded-2xl border border-[#ffd5d5] bg-white px-5 py-4 font-bold text-destructive">
          {translateError(locale, deleteCode)}
          {deleteCode === "UNAUTHORIZED" ? (
            <>
              {" "}
              <Link href="/login" className="text-[#3b82f6]">{t.login.title}</Link>
            </>
          ) : null}
        </p>
      ) : null}

      {questions.isError ? (
        <p className="rounded-2xl border border-[#ffd5d5] bg-white px-5 py-4 font-bold text-destructive">
          {translateError(locale, errorCode)}
          {errorCode === "UNAUTHORIZED" ? (
            <>
              {" "}
              <Link href="/login" className="text-[#3b82f6]">{t.login.title}</Link>
            </>
          ) : null}
        </p>
      ) : null}

      {questions.isPending ? (
        <div className="flex flex-col gap-4">
          <Skeleton className="h-36 rounded-[24px] bg-white" />
          <Skeleton className="h-36 rounded-[24px] bg-white" />
          <Skeleton className="h-36 rounded-[24px] bg-white" />
        </div>
      ) : result && result.questions.length === 0 ? (
        <p className="rounded-[24px] border border-[#eef3ee] bg-white px-5 py-10 text-center font-bold text-[#8b938c]">
          {copy.empty}
        </p>
      ) : result ? (
        <ul className={questions.isFetching ? "flex flex-col gap-4 opacity-60" : "flex flex-col gap-4"}>
          {result.questions.map((item) => (
            <QuestionCard
              key={item.id}
              item={item}
              selected={selectedIds.includes(item.id)}
              onToggle={() => {
                setSelected((current) => current.some((row) => row.id === item.id) ? current.filter((row) => row.id !== item.id) : [...current, item])
              }}
              onEdit={() => setEditor({ mode: "edit", id: item.id })}
              onDelete={() => setPendingDelete(item)}
              onAttach={() => setAttach([item.id])}
            />
          ))}
        </ul>
      ) : null}

      {result && result.meta.total_pages > 1 ? (
        <PageNumbers
          page={result.meta.page}
          total={result.meta.total_pages}
          previousLabel={copy.prev}
          nextLabel={copy.next}
          onChange={setPageIndex}
        />
      ) : null}

      <Dialog open={pendingBatch} onOpenChange={(open) => { if (!open) setPendingBatch(false) }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{copy.confirmDeleteMany.replace("{count}", String(deletable.length))}</DialogTitle>
            <DialogDescription>{copy.confirmDeleteManyBody}</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setPendingBatch(false)}>{copy.cancel}</Button>
            <Button
              type="button"
              variant="destructive"
              disabled={removeMany.isPending || deletable.length === 0}
              onClick={() => removeMany.mutate(deletable)}
            >
              {copy.delete}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Dialog open={attach.length > 0} onOpenChange={(open) => { if (!open && !attachToSet.isPending) setAttach([]) }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{copy.attachSet}</DialogTitle>
            <DialogDescription>{locale === "vi" ? "Chọn bộ câu hỏi cá nhân." : "Choose a personal question set."}</DialogDescription>
          </DialogHeader>
          <QuestionSetPicker privateOnly pending={attachToSet.isPending} actionLabel={copy.attachSet} onAdd={(id) => attachToSet.mutate(id)} />
        </DialogContent>
      </Dialog>
      <QuestionEditor
        mode={editor?.mode ?? null}
        questionId={editor?.mode === "edit" ? editor.id : null}
        onClose={() => setEditor(null)}
        onSaved={refreshQuestions}
      />
      <QuestionAi
        open={aiOpen}
        onClose={() => setAiOpen(false)}
        onSaved={() => {
          setAiOpen(false)
          refreshQuestions()
        }}
      />
      <Dialog open={pendingDelete !== null} onOpenChange={(open) => { if (!open) setPendingDelete(null) }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{copy.confirmDeleteTitle}</DialogTitle>
            <DialogDescription>{copy.confirmDeleteBody}</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setPendingDelete(null)}>
              {copy.cancel}
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={removeOne.isPending}
              onClick={() => {
                const id = pendingDelete
                setPendingDelete(null)
                if (id) removeOne.mutate(id)
              }}
            >
              {copy.delete}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

function ImportProgress({
  job,
  fileName,
  copy,
  onDismiss,
}: {
  job: ImportJob
  fileName: string
  copy: QuestionBankCopy
  onDismiss?: () => void
}) {
  const running = job.status === "queued" || job.status === "running"
  const percent = job.total > 0 ? Math.min(100, Math.round((job.progressed / job.total) * 100)) : running ? 0 : 100
  const label = job.status === "queued"
    ? copy.importQueued
    : job.status === "running"
      ? copy.importRunning
      : job.status === "done"
        ? copy.importDone
        : copy.importFailed
  const tone = job.status === "failed"
    ? "bg-[#ffe8e8] text-[#d64545]"
    : job.status === "done"
      ? "bg-[#e7f6e4] text-[#2f9d32]"
      : job.status === "running"
        ? "bg-[#e7f6ff] text-[#1d7ab5]"
        : "bg-[#fff4d6] text-[#b7791f]"
  const bar = job.status === "failed" ? "#d64545" : job.status === "done" ? "#2FCB4E" : "#4C8DFF"

  return (
    <section className="sticky top-4 z-10 rounded-[24px] border border-[#eef3ee] bg-white p-5 shadow-[0_10px_30px_rgba(40,80,40,0.08)]">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-base font-extrabold text-[#1c1c1c]">{copy.importExcel}</h2>
            <span className={`inline-flex h-6 items-center rounded-full px-2.5 text-xs font-bold ${tone}`}>{label}</span>
          </div>
          {fileName ? <p className="mt-1 text-sm font-medium text-[#8b938c]">{copy.importFile.replace("{name}", fileName)}</p> : null}
        </div>
        {onDismiss ? (
          <Button type="button" variant="ghost" size="sm" onClick={onDismiss}>
            {copy.importClose}
          </Button>
        ) : null}
      </div>
      <div className="mt-4 h-3 overflow-hidden rounded-full bg-[#f3f5f7]">
        {running && job.total === 0 ? (
          <span className="block h-full w-full animate-pulse bg-[#4C8DFF]" />
        ) : (
          <span className="block h-full rounded-full" style={{ width: `${percent}%`, background: bar }} />
        )}
      </div>
      <p className="mt-2 text-sm font-bold text-[#4b5563]">{job.total > 0 ? `${job.progressed} / ${job.total}` : label}</p>
      <div className="mt-4 grid grid-cols-3 gap-3">
        <ImportStat label={copy.importTotal} value={String(job.total)} />
        <ImportStat label={copy.importSaved} value={String(job.success)} tone="text-[#22a34a]" />
        <ImportStat label={copy.importSkipped} value={String(job.failed)} tone="text-[#d64545]" />
      </div>
      {job.errors.length > 0 ? (
        <div className="mt-4">
          <p className="text-sm font-extrabold text-[#1c1c1c]">{copy.importErrorTitle}</p>
          <ul className="mt-2 flex max-h-40 flex-col gap-2 overflow-y-auto">
            {job.errors.map((error, index) => (
              <li key={`${error.sheet}-${error.row}-${index}`} className="rounded-xl bg-[#fff7f7] px-3 py-2">
                <p className="text-xs font-bold text-[#d64545]">
                  {copy.importErrorLine.replace("{sheet}", error.sheet).replace("{row}", String(error.row))}
                </p>
                <p className="mt-0.5 text-sm font-medium text-[#4b5563]">{error.code}</p>
              </li>
            ))}
          </ul>
          {job.errors.length >= 100 ? <p className="mt-2 text-xs font-semibold text-[#8b938c]">{copy.importErrorLimit}</p> : null}
        </div>
      ) : null}
    </section>
  )
}

function ImportStat({ label, value, tone = "text-[#1c1c1c]" }: { label: string; value: string; tone?: string }) {
  return (
    <div className="rounded-2xl bg-[#f7f8f7] px-3 py-2">
      <p className="text-xs font-semibold text-[#8b938c]">{label}</p>
      <p className={`mt-1 text-lg font-extrabold ${tone}`}>{value}</p>
    </div>
  )
}

function percentOf(rate: number) {
  if (!Number.isFinite(rate)) return 0
  return Math.round(rate <= 1 ? rate * 100 : rate)
}

function formatDay(iso: string, locale: "vi" | "en") {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ""
  const parts = new Intl.DateTimeFormat(locale === "vi" ? "vi-VN" : "en-GB", {
    timeZone: "Asia/Ho_Chi_Minh",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).formatToParts(date)
  const pick = (type: Intl.DateTimeFormatPartTypes) => parts.find((part) => part.type === type)?.value ?? ""
  return `${pick("day")}/${pick("month")}/${pick("year")}`
}

function QuestionCard({
  item,
  selected,
  onToggle,
  onEdit,
  onDelete,
  onAttach,
}: {
  item: Question
  selected: boolean
  onToggle: () => void
  onEdit: () => void
  onDelete: () => void
  onAttach: () => void
}) {
  const { locale } = useLanguage()
  const copy = questionBankCopy[locale]
  const badge = subjectBadge[item.subject]
  const canManage = canManageQuestion(item, getToken())
  const options = item.content.options ?? []
  const correctLetter = optionLetters[item.answer.correct_index ?? 0] ?? "A"
  const correctText = item.type === "multiple_choice"
    ? `${correctLetter} – ${options[item.answer.correct_index ?? 0] ?? ""}`
    : item.type === "matching"
      ? matchAnswerText(item.content.left_items, item.content.right_items, item.answer.pairs)
      : item.type === "ordering"
        ? orderAnswerText(item.content.items, item.answer.correct_order)
        : item.answer.correct_bool
          ? copy.trueLabel
          : copy.falseLabel
  const difficultyClass = item.difficulty === "hard"
    ? "bg-[#ffe8e8] text-[#d64545]"
    : item.difficulty === "medium"
      ? "bg-[#fff4d6] text-[#b7791f]"
      : "bg-[#e7f6e4] text-[#3d8f2e]"

  return (
    <li
      className={selected
        ? "relative flex cursor-pointer flex-col gap-4 rounded-[24px] border border-[#b7e7b0] bg-[#e9f8e4] p-4 shadow-[0_8px_24px_rgba(40,80,40,0.04)] lg:flex-row lg:items-center"
        : "relative flex cursor-pointer flex-col gap-4 rounded-[24px] border border-[#eef3ee] bg-white p-4 shadow-[0_8px_24px_rgba(40,80,40,0.04)] lg:flex-row lg:items-center"}
      onClick={onToggle}
    >
      <div className="flex shrink-0 items-center gap-3">
        <Image
          src={`/education-icons/subjects/${item.subject}.webp`}
          alt={copy.subjects[item.subject]}
          width={64}
          height={64}
          className="size-16 shrink-0 rounded-2xl object-contain"
        />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <ScopeBadge scope={item.scope} />
          <VerificationBadge status={item.review_status} />
          <span className={`inline-flex h-6 items-center rounded-full px-2.5 text-xs font-bold ${badge}`}>
            {copy.subjects[item.subject]}
          </span>
          <span className="inline-flex h-6 items-center rounded-full bg-[#f3f4f6] px-2.5 text-xs font-bold text-[#4b5563]">
            {gradeLabel(copy, item.grade)}
          </span>
          <span className={`inline-flex h-6 items-center rounded-full px-2.5 text-xs font-bold ${difficultyClass}`}>
            {difficultyLabel(copy, item.difficulty)}
          </span>
          <span className="inline-flex h-6 items-center rounded-full bg-[#f3f4f6] px-2.5 text-xs font-bold text-[#4b5563]">
            {questionTypeLabel(copy, item.type)}
          </span>
        </div>
        <QuestionMetadata item={item} curriculumOnly />
        <p className="mt-3 text-base font-extrabold text-[#1c1c1c]">{item.content.question}</p>
        <p className="mt-3 flex flex-wrap items-center gap-2 text-sm text-[#6b7280]">
          <span className="grid size-4 place-items-center rounded-full bg-[#22c55e] text-white">
            <Check className="size-3" />
          </span>
          <span className="font-bold text-[#2f9d32]">
            {copy.correctLine.replace("{answer}", correctText)}
          </span>
          {item.explanation?.text ? (
            <>
              <span className="text-[#c5ccc5]">|</span>
              <span>{item.explanation.text}</span>
            </>
          ) : null}
        </p>
      </div>
      <div className="flex shrink-0 flex-col items-stretch gap-3 sm:flex-row sm:items-center" onClick={(event) => event.stopPropagation()}>
        <div className="flex items-center gap-3 rounded-[20px] bg-[#e9f8e8] px-4 py-3">
          <BarChart3 className="size-5 text-[#2f9d32]" />
          <div>
            <div className="text-[28px] leading-none font-extrabold text-[#22a34a]">{percentOf(item.correct_rate ?? 0)}%</div>
            <div className="mt-1 text-xs font-semibold text-[#7d8a78]">{copy.correctShort}</div>
          </div>
          <span className="mx-1 h-9 w-px bg-[#d5e8d2]" />
          <div>
            <div className="text-[28px] leading-none font-extrabold text-[#1c1c1c]">{item.total_answer ?? 0}</div>
            <div className="mt-1 text-xs font-semibold text-[#7d8a78]">{copy.answersShort}</div>
          </div>
        </div>
        <div className="flex flex-col items-end gap-2">
          <div className="flex items-center gap-1">
            <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#4b5563]">
              <CalendarDays className="size-4" />
              {formatDay(item.created_at, locale)}
            </span>
            <DropdownMenu>
              <DropdownMenuTrigger render={<Button variant="ghost" size="icon-xs" aria-label={locale === "vi" ? "Thao tác câu hỏi" : "Question actions"} />}>
                <MoreVertical />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" style={{ minWidth: "13.5rem" }}>
                {canManage && <DropdownMenuItem onClick={onEdit} style={{ paddingBlock: 8, paddingInline: 10 }}>
                  <Pencil />
                  {copy.edit}
                </DropdownMenuItem>}
                <DropdownMenuItem onClick={onAttach} style={{ paddingBlock: 8, paddingInline: 10 }}>
                  <FolderPlus />
                  {copy.attachSet}
                </DropdownMenuItem>
                {canManage && <DropdownMenuItem variant="destructive" onClick={onDelete} style={{ paddingBlock: 8, paddingInline: 10 }}>
                  <Trash2 />
                  {copy.delete}
                </DropdownMenuItem>}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
          <Link href={`/dashboard/questions/${item.id}`} className={buttonVariants({ variant: "outline", size: "sm" })}>
            <Eye />
            {copy.viewDetail}
            <ChevronRight />
          </Link>
        </div>
      </div>
    </li>
  )
}

function PageNumbers({
  page,
  total,
  previousLabel,
  nextLabel,
  onChange,
}: {
  page: number
  total: number
  previousLabel: string
  nextLabel: string
  onChange: (page: number) => void
}) {
  const start = Math.max(1, Math.min(page - 2, total - 4))
  const end = Math.min(total, start + 4)
  const pages = Array.from({ length: end - start + 1 }, (_, index) => start + index)
  return (
    <div className="flex items-center justify-center gap-2 pt-2">
      <Button type="button" variant="outline" size="icon-sm" aria-label={previousLabel} disabled={page <= 1} onClick={() => onChange(page - 1)}>
        <ChevronLeft />
      </Button>
      {pages.map((item) => (
        <Button
          key={item}
          type="button"
          variant={item === page ? "default" : "outline"}
          size="icon-sm"
          onClick={() => onChange(item)}
        >
          {item}
        </Button>
      ))}
      <Button type="button" variant="outline" size="icon-sm" aria-label={nextLabel} disabled={page >= total} onClick={() => onChange(page + 1)}>
        <ChevronRight />
      </Button>
    </div>
  )
}

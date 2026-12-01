"use client"

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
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
  Search,
  Sparkles,
  Trash2,
  Upload,
  X,
} from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { useEffect, useRef, useState } from "react"
import { toast } from "sonner"
import { QuestionAi } from "@/components/dashboard/question-ai"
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { useDebouncedValue } from "@/hooks/use-debounced-value"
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
  const [type, setType] = useState<QuestionType | "all">("all")
  const [subject, setSubject] = useState<SubjectCode | "all">("all")
  const [grade, setGrade] = useState<GradeCode | "all">("all")
  const [difficulty, setDifficulty] = useState<DifficultyCode | "all">("all")
  const [pageSize, setPageSize] = useState(20)
  const [pageIndex, setPageIndex] = useState(1)
  const [sortBy, setSortBy] = useState<CreatedAtSort>("desc_created_at")
  const questionName = useDebouncedValue(name, 300)
  const [editor, setEditor] = useState<null | { mode: "create" } | { mode: "edit"; id: string }>(null)
  const [aiOpen, setAiOpen] = useState(false)
  const [pendingDelete, setPendingDelete] = useState<string | null>(null)
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [pendingBatch, setPendingBatch] = useState(false)
  const [importJobId, setImportJobId] = useState<string | null>(null)
  const [importFileName, setImportFileName] = useState("")
  const fileInputRef = useRef<HTMLInputElement>(null)
  const settledImportId = useRef<string | null>(null)

  useEffect(() => {
    setPageIndex(1)
  }, [questionName, type, subject, grade, difficulty, pageSize, sortBy])

  const query: QuestionQuery = {
    page_index: pageIndex,
    page_size: pageSize,
    question_name: questionName,
    question_type: type === "all" ? undefined : type,
    subject: subject === "all" ? undefined : subject,
    grade: grade === "all" ? undefined : grade,
    difficulty: difficulty === "all" ? undefined : difficulty,
    sort_by: sortBy,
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

  function refreshQuestions() {
    setEditor(null)
    void queryClient.invalidateQueries({ queryKey: ["questions"] })
    void queryClient.invalidateQueries({ queryKey: ["question"] })
  }

  const removeOne = useMutation({
    mutationFn: (id: string) => {
      const token = getToken()
      if (!token) throw new ApiRequestError("Unauthorized", "UNAUTHORIZED")
      return deleteQuestion(id, token)
    },
    onSuccess: (_data, id) => {
      setSelectedIds((current) => current.filter((item) => item !== id))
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
    mutationFn: (ids: string[]) => {
      const token = getToken()
      if (!token) throw new ApiRequestError("Unauthorized", "UNAUTHORIZED")
      return deleteQuestions(ids, token)
    },
    onSuccess: (_data, ids) => {
      toast.success(copy.deletedMany.replace("{count}", String(ids.length)))
      setSelectedIds([])
      setPendingBatch(false)
      refreshQuestions()
    },
    onError: (error) => {
      const code = error instanceof ApiRequestError ? error.code : undefined
      toast.error(translateError(locale, code))
    },
  })
  const pageIds = result?.questions.map((item) => item.id) ?? []
  const allPageSelected = pageIds.length > 0 && pageIds.every((id) => selectedIds.includes(id))
  const activeFilters = [
    name.trim() ? { key: "name", label: copy.search, value: name.trim() } : null,
    type !== "all" ? { key: "type", label: copy.type, value: questionTypeLabel(copy, type) } : null,
    subject !== "all" ? { key: "subject", label: copy.subject, value: copy.subjects[subject] } : null,
    grade !== "all" ? { key: "grade", label: copy.grade, value: gradeLabel(copy, grade) } : null,
    difficulty !== "all" ? { key: "difficulty", label: copy.difficulty, value: difficultyLabel(copy, difficulty) } : null,
  ].filter((item) => item !== null)

  function clearFilters() {
    setName("")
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
          <Image src="/common.png" alt="" width={128} height={128} className="size-28 object-contain" />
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
          <Button
            type="button"
            variant="destructive"
            disabled={selectedIds.length === 0}
            onClick={() => setPendingBatch(true)}
          >
            <Trash2 />
            {copy.deleteSelected.replace("{count}", String(selectedIds.length))}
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
          <div className="relative min-w-0 flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-[#b0b7b0]" />
            <input
              id="question-name"
              value={name}
              placeholder={copy.searchPlaceholder}
              aria-label={copy.search}
              onChange={(event) => setName(event.target.value)}
              className="h-12 w-full rounded-2xl bg-[#f5f6f7] pr-4 pl-11 text-[15px] font-medium text-[#2c2c2c] outline-none placeholder:font-medium placeholder:text-[#b0b7b0]"
            />
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm font-semibold whitespace-nowrap text-[#8b938c]">{copy.sort}</span>
            <FilterSelect
              value={sortBy}
              onChange={(value) => setSortBy(value as CreatedAtSort)}
              options={[
                { value: "desc_created_at", label: copy.newest },
                { value: "asc_created_at", label: copy.oldest },
              ]}
            />
          </div>
        </div>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <FilterField label={copy.type}>
            <FilterSelect
              value={type}
              onChange={(value) => setType(value as QuestionType | "all")}
              options={[
                { value: "all", label: copy.allTypes },
                ...questionTypes.map((item) => ({ value: item, label: questionTypeLabel(copy, item) })),
              ]}
            />
          </FilterField>
          <FilterField label={copy.subject}>
            <FilterSelect
              value={subject}
              onChange={(value) => setSubject(value as SubjectCode | "all")}
              options={[
                { value: "all", label: copy.allSubjects },
                ...subjectCodes.map((item) => ({ value: item, label: copy.subjects[item] })),
              ]}
            />
          </FilterField>
          <FilterField label={copy.grade}>
            <FilterSelect
              value={grade}
              onChange={(value) => setGrade(value as GradeCode | "all")}
              options={[
                { value: "all", label: copy.allGrades },
                ...gradeCodes.map((item) => ({ value: item, label: gradeLabel(copy, item) })),
              ]}
            />
          </FilterField>
          <FilterField label={copy.difficulty}>
            <FilterSelect
              value={difficulty}
              onChange={(value) => setDifficulty(value as DifficultyCode | "all")}
              options={[
                { value: "all", label: copy.allDifficulties },
                ...difficultyCodes.map((item) => ({ value: item, label: difficultyLabel(copy, item) })),
              ]}
            />
          </FilterField>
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
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex h-6 items-center gap-1 rounded-full bg-[#ffe8e8] px-2.5 text-xs font-bold text-[#d64545]"
            >
              <X className="size-3.5" />
              {copy.clear}
            </button>
          </p>
        ) : null}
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
                  setSelectedIds((current) => {
                    if (allPageSelected) return current.filter((id) => !pageIds.includes(id))
                    return [...new Set([...current, ...pageIds])]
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
        <div className="flex items-center gap-3">
          <span className="text-sm font-semibold text-[#8b938c] whitespace-nowrap ">{copy.pageSize}</span>
          <FilterSelect
            value={String(pageSize)}
            onChange={(value) => setPageSize(Number(value))}
            options={pageSizes.map((size) => ({ value: String(size), label: String(size) }))}
          />
        </div>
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
                setSelectedIds((current) => current.includes(item.id) ? current.filter((id) => id !== item.id) : [...current, item.id])
              }}
              onEdit={() => setEditor({ mode: "edit", id: item.id })}
              onDelete={() => setPendingDelete(item.id)}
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
            <DialogTitle>{copy.confirmDeleteMany.replace("{count}", String(selectedIds.length))}</DialogTitle>
            <DialogDescription>{copy.confirmDeleteManyBody}</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setPendingBatch(false)}>{copy.cancel}</Button>
            <Button
              type="button"
              variant="destructive"
              disabled={removeMany.isPending || selectedIds.length === 0}
              onClick={() => removeMany.mutate(selectedIds)}
            >
              {copy.delete}
            </Button>
          </DialogFooter>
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
}: {
  item: Question
  selected: boolean
  onToggle: () => void
  onEdit: () => void
  onDelete: () => void
}) {
  const { locale } = useLanguage()
  const copy = questionBankCopy[locale]
  const badge = subjectBadge[item.subject]
  const options = item.content.options ?? []
  const correctLetter = optionLetters[item.answer.correct_index ?? 0] ?? "A"
  const correctText = item.type === "multiple_choice"
    ? `${correctLetter} – ${options[item.answer.correct_index ?? 0] ?? ""}`
    : item.type === "matching"
      ? matchAnswerText(item.content.left_items, item.content.right_items, item.answer.pairs)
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
      <Image
        src={`/question_image/${item.subject}.png`}
        alt={copy.subjects[item.subject]}
        width={64}
        height={64}
        className="size-16 shrink-0 lg:self-center rounded-2xl object-contain"
      />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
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
            <div className="text-[28px] leading-none font-extrabold text-[#22a34a]">{percentOf(item.correct_rate)}%</div>
            <div className="mt-1 text-xs font-semibold text-[#7d8a78]">{copy.correctShort}</div>
          </div>
          <span className="mx-1 h-9 w-px bg-[#d5e8d2]" />
          <div>
            <div className="text-[28px] leading-none font-extrabold text-[#1c1c1c]">{item.total_answer}</div>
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
              <DropdownMenuTrigger render={<Button variant="ghost" size="icon-xs" aria-label={copy.edit} />}>
                <MoreVertical />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" style={{ minWidth: "13.5rem" }}>
                <DropdownMenuItem onClick={onEdit} style={{ paddingBlock: 8, paddingInline: 10 }}>
                  <Pencil />
                  {copy.edit}
                </DropdownMenuItem>
                <DropdownMenuItem style={{ paddingBlock: 8, paddingInline: 10 }}>
                  <FolderPlus />
                  {copy.attachSet}
                </DropdownMenuItem>
                <DropdownMenuItem variant="destructive" onClick={onDelete} style={{ paddingBlock: 8, paddingInline: 10 }}>
                  <Trash2 />
                  {copy.delete}
                </DropdownMenuItem>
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

function FilterField({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <span className="text-[13px] font-semibold text-[#8b938c]">{label}</span>
      {children}
    </div>
  )
}

function FilterSelect({
  value,
  options,
  onChange,
}: {
  value: string
  options: { value: string; label: string }[]
  onChange: (value: string) => void
}) {
  return (
    <Select
      value={value}
      items={options}
      onValueChange={(next) => {
        if (next) onChange(next)
      }}
    >
      <SelectTrigger
        size="sm"
        className="w-full normal-case tracking-normal shadow-none"
        style={{ height: 40, borderColor: "#e8e8e8", background: "#fff", textTransform: "none", fontWeight: 700 }}
      >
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
  )
}

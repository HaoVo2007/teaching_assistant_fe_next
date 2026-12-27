"use client"

import { useMutation, useQuery } from "@tanstack/react-query"
import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, Pencil, Plus, Search, X } from "lucide-react"
import Link from "next/link"
import { useState } from "react"
import { toast } from "sonner"
import { QuestionAnswer } from "@/components/dashboard/homework-questions"
import { OrderingFields } from "@/components/dashboard/ordering-fields"
import { useFilterPage } from "./question-filters"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Skeleton } from "@/components/ui/skeleton"
import { Textarea } from "@/components/ui/textarea"
import { useDebouncedValue } from "@/hooks/use-debounced-value"
import { type ScopeSelection } from "@/lib/api/question-scope"
import { QuestionMetadata, ScopeBadge, ScopeFilter, VerificationBadge } from "./question-scope"
import { getToken } from "@/lib/api/auth"
import { ApiRequestError } from "@/lib/api/errors"
import { downloadHomework, homeworkDetail, type Homework } from "@/lib/api/homework"
import { listQuestions, type Question } from "@/lib/api/question"
import { translateError } from "@/lib/i18n/dictionaries"
import { homeworkCopy } from "@/lib/i18n/homework-copy"
import { useLanguage } from "@/lib/i18n/language"
import { questionBankCopy, type QuestionBankCopy } from "@/lib/i18n/question-bank-copy"
import { orderingError } from "@/lib/ordering"

const letters = ["A", "B", "C", "D", "E", "F", "G", "H"]
const dialogStyle = { maxWidth: "68rem", width: "min(68rem, calc(100vw - 2rem))", maxHeight: "90vh", display: "flex", flexDirection: "column" as const, overflow: "hidden" }

export function HomeworkDownloadDialog({
  item,
  open,
  onOpenChange,
}: {
  item: Homework | null
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const { locale } = useLanguage()
  const copy = homeworkCopy[locale]
  const bank = questionBankCopy[locale]
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [subjectTitle, setSubjectTitle] = useState("")
  const [includeAnswer, setIncludeAnswer] = useState(true)
  const [questions, setQuestions] = useState<Question[]>([])
  const [editing, setEditing] = useState<number | null>(null)
  const [readyId, setReadyId] = useState("")
  const detail = useQuery({
    queryKey: ["homework", item?.id],
    enabled: open && Boolean(item),
    queryFn: () => {
      const token = getToken()
      if (!token || !item) throw new ApiRequestError("Unauthorized", "UNAUTHORIZED")
      return homeworkDetail(item.id, token)
    },
  })

  const source = detail.data
  if (!open && readyId) setReadyId("")
  if (open && source && readyId !== source.id) {
    const subject = source.questions[0]?.subject
    setTitle(source.title)
    setDescription(source.description ?? "")
    setSubjectTitle(subject ? bank.subjects[subject] : "")
    setIncludeAnswer(true)
    setQuestions(source.questions.map((question) => structuredClone(question)))
    setEditing(null)
    setReadyId(source.id)
  }

  const file = useMutation({
    mutationFn: () => {
      const token = getToken()
      if (!token) throw new ApiRequestError("Unauthorized", "UNAUTHORIZED")
      for (const question of questions) {
        if (question.type !== "ordering") continue
        const code = orderingError(question.content.items ?? [], question.answer.correct_order ?? [])
        if (code) throw new ApiRequestError("Invalid ordering question", code)
      }
      return downloadHomework({
        title: title.trim() || copy.title,
        subject_title: subjectTitle.trim() || copy.title,
        description,
        include_answer: includeAnswer,
        questions: questions.map((question) => ({
          type: question.type,
          content: question.content,
          answer: question.answer,
          explanation: question.explanation,
        })),
      }, token)
    },
    onSuccess: ({ blob, filename }) => {
      const url = URL.createObjectURL(blob)
      const link = document.createElement("a")
      link.href = url
      link.download = filename
      link.click()
      URL.revokeObjectURL(url)
      toast.success(copy.downloaded)
    },
    onError: (error) => toast.error(translateError(locale, error instanceof ApiRequestError ? error.code : undefined)),
  })

  function move(index: number, delta: number) {
    setQuestions((current) => {
      const target = index + delta
      if (target < 0 || target >= current.length) return current
      const next = [...current]
      const [row] = next.splice(index, 1)
      next.splice(target, 0, row)
      return next
    })
    setEditing((current) => {
      if (current === null) return null
      if (current === index) return index + delta
      if (current === index + delta) return index
      return current
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent style={dialogStyle}>
        <DialogHeader>
          <DialogTitle>{copy.previewTitle}</DialogTitle>
          <DialogDescription>{copy.previewLead}</DialogDescription>
        </DialogHeader>
        {detail.isError ? (
          <p className="text-sm font-bold text-destructive">{translateError(locale, detail.error instanceof ApiRequestError ? detail.error.code : undefined)}</p>
        ) : detail.isPending || readyId !== detail.data?.id ? <Skeleton className="h-64 rounded-2xl" /> : (
          <div className="grid min-h-0 flex-1 gap-4 overflow-y-auto pr-1 lg:grid-cols-[minmax(0,1.2fr)_minmax(18rem,0.8fr)]">
            <div className="flex flex-col gap-3">
              <div className="rounded-[22px] bg-[#f3faf4] px-4 py-4">
                <p className="text-xl font-extrabold text-[#1c1c1c]">{title}</p>
                {description ? <p className="mt-1 text-sm font-medium text-[#5f6b63]">{description}</p> : null}
                <p className="mt-2 text-xs font-bold text-[#2f9d32]">{copy.questions.replace("{count}", String(questions.length))}</p>
              </div>
              {questions.length === 0 ? (
                <p className="rounded-2xl bg-[#f7f8f7] px-4 py-8 text-center text-sm font-semibold text-[#8b938c]">{copy.addedEmpty}</p>
              ) : (
                <ol className="flex flex-col gap-3">
                  {questions.map((question, index) => (
                    <li key={`${question.id}-${index}`} className="rounded-[22px] border border-[#eef3ee] bg-[#fcfefc] px-3 py-3">
                      <div className="flex items-start gap-2">
                        <span className="grid size-7 shrink-0 place-items-center rounded-full bg-[#e9f8e4] text-xs font-extrabold text-[#2f9d32]">{index + 1}</span>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap gap-1.5"><ScopeBadge scope={question.scope} /><VerificationBadge status={question.review_status} /></div>
                <QuestionMetadata item={question} />
                          {editing === index ? (
                            <QuestionFields
                              question={question}
                              bank={bank}
                              onChange={(next) => setQuestions((current) => current.map((row, rowIndex) => rowIndex === index ? next : row))}
                            />
                          ) : (
                            <>
                              <p className="mt-1 text-sm font-extrabold text-[#1c1c1c]">{question.content.question}</p>
                              {question.type === "ordering" ? (
                                <OrderingPrintPreview question={question} bank={bank} includeAnswer={includeAnswer} />
                              ) : <QuestionAnswer item={question} bank={bank} />}
                            </>
                          )}
                        </div>
                        <div className="flex shrink-0 gap-1">
                          <Button type="button" variant="ghost" size="icon-xs" aria-label={editing === index ? copy.doneEdit : copy.editQuestion} onClick={() => setEditing((current) => current === index ? null : index)}>
                            <Pencil />
                          </Button>
                          <Button type="button" variant="ghost" size="icon-xs" aria-label={copy.moveUp} disabled={index === 0} onClick={() => move(index, -1)}><ArrowUp /></Button>
                          <Button type="button" variant="ghost" size="icon-xs" aria-label={copy.moveDown} disabled={index === questions.length - 1} onClick={() => move(index, 1)}><ArrowDown /></Button>
                          <Button type="button" variant="ghost" size="icon-xs" aria-label={copy.remove} onClick={() => { setQuestions((current) => current.filter((_, rowIndex) => rowIndex !== index)); setEditing(null) }}><X /></Button>
                        </div>
                      </div>
                    </li>
                  ))}
                </ol>
              )}
            </div>
            <aside className="rounded-2xl bg-[#f7f8f7] p-3 lg:sticky lg:top-0 lg:self-start">
              <h3 className="px-1 text-sm font-extrabold text-[#1c1c1c]">{copy.addQuestion}</h3>
              <QuestionPicker
                locale={locale}
                selectedIds={questions.map((question) => question.id)}
                onAdd={(question) => setQuestions((current) => current.some((row) => row.id === question.id) ? current : [...current, structuredClone(question)])}
              />
            </aside>
          </div>
        )}
        <DialogFooter>
          <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <label className="flex items-center gap-2 text-sm font-bold text-[#4b5563]">
              <input type="checkbox" className="size-4 accent-[#2FCB4E]" checked={includeAnswer} onChange={(event) => setIncludeAnswer(event.target.checked)} />
              {copy.includeAnswer}
            </label>
            <div className="flex gap-2">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>{copy.cancel}</Button>
              <Button type="button" disabled={file.isPending || questions.length === 0} onClick={() => file.mutate()}>{copy.download}</Button>
            </div>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function OrderingPrintPreview({ question, bank, includeAnswer }: { question: Question; bank: QuestionBankCopy; includeAnswer: boolean }) {
  const items = question.content.items ?? []
  const ranks = (question.answer.correct_order ?? []).map((id, index) => [id, index + 1] as const)
  const rankById = new Map(ranks)
  return (
    <div className="mt-2">
      <p className="text-xs text-muted-foreground">{bank.orderingPaperHint.replace("{count}", String(items.length))}</p>
      <ul className="mt-2 grid gap-1.5">
        {items.map((item) => (
          <li key={item.id} className="flex items-start gap-2 text-sm">
            <span aria-hidden="true" className="mt-0.5 size-4 shrink-0 rounded-sm border border-foreground" />
            <span>{item.text}</span>
          </li>
        ))}
      </ul>
      {includeAnswer ? (
        <p className="mt-2 text-xs font-bold text-success-foreground">
          {bank.orderingCorrect}: {items.map((item) => rankById.get(item.id) ?? "—").join(" – ")}
        </p>
      ) : null}
    </div>
  )
}

function QuestionFields({
  question,
  bank,
  onChange,
}: {
  question: Question
  bank: QuestionBankCopy
  onChange: (question: Question) => void
}) {
  const options = question.content.options ?? []
  return (
    <div className="mt-2 flex flex-col gap-2">
      <Textarea rows={2} value={question.content.question} onChange={(event) => onChange({ ...question, content: { ...question.content, question: event.target.value } })} />
      {question.type === "multiple_choice" ? (
        <div className={options.length === 4 ? "grid grid-cols-2 gap-2" : "flex flex-col gap-2"}>
          {options.map((option, index) => {
            const correct = question.answer.correct_index === index
            return (
              <label key={`${question.id}-option-${index}`} className={correct ? "flex items-center gap-2 rounded-xl border border-[#7dce63] bg-[#f3fbf4] px-2 py-1.5" : "flex items-center gap-2 rounded-xl border border-[#ececec] bg-white px-2 py-1.5"}>
                <button type="button" className="grid size-7 shrink-0 place-items-center rounded-lg bg-white text-xs font-extrabold text-[#2f9d32]" onClick={() => onChange({ ...question, answer: { correct_index: index } })}>
                  {letters[index] ?? index + 1}
                </button>
                <input value={option} aria-label={letters[index] ?? String(index + 1)} onChange={(event) => {
                  const next = [...options]
                  next[index] = event.target.value
                  onChange({ ...question, content: { ...question.content, options: next } })
                }} className="h-8 min-w-0 flex-1 bg-transparent text-sm font-bold outline-none" />
              </label>
            )
          })}
        </div>
      ) : null}
      {question.type === "true_false" ? (
        <div className="grid grid-cols-2 gap-2" style={{ gridTemplateColumns: "1fr 1fr" }}>
          {[true, false].map((value) => {
            const correct = question.answer.correct_bool === value
            return (
              <button key={String(value)} type="button" onClick={() => onChange({ ...question, answer: { correct_bool: value } })} className={correct ? "min-h-11 rounded-xl border border-[#7dce63] bg-[#f3fbf4] text-sm font-extrabold text-[#2f9d32]" : "min-h-11 rounded-xl border border-[#ececec] bg-white text-sm font-bold text-[#4b5563]"}>
                {value ? bank.trueLabel : bank.falseLabel}
              </button>
            )
          })}
        </div>
      ) : null}
      {question.type === "matching" ? (
        <ul className="flex flex-col gap-2">
          {(question.content.left_items ?? []).map((entry) => {
            const pair = (question.answer.pairs ?? []).find((item) => item.left_id === entry.id)
            const right = (question.content.right_items ?? []).find((item) => item.id === pair?.right_id)
            return (
              <li key={entry.id} className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
                <input value={entry.text} onChange={(event) => onChange({
                  ...question,
                  content: { ...question.content, left_items: (question.content.left_items ?? []).map((item) => item.id === entry.id ? { ...item, text: event.target.value } : item) },
                })} className="h-10 rounded-xl border border-[#e8e8e8] bg-white px-3 text-sm font-bold outline-none" />
                <span className="text-xs font-extrabold text-[#2f9d32]">→</span>
                <input value={right?.text ?? ""} onChange={(event) => onChange({
                  ...question,
                  content: { ...question.content, right_items: (question.content.right_items ?? []).map((item) => item.id === right?.id ? { ...item, text: event.target.value } : item) },
                })} className="h-10 rounded-xl border border-[#e8e8e8] bg-white px-3 text-sm font-bold outline-none" />
              </li>
            )
          })}
        </ul>
      ) : null}
      {question.type === "ordering" ? (
        <OrderingFields
          orderingItems={question.content.items ?? []}
          correctOrder={question.answer.correct_order ?? []}
          onChange={({ orderingItems, correctOrder }) => onChange({
            ...question,
            content: { ...question.content, items: orderingItems },
            answer: { correct_order: correctOrder },
          })}
        />
      ) : null}
    </div>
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
  const copy = homeworkCopy[locale]
  const bank = questionBankCopy[locale]
  const [name, setName] = useState("")
  const [scope, setScope] = useState<ScopeSelection>("all")
  const questionName = useDebouncedValue(name, 300)
  const selected = new Set(selectedIds)
  const [pageIndex, setPageIndex] = useFilterPage([scope, questionName])
  const questions = useQuery({
    queryKey: ["questions", "homework-download", questionName, scope, pageIndex],
    enabled: true,
    queryFn: () => {
      const token = getToken()
      if (!token) throw new ApiRequestError("Unauthorized", "UNAUTHORIZED")
      return listQuestions({ page_index: pageIndex, page_size: 6, question_name: questionName, scope: scope === "all" ? undefined : scope, sort_by: "desc_created_at" }, token)
    },
  })
  const result = questions.data
  const errorCode = questions.error instanceof ApiRequestError ? questions.error.code : undefined
  const page = result?.meta.page && result.meta.page > 0 ? result.meta.page : 1
  const totalPages = result?.meta.total_pages && result.meta.total_pages > 0 ? result.meta.total_pages : 1
  return (
    <div className="mt-3">
      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-[#b0b7b0]" />
        <input value={name} placeholder={bank.searchPlaceholder} aria-label={bank.search} onChange={(event) => setName(event.target.value)} className="h-11 w-full rounded-xl bg-white pr-3 pl-10 text-sm font-medium outline-none" />
      </div>
      <div className="mt-3 sm:max-w-52"><ScopeFilter value={scope} onChange={setScope} /></div>
      {questions.isError ? (
        <p className="mt-3 text-sm font-bold text-destructive">{translateError(locale, errorCode)} {errorCode === "UNAUTHORIZED" ? <Link href="/login" className="text-[#3b82f6]">{t.login.title}</Link> : null}</p>
      ) : questions.isPending ? (
        <p className="mt-3 text-sm font-semibold text-[#8b938c]">{copy.pickerLoading}</p>
      ) : (result?.questions.length ?? 0) === 0 ? (
        <p className="mt-3 text-sm font-semibold text-[#8b938c]">{copy.pickerEmpty}</p>
      ) : (
        <ul className="mt-3 flex max-h-80 flex-col gap-2 overflow-y-auto">
          {result?.questions.map((question) => (
            <li key={question.id} className="flex items-start gap-2 rounded-xl bg-white px-3 py-2">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap gap-1.5"><ScopeBadge scope={question.scope} /><VerificationBadge status={question.review_status} /></div>
                <QuestionMetadata item={question} />
                <p className="mt-0.5 text-sm font-bold text-[#1c1c1c]">{question.content.question}</p>
              </div>
              <Button type="button" size="icon-xs" variant={selected.has(question.id) ? "outline" : "default"} aria-label={copy.add} disabled={selected.has(question.id)} onClick={() => onAdd(question)}>
                <Plus />
              </Button>
            </li>
          ))}
        </ul>
      )}
      {result && result.meta.total_pages > 1 ? (
        <div className="mt-3 flex justify-end gap-2">
          <Button type="button" variant="outline" size="icon-sm" aria-label={copy.prev} disabled={page <= 1} onClick={() => setPageIndex(page - 1)}><ChevronLeft /></Button>
          <Button type="button" variant="outline" size="icon-sm" aria-label={copy.nextPage} disabled={page >= totalPages} onClick={() => setPageIndex(page + 1)}><ChevronRight /></Button>
        </div>
      ) : null}
    </div>
  )
}

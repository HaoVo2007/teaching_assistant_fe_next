"use client"

import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { CalendarDays, ChevronDown, ChevronLeft, ChevronRight, ClipboardList } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { useEffect, useState } from "react"
import { answerText, homeworkImage } from "@/components/dashboard/homework-questions"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { getToken } from "@/lib/api/auth"
import { listClasses } from "@/lib/api/class"
import { ApiRequestError } from "@/lib/api/errors"
import { homeworkDetail, listHomeworkSubmissions, type TeacherHomeworkAnswer, type TeacherHomeworkSubmission } from "@/lib/api/homework"
import { translateError } from "@/lib/i18n/dictionaries"
import { homeworkCopy, type HomeworkCopy } from "@/lib/i18n/homework-copy"
import { useLanguage } from "@/lib/i18n/language"
import { questionBankCopy, questionTypeLabel, type QuestionBankCopy } from "@/lib/i18n/question-bank-copy"
import { orderAnswerText } from "@/lib/ordering"

const pageSizes = [10, 20, 50]
const optionLetters = ["A", "B", "C", "D", "E", "F", "G", "H"]

export function HomeworkSubmissions({ homeworkId }: { homeworkId: string }) {
  const { locale, t } = useLanguage()
  const copy = homeworkCopy[locale]
  const bank = questionBankCopy[locale]
  const [pageSize, setPageSize] = useState(10)
  const [pageIndex, setPageIndex] = useState(1)
  const [openId, setOpenId] = useState<string | null>(null)

  useEffect(() => {
    setPageIndex(1)
    setOpenId(null)
  }, [pageSize])

  const paper = useQuery({
    queryKey: ["homework", homeworkId],
    queryFn: () => {
      const token = getToken()
      if (!token) throw new ApiRequestError("Unauthorized", "UNAUTHORIZED")
      return homeworkDetail(homeworkId, token)
    },
  })
  const submissions = useQuery({
    queryKey: ["homework-submissions", homeworkId, pageIndex, pageSize],
    placeholderData: keepPreviousData,
    queryFn: () => {
      const token = getToken()
      if (!token) throw new ApiRequestError("Unauthorized", "UNAUTHORIZED")
      return listHomeworkSubmissions(homeworkId, pageIndex, pageSize, token)
    },
  })
  const item = paper.data
  const classes = useQuery({
    queryKey: ["classes", "homework-submissions-name"],
    enabled: Boolean(item && !item.is_public),
    queryFn: () => {
      const token = getToken()
      if (!token) throw new ApiRequestError("Unauthorized", "UNAUTHORIZED")
      return listClasses({ page_index: 1, page_size: 100 }, token)
    },
  })
  const errorCode =
    paper.error instanceof ApiRequestError
      ? paper.error.code
      : submissions.error instanceof ApiRequestError
        ? submissions.error.code
        : undefined

  if (paper.isPending) {
    return <Skeleton className="h-[32rem] rounded-[28px] bg-white" />
  }
  if (paper.isError || !item) {
    return (
      <p className="rounded-2xl border border-[#ffd5d5] bg-white px-5 py-4 font-bold text-destructive">
        {translateError(locale, errorCode)}
        {errorCode === "UNAUTHORIZED" ? <> <Link href="/login" className="text-[#3b82f6]">{t.login.title}</Link></> : null}
      </p>
    )
  }

  const className = (classes.data?.classes ?? []).find((entry) => entry.id === item.class_id)?.name
  const due = item.due_date ? copy.due.replace("{date}", formatDay(item.due_date, locale)) : copy.noDue
  const result = submissions.data
  const page = result?.meta.page && result.meta.page > 0 ? result.meta.page : 1
  const totalPages = result?.meta.total_pages && result.meta.total_pages > 0 ? result.meta.total_pages : 1
  const rows = result?.homework_submissions ?? []

  return (
    <div className="flex w-full flex-col gap-4">
      <Link href={item.is_public ? "/dashboard/homeworks?scope=public" : "/dashboard/homeworks?scope=class"} className="inline-flex items-center gap-1 text-sm font-bold text-[#2f9d32]">
        <ChevronLeft className="size-4" />
        {copy.back}
      </Link>
      <article className="overflow-hidden rounded-[28px] border border-[#eef3ee] bg-white shadow-[0_10px_30px_rgba(40,80,40,0.05)]">
        <header className="flex items-start gap-4 bg-[#f3faf4] px-5 py-5 sm:px-7">
          <Image src={homeworkImage(item.id)} alt="" width={88} height={88} className="size-20 shrink-0 rounded-2xl bg-white object-contain" />
          <div className="min-w-0">
            <h1 className="text-[28px] leading-tight font-extrabold text-[#1c1c1c] sm:text-[32px]">{copy.viewSubmissions}</h1>
            <p className="mt-2 text-sm font-medium text-[#5f6b63]">{item.title}</p>
            <p className="mt-1 text-sm font-medium text-[#8b938c]">{copy.submissionsLead}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <span className={item.is_public ? "inline-flex h-7 items-center rounded-full bg-[#e7f6ff] px-3 text-xs font-bold text-[#1d7ab5]" : "inline-flex h-7 items-center rounded-full bg-white px-3 text-xs font-bold text-[#2f9d32]"}>
                {item.is_public ? copy.publicWork : className || copy.classWork}
              </span>
              <span className="inline-flex h-7 items-center rounded-full bg-white px-3 text-xs font-bold text-[#7c4dbe]">
                {copy.questions.replace("{count}", String(item.questions.length))}
              </span>
              <span className="inline-flex h-7 items-center gap-1.5 rounded-full bg-white px-3 text-xs font-bold text-[#6b7280]">
                <CalendarDays className="size-3.5" />
                {due}
              </span>
            </div>
          </div>
        </header>

        <div className="flex flex-col gap-4 px-5 py-5 sm:px-7">
          <div className="flex items-center gap-3">
            <span className="text-sm font-semibold whitespace-nowrap text-[#8b938c]">{copy.pageSize}</span>
            <Select value={String(pageSize)} items={pageSizes.map((size) => ({ value: String(size), label: String(size) }))} onValueChange={(value) => { if (value) setPageSize(Number(value)) }}>
              <SelectTrigger className="w-24 normal-case tracking-normal" style={{ height: 40, borderColor: "#e8e8e8", textTransform: "none", fontWeight: 700 }}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {pageSizes.map((size) => <SelectItem key={size} value={String(size)}>{size}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>

          {submissions.isError ? (
            <p className="rounded-2xl border border-[#ffd5d5] bg-[#fff8f8] px-5 py-4 font-bold text-destructive">
              {translateError(locale, errorCode)}
              {errorCode === "UNAUTHORIZED" ? <> <Link href="/login" className="text-[#3b82f6]">{t.login.title}</Link></> : null}
            </p>
          ) : submissions.isPending ? (
            <p className="py-8 text-center text-sm font-bold text-[#8b938c]">{copy.submissionsLoading}</p>
          ) : rows.length === 0 ? (
            <p className="py-8 text-center text-sm font-bold text-[#8b938c]">{copy.submissionsEmpty}</p>
          ) : (
            <ul className="flex flex-col gap-3">
              {rows.map((row) => (
                <SubmissionCard
                  key={row.id}
                  row={row}
                  bank={bank}
                  copy={copy}
                  locale={locale}
                  open={openId === row.id}
                  onToggle={() => setOpenId((current) => (current === row.id ? null : row.id))}
                />
              ))}
            </ul>
          )}

          {result && result.meta.total > 0 ? (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm font-bold text-[#6b7280]">{copy.page.replace("{page}", String(page)).replace("{totalPages}", String(totalPages))}</p>
              <div className="flex gap-2">
                <Button type="button" variant="outline" size="sm" disabled={page <= 1} onClick={() => setPageIndex(page - 1)}>
                  <ChevronLeft />
                  {copy.prev}
                </Button>
                <Button type="button" variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPageIndex(page + 1)}>
                  {copy.nextPage}
                  <ChevronRight />
                </Button>
              </div>
            </div>
          ) : null}
        </div>
      </article>
    </div>
  )
}

function SubmissionCard({
  row,
  bank,
  copy,
  locale,
  open,
  onToggle,
}: {
  row: TeacherHomeworkSubmission
  bank: QuestionBankCopy
  copy: HomeworkCopy
  locale: "vi" | "en"
  open: boolean
  onToggle: () => void
}) {
  const name = row.student_name?.trim() || row.submitted_by.trim() || copy.guestName
  const submitted = row.submitted_at ? copy.submittedAt.replace("{time}", formatDateTime(row.submitted_at, locale)) : ""

  return (
    <li className="rounded-[22px] border border-[#eef3ee] bg-[#fcfefc]">
      <button type="button" onClick={onToggle} className="flex w-full items-center gap-3 px-4 py-4 text-left">
        <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-[#e9f8e4] text-[#2f9d32]">
          <ClipboardList className="size-5" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-base font-extrabold text-[#1c1c1c]">{name}</span>
          {submitted ? <span className="mt-1 block text-xs font-semibold text-[#8b938c]">{submitted}</span> : null}
        </span>
        <span className="flex h-[4.5rem] w-[8.5rem] shrink-0 items-center justify-center rounded-[20px] bg-[#e9f8e8]">
          <span className="text-center">
            <span className="block text-[22px] leading-none font-extrabold text-[#1c1c1c] tabular-nums">{formatPoints(row.total_score)}/{formatPoints(row.max_score)}</span>
            <span className="mt-1 block text-xs font-semibold text-[#7d8a78]">{copy.averageShort}</span>
          </span>
        </span>
        <ChevronDown className={open ? "size-5 shrink-0 rotate-180 text-[#8b938c]" : "size-5 shrink-0 text-[#8b938c]"} />
      </button>
      {open ? (
        <ol className="flex flex-col gap-3 border-t border-[#eef3ee] px-4 py-4">
          {row.student_answers.map((answer, index) => (
            <li key={`${answer.question.id}-${index}`} className="rounded-[18px] border border-[#eef3ee] bg-white px-4 py-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#e9f8e4] text-sm font-extrabold text-[#2f9d32]">{index + 1}</span>
                <span className="text-xs font-bold text-[#8b938c]">{questionTypeLabel(bank, answer.question.type)}</span>
                <span className={answer.is_correct ? "ml-auto rounded-full bg-[#e9f8e4] px-2.5 py-1 text-xs font-extrabold text-[#2f9d32]" : "ml-auto rounded-full bg-[#ffecec] px-2.5 py-1 text-xs font-extrabold text-[#d64545]"}>
                  {answer.is_correct ? copy.correct : copy.incorrect}
                </span>
                <span className="text-xs font-bold text-[#6b7280] tabular-nums">{formatPoints(answer.score)}/{formatPoints(answer.max_score)}</span>
              </div>
              <p className="mt-3 text-base font-extrabold text-[#1c1c1c]">{answer.question.content.question}</p>
              <p className="mt-3 text-sm font-semibold text-[#4b5563]">
                <span className="font-extrabold text-[#1c1c1c]">{copy.studentChose}. </span>
                {chosenText(answer, bank)}
              </p>
              <p className="mt-1.5 text-sm font-semibold text-[#2f9d32]">
                <span className="font-extrabold">{copy.correctAnswer}. </span>
                {answerText(answer.question, bank)}
              </p>
              {answer.question.explanation?.text ? (
                <p className="mt-2 text-sm font-semibold text-[#6b7280]">
                  <span className="font-extrabold text-[#2f9d32]">{copy.solution}. </span>
                  {answer.question.explanation.text}
                </p>
              ) : null}
            </li>
          ))}
        </ol>
      ) : null}
    </li>
  )
}

function chosenText(answer: TeacherHomeworkAnswer, bank: QuestionBankCopy) {
  const item = answer.question
  if (item.type === "ordering") return orderAnswerText(item.content.items, answer.selected_order) || "—"
  if (item.type === "multiple_choice") {
    const options = item.content.options ?? []
    const index = answer.selected_index
    if (index == null) return "—"
    return `${optionLetters[index] ?? index + 1}. ${options[index] ?? ""}`
  }
  if (item.type === "matching") {
    const rightText = new Map((item.content.right_items ?? []).map((entry) => [entry.id, entry.text]))
    const pairs = answer.selected_pairs ?? []
    if (pairs.length === 0) return "—"
    return pairs
      .map((pair) => {
        const left = item.content.left_items?.find((entry) => entry.id === pair.left_id)?.text ?? pair.left_id
        return `${left} → ${rightText.get(pair.right_id) ?? pair.right_id}`
      })
      .join(" · ")
  }
  if (answer.selected_bool == null) return "—"
  return answer.selected_bool ? bank.trueLabel : bank.falseLabel
}

function formatPoints(value: number) {
  return Number.isInteger(value) ? String(value) : value.toFixed(2)
}

function formatDay(value: string, locale: "vi" | "en") {
  const date = new Date(`${value}T00:00:00Z`)
  if (Number.isNaN(date.getTime())) return value
  return formatParts(date, locale, false)
}

function formatDateTime(value: string, locale: "vi" | "en") {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return formatParts(date, locale, true)
}

function formatParts(date: Date, locale: "vi" | "en", withTime: boolean) {
  const parts = new Intl.DateTimeFormat(locale === "vi" ? "vi-VN" : "en-GB", {
    timeZone: "Asia/Ho_Chi_Minh",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    ...(withTime ? { hour: "2-digit" as const, minute: "2-digit" as const, hour12: false } : {}),
  }).formatToParts(date)
  const pick = (type: Intl.DateTimeFormatPartTypes) => parts.find((part) => part.type === type)?.value ?? ""
  const day = `${pick("day")}/${pick("month")}/${pick("year")}`
  if (!withTime) return day
  return `${day} ${pick("hour")}:${pick("minute")}`
}

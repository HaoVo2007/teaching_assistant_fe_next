"use client"

import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  Check,
  ChevronLeft,
  ClipboardList,
  FolderPlus,
  Library,
} from "lucide-react"
import type { ReactNode } from "react"
import Link from "next/link"
import { OrderingAnswer } from "@/components/dashboard/ordering-fields"
import { useQuery } from "@tanstack/react-query"
import {
  difficultyLabel,
  gradeLabel,
  questionBankCopy,
  questionTypeLabel,
} from "@/lib/i18n/question-bank-copy"
import { useLanguage } from "@/lib/i18n/language"
import { getToken } from "@/lib/api/auth"
import { translateError } from "@/lib/i18n/dictionaries"
import { effectiveScope } from "@/lib/api/question-scope"
import { ApiRequestError } from "@/lib/api/errors"
import { QuestionMetadata, ScopeBadge, VerificationBadge } from "./question-scope"
import { getQuestionSummary, type QuestionSummary } from "@/lib/api/question"
import { orderAnswerText } from "@/lib/ordering"

const optionLetters = ["A", "B", "C", "D", "E", "F", "G", "H"]

export function QuestionDetailView({ questionId }: { questionId: string }) {
  const { locale } = useLanguage()
  const copy = questionBankCopy[locale]
  const summaryQuery = useQuery({
    queryKey: ["question-summary", questionId],
    queryFn: () => {
      const token = getToken()
      if (!token) throw new ApiRequestError("Unauthorized", "UNAUTHORIZED")
      return getQuestionSummary(questionId, token)
    }
  })

  const summary = summaryQuery.data ?? null
  const question = summaryQuery.data?.question ?? null
  const shared = question && effectiveScope(question.scope) === "shared"
  const stats = shared ? null : summaryQuery.data?.stats ?? null
  const usage = summaryQuery.data?.usage ?? null
  const options = question?.content.options ?? []
  const correctLetter = optionLetters[question?.answer.correct_index ?? 0] ?? "A"
  const correctText = !question
    ? ""
    : question.type === "multiple_choice"
      ? `${correctLetter}: ${options[question.answer.correct_index ?? 0] ?? ""}`
      : question.answer.correct_bool
        ? copy.trueLabel
        : copy.falseLabel
  const rate = stats ? percentOf(stats.correct_rate) : null

  return (
    <div className="@container flex min-w-0 flex-col gap-5">
      <div>
        <Link href="/dashboard/questions" className="inline-flex items-center gap-1 text-sm font-bold text-[#2f9d32]">
          <ChevronLeft className="size-4" />
          {copy.detailBack}
        </Link>
        <h1 className="mt-3 text-[32px] leading-none font-extrabold text-[#1c1c1c]">{copy.detailTitle}</h1>
        <p className="mt-2 text-sm font-medium text-[#8b938c]">{copy.detailLead}</p>
      </div>

      {summaryQuery.isError && <p role="alert" className="text-sm font-bold text-destructive">
        {translateError(locale, summaryQuery.error instanceof ApiRequestError ? summaryQuery.error.code : undefined)}
      </p>}
      <div className="grid items-start gap-5 @min-[49rem]:grid-cols-[minmax(0,1.5fr)_minmax(0,0.9fr)]">
        <section className="min-w-0 rounded-[24px] border border-[#eef3ee] bg-white p-4 shadow-[0_8px_24px_rgba(40,80,40,0.04)] sm:p-5">
          {question ? (
            <>
              <div className="flex flex-wrap items-center gap-2">
                <ScopeBadge scope={question.scope} />
                <VerificationBadge status={question.review_status} />
                <span className="inline-flex h-6 items-center rounded-full bg-[#e7f6e4] px-2.5 text-xs font-bold text-[#3d8f2e]">
                  {copy.subjects[question.subject]}
                </span>
                <span className="inline-flex h-6 items-center rounded-full bg-[#f3f4f6] px-2.5 text-xs font-bold text-[#4b5563]">
                  {gradeLabel(copy, question.grade)}
                </span>
                <span className={`inline-flex h-6 items-center rounded-full px-2.5 text-xs font-bold ${difficultyClass(question.difficulty)}`}>
                  {difficultyLabel(copy, question.difficulty)}
                </span>
                <span className="inline-flex h-6 items-center rounded-full bg-[#f3f4f6] px-2.5 text-xs font-bold text-[#4b5563]">
                  {questionTypeLabel(copy, question.type)}
                </span>
              </div>
              <p className="mt-4 wrap-break-word text-lg font-extrabold text-[#1c1c1c]">{question.content.question}</p>
              {question.type === "multiple_choice" ? (
                <ul className="mt-4 flex flex-col gap-2">
                  {options.map((option, index) => {
                    const correct = index === question.answer.correct_index
                    return (
                      <li
                        key={`${question.id}-${index}`}
                        className={
                          correct
                            ? "flex items-center gap-3 rounded-2xl border border-[#7dce63] bg-[#f3fbf4] px-3 py-2 text-sm font-bold text-[#2f9d32]"
                            : "flex items-center gap-3 rounded-2xl border border-[#ececec] px-3 py-2 text-sm font-semibold text-[#4b5563]"
                        }
                      >
                        <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-white text-xs font-extrabold text-[#9aa39a]">
                          {optionLetters[index] ?? index + 1}
                        </span>
                        <span className="min-w-0 flex-1 wrap-break-word">{option}</span>
                        {correct ? <Check className="size-4 shrink-0" /> : null}
                      </li>
                    )
                  })}
                </ul>
              ) : null}
              {question.type === "matching" ? (
                <MatchingDetail question={question} />
              ) : question.type === "ordering" ? (
                <OrderingAnswer items={question.content.items} order={question.answer.correct_order} label={copy.orderingCorrect} />
              ) : (
                <p className="mt-4 text-sm font-bold text-[#2f9d32]">{copy.correctLine.replace("{answer}", correctText)}</p>
              )}
              {question.explanation?.text ? (
                <p className="mt-2 text-sm text-[#6b7280]">
                  <span className="font-bold text-[#4b5563]">{copy.explanation}: </span>
                  {question.explanation.text}
                </p>
              ) : null}
              {!shared && <QuestionMetadata item={question} curriculumOnly detail />}
              <p className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#8b938c]">
                <CalendarDays className="size-4" />
                {formatDay(question.created_at, locale)}
              </p>
            </>
          ) : (
            <div className="flex min-h-40 items-center gap-4 text-[#8b938c]">
              <span className="grid size-16 shrink-0 place-items-center rounded-2xl bg-[#f3f4f6]">
                <BookOpen className="size-7" />
              </span>
              <p className="font-bold">{copy.detailNoContent}</p>
            </div>
          )}
        </section>

        {shared ? (
          <section className="min-w-0 rounded-[24px] border border-[#eef3ee] bg-white p-4 shadow-[0_8px_24px_rgba(40,80,40,0.04)] sm:p-5">
            <h2 className="text-base font-extrabold text-[#1c1c1c]">{locale === "vi" ? "Thông tin câu hỏi" : "Question information"}</h2>
            <div className="mt-3"><QuestionMetadata item={question} curriculumOnly detail /></div>
            <p className="mt-3 rounded-xl bg-[#f3f4f6] p-3 text-sm text-muted-foreground">
              {locale === "vi" ? "Chưa có số liệu thống kê cho câu hỏi công khai." : "Statistics are unavailable for public questions."}
            </p>
          </section>
        ) : <section className="@container min-w-0 rounded-[24px] border border-[#eef3ee] bg-white p-4 shadow-[0_8px_24px_rgba(40,80,40,0.04)] sm:p-5">
          <h2 className="text-base font-extrabold text-[#1c1c1c]">{copy.accuracy}</h2>
          <div className="mt-4 flex flex-col items-start gap-4 @min-[16rem]:flex-row @min-[16rem]:items-center">
            <RateRing rate={rate} />
            <div className="grid w-full min-w-0 flex-1 grid-cols-2 gap-3">
              <Metric label={copy.detailCorrectCount} value={stats ? String(stats.correct_count) : "—"} tone="text-[#22a34a]" />
              <Metric label={copy.detailIncorrectCount} value={stats ? String(stats.incorrect_count) : "—"} tone="text-[#d64545]" />
              <Metric label={copy.answersShort} value={stats ? String(stats.submission_count) : "—"} tone="text-[#1c1c1c]" />
              <Metric label={copy.correctShort} value={rate == null ? "—" : `${rate}%`} tone="text-[#22a34a]" />
            </div>
          </div>
          <div className="mt-5">
            <SplitBar classCount={stats?.class_submission_count ?? null} publicCount={stats?.public_submission_count ?? null} />
            <div className="mt-2 flex flex-wrap justify-between gap-x-3 gap-y-1 text-xs font-semibold text-[#7d8a78]">
              <span>{copy.detailClassAnswers}: {stats ? stats.class_submission_count : "—"}</span>
              <span>{copy.detailPublicAnswers}: {stats ? stats.public_submission_count : "—"}</span>
            </div>
          </div>
          {usage ? (
            <div className="mt-4 flex flex-wrap gap-2">
              <Flag on={usage.in_question_set} label={copy.detailInSet} />
              <Flag on={usage.in_submission} label={copy.detailInSubmission} />
              <Flag on={usage.can_edit} label={usage.can_edit ? copy.detailCanEdit : copy.detailCannotEdit} />
              <Flag on={usage.can_delete} label={usage.can_delete ? copy.detailCanDelete : copy.detailCannotDelete} />
            </div>
          ) : null}
        </section>}
      </div>

      {!shared && <><section className="rounded-[24px] border border-[#eef3ee] bg-white p-5 shadow-[0_8px_24px_rgba(40,80,40,0.04)]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base font-extrabold text-[#1c1c1c]">{copy.detailChart}</h2>
          <div className="flex items-center gap-4 text-xs font-bold text-[#6b7280]">
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2.5 rounded-full bg-[#2FCB4E]" />
              {copy.detailChartCorrect}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2.5 rounded-full bg-[#d5dde8]" />
              {copy.detailChartOther}
            </span>
          </div>
        </div>
        <AnswerChart summary={summary} emptyLabel={copy.detailNoAnswers} trueLabel={copy.trueLabel} falseLabel={copy.falseLabel} />
      </section>

      <section className="grid gap-5 lg:grid-cols-2">
        <UsageList
          icon={<Library className="size-4" />}
          title={copy.detailSets}
          empty={copy.detailNoSets}
          items={(usage?.question_sets ?? []).map((item) => ({
            id: item.id,
            title: item.title,
            description: item.description,
            meta: copy.detailUpdated.replace("{date}", formatDay(item.updated_at, locale)),
          }))}
        />
        <UsageList
          icon={<ClipboardList className="size-4" />}
          title={copy.detailHomeworks}
          empty={copy.detailNoHomeworks}
          items={(usage?.homeworks ?? []).map((item) => ({
            id: item.id,
            title: item.title,
            description: item.description,
            meta: item.due_date ? copy.detailDue.replace("{date}", formatDay(item.due_date, locale)) : "",
            badge: item.is_public ? copy.detailPublic : copy.detailClasswork,
          }))}
        />
      </section></>}
    </div>
  )
}

function MatchingDetail({ question }: { question: QuestionSummary["question"] }) {
  const left = question.content.left_items ?? []
  const rightText = new Map((question.content.right_items ?? []).map((item) => [item.id, item.text]))
  const pairByLeft = new Map((question.answer.pairs ?? []).map((pair) => [pair.left_id, pair.right_id]))

  return (
    <ul className="mt-4 flex flex-col gap-2">
      {left.map((item, index) => (
        <li key={item.id} className="flex items-center gap-3 rounded-2xl border border-[#7dce63] bg-[#f3fbf4] px-3 py-2 text-sm font-bold">
          <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-white text-xs font-extrabold text-[#9aa39a]">{index + 1}</span>
          <span className="min-w-0 flex-1 text-[#1c1c1c]">{item.text}</span>
          <ArrowRight className="size-4 shrink-0 text-[#2f9d32]" />
          <span className="min-w-0 flex-1 text-[#2f9d32]">{rightText.get(pairByLeft.get(item.id) ?? "") ?? ""}</span>
          <Check className="size-4 shrink-0 text-[#2f9d32]" />
        </li>
      ))}
    </ul>
  )
}

function AnswerChart({
  summary,
  emptyLabel,
  trueLabel,
  falseLabel,
}: {
  summary: QuestionSummary | null
  emptyLabel: string
  trueLabel: string
  falseLabel: string
}) {
  if (!summary) {
    return <p className="mt-8 mb-6 text-center text-sm font-bold text-[#8b938c]">{emptyLabel}</p>
  }
  const rows = summary.question.type === "true_false"
    ? [
        { key: "true", label: trueLabel, count: summary.stats.true_false_count.true_count, correct: summary.question.answer.correct_bool === true },
        { key: "false", label: falseLabel, count: summary.stats.true_false_count.false_count, correct: summary.question.answer.correct_bool === false },
      ]
    : summary.question.type === "matching"
      ? matchingChartRows(summary)
      : summary.question.type === "ordering"
        ? (summary.stats.ordering_counts ?? []).map((entry) => ({
            key: JSON.stringify(entry.order),
            label: orderAnswerText(summary.question.content.items, entry.order),
            count: entry.count,
            correct: entry.correct,
          }))
        : (summary.question.content.options ?? []).map((option, index) => {
            const found = summary.stats.option_counts.find((item) => item.index === index)
            return {
              key: String(index),
              label: `${optionLetters[index] ?? index + 1}. ${option}`,
              count: found?.count ?? 0,
              correct: found?.correct ?? index === summary.question.answer.correct_index,
            }
          })
  if (rows.length === 0) {
    return <p className="mt-8 mb-6 text-center text-sm font-bold text-[#8b938c]">{emptyLabel}</p>
  }
  const max = Math.max(...rows.map((row) => row.count), 1)
  const total = rows.reduce((sum, row) => sum + row.count, 0)
  return (
    <div className="mt-5 flex flex-col gap-3">
      {total === 0 ? <p className="text-sm font-bold text-[#8b938c]">{emptyLabel}</p> : null}
      {rows.map((row) => (
        <div key={row.key} className="grid items-center gap-3 sm:grid-cols-[minmax(0,16rem)_1fr_auto]">
          <span className={summary.question.type === "ordering" ? "wrap-break-word text-sm font-bold text-[#2c2c2c]" : "truncate text-sm font-bold text-[#2c2c2c]"}>{row.label}</span>
          <span className="h-3 overflow-hidden rounded-full bg-[#f3f5f7]">
            <span
              className="block h-full rounded-full"
              style={{ width: `${(row.count / max) * 100}%`, background: row.correct ? "#2FCB4E" : "#d5dde8" }}
            />
          </span>
          <span className="text-sm font-extrabold text-[#1c1c1c]">{row.count}</span>
        </div>
      ))}
    </div>
  )
}

function matchingChartRows(summary: QuestionSummary) {
  const leftItems = summary.question.content.left_items ?? []
  const rightItems = summary.question.content.right_items ?? []
  const leftText = new Map(leftItems.map((item) => [item.id, item.text]))
  const rightText = new Map(rightItems.map((item) => [item.id, item.text]))
  const leftOrder = new Map(leftItems.map((item, index) => [item.id, index]))
  const rightOrder = new Map(rightItems.map((item, index) => [item.id, index]))
  return [...(summary.stats.pair_counts ?? [])]
    .sort((a, b) => {
      const leftDiff = (leftOrder.get(a.left_id) ?? 0) - (leftOrder.get(b.left_id) ?? 0)
      if (leftDiff !== 0) return leftDiff
      return (rightOrder.get(a.right_id) ?? 0) - (rightOrder.get(b.right_id) ?? 0)
    })
    .map((pair) => ({
      key: `${pair.left_id}-${pair.right_id}`,
      label: `${leftText.get(pair.left_id) ?? pair.left_id} → ${rightText.get(pair.right_id) ?? pair.right_id}`,
      count: pair.count,
      correct: pair.correct,
    }))
}

function UsageList({
  icon,
  title,
  empty,
  items,
}: {
  icon: ReactNode
  title: string
  empty: string
  items: { id: string; title: string; description?: string | null; meta: string; badge?: string }[]
}) {
  return (
    <section className="rounded-[24px] border border-[#eef3ee] bg-white p-5 shadow-[0_8px_24px_rgba(40,80,40,0.04)]">
      <h2 className="inline-flex items-center gap-2 text-base font-extrabold text-[#1c1c1c]">
        {icon}
        {title}
      </h2>
      {items.length === 0 ? (
        <p className="mt-4 flex items-center gap-2 text-sm font-bold text-[#8b938c]">
          <FolderPlus className="size-4" />
          {empty}
        </p>
      ) : (
        <ul className="mt-4 flex flex-col gap-3">
          {items.map((item) => (
            <li key={item.id} className="rounded-2xl bg-[#f7faf7] px-4 py-3">
              <div className="flex items-start justify-between gap-3">
                <p className="font-extrabold text-[#1c1c1c]">{item.title}</p>
                {item.badge ? (
                  <span className="shrink-0 rounded-full bg-white px-2 py-1 text-xs font-bold text-[#2f9d32]">{item.badge}</span>
                ) : null}
              </div>
              {item.description ? <p className="mt-1 text-sm text-[#6b7280]">{item.description}</p> : null}
              {item.meta ? <p className="mt-2 text-xs font-semibold text-[#8b938c]">{item.meta}</p> : null}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

function RateRing({ rate }: { rate: number | null }) {
  const size = 96
  const stroke = 10
  const radius = (size - stroke) / 2
  const center = size / 2
  const circumference = 2 * Math.PI * radius
  const value = rate == null ? 0 : Math.max(0, Math.min(100, rate))
  const dash = (value / 100) * circumference
  return (
    <svg className="shrink-0" width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
      <circle cx={center} cy={center} r={radius} fill="none" stroke="#e7f3e7" strokeWidth={stroke} />
      {rate != null ? (
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke="#2FCB4E"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${dash} ${circumference - dash}`}
          transform={`rotate(-90 ${center} ${center})`}
        />
      ) : null}
      <text x={center} y={center} textAnchor="middle" dominantBaseline="central" fill="#22a34a" fontSize="18" fontWeight="800">
        {rate == null ? "—" : `${rate}%`}
      </text>
    </svg>
  )
}

function SplitBar({ classCount, publicCount }: { classCount: number | null; publicCount: number | null }) {
  const total = (classCount ?? 0) + (publicCount ?? 0)
  const classWidth = total === 0 ? 0 : ((classCount ?? 0) / total) * 100
  const publicWidth = total === 0 ? 0 : ((publicCount ?? 0) / total) * 100
  return (
    <div className="flex h-2.5 overflow-hidden rounded-full bg-[#e7eee7]">
      {classWidth > 0 ? <span className="h-full bg-[#2FCB4E]" style={{ width: `${classWidth}%` }} /> : null}
      {publicWidth > 0 ? <span className="h-full bg-[#4C8DFF]" style={{ width: `${publicWidth}%` }} /> : null}
    </div>
  )
}

function Metric({ label, value, tone }: { label: string; value: string; tone: string }) {
  return (
    <div>
      <div className={`text-xl leading-none font-extrabold ${tone}`}>{value}</div>
      <div className="mt-1 text-xs font-semibold text-[#7d8a78]">{label}</div>
    </div>
  )
}

function Flag({ on, label }: { on: boolean; label: string }) {
  return (
    <span className={on
      ? "inline-flex h-7 items-center rounded-full bg-[#e7f8df] px-2.5 text-xs font-bold text-[#2f9d32]"
      : "inline-flex h-7 items-center rounded-full bg-[#f3f4f6] px-2.5 text-xs font-bold text-[#8b938c]"}
    >
      {label}
    </span>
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

function difficultyClass(difficulty: QuestionSummary["question"]["difficulty"]) {
  if (difficulty === "hard") return "bg-[#ffe8e8] text-[#d64545]"
  if (difficulty === "medium") return "bg-[#fff4d6] text-[#b7791f]"
  return "bg-[#e7f6e4] text-[#3d8f2e]"
}

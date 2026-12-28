"use client"

import { useQuery } from "@tanstack/react-query"
import {
  ArrowRight, ArrowUpRight, BookOpenCheck, CalendarDays, ClipboardList,
  LibraryBig, Plus, School, Sparkles, Target,
} from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { useState } from "react"
import { Button, buttonVariants } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { getToken } from "@/lib/api/auth"
import { ApiRequestError } from "@/lib/api/errors"
import { getTeacherOverview, type TeacherOverview } from "@/lib/api/teacher"
import { translateError } from "@/lib/i18n/dictionaries"
import { useLanguage } from "@/lib/i18n/language"
import { overviewCopy } from "@/lib/i18n/overview-copy"
import { cn } from "@/lib/utils"

const publicHomeworkPath = "/dashboard/homeworks?scope=public"
const classHomeworkPath = "/dashboard/homeworks?scope=class"
const timeZone = "Asia/Ho_Chi_Minh"
const panel = "min-w-0 rounded-[24px] border border-[#e2eee5] bg-white p-4 shadow-[0_10px_24px_-18px_#26543a30] sm:p-6"
const heading = "text-lg font-extrabold tracking-tight text-[#1a3428] sm:text-xl"
const muted = "text-sm font-semibold text-[#506b5c]"
const row = "flex min-w-0 items-center gap-3 rounded-xl px-2.5 py-3"
const rowLink = row + " transition-colors hover:bg-[#edf6f0] focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#398757]"

const scopes = ["public", "all", "class"] as const
type Scope = (typeof scopes)[number]
type Copy = (typeof overviewCopy)[keyof typeof overviewCopy]

function formatDate(value: string, formatter: Intl.DateTimeFormat) {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? "—" : formatter.format(date)
}

function combinedAverage(submissions: TeacherOverview["submission_overview"]) {
  let weighted = 0
  let weight = 0
  for (const kind of ["class", "public"] as const) {
    const count = submissions[kind].submitted_count
    const score = submissions[kind].average_score_percent
    if (score == null || count <= 0) continue
    weighted += score * count
    weight += count
  }
  return weight ? weighted / weight : null
}

export function DashboardHome() {
  const { locale, t } = useLanguage()
  const copy = overviewCopy[locale]
  const overview = useQuery({
    queryKey: ["teacher-overview"],
    gcTime: 0,
    queryFn: ({ signal }) => {
      const token = getToken()
      if (!token) throw new ApiRequestError("Unauthorized", "UNAUTHORIZED")
      return getTeacherOverview(token, signal)
    },
  })
  const data = overview.data
  const errorCode = overview.error instanceof ApiRequestError ? overview.error.code : undefined

  return (
    <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-5 pb-3 sm:gap-6">
      <section aria-labelledby="overview-title" className="relative isolate overflow-hidden rounded-[28px] bg-[#173e30] text-white shadow-[0_14px_28px_-18px_#123a2e80]">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_84%_72%,#4e8763_0%,#285a42_34%,transparent_68%)]" />
        <div className="flex min-h-46 items-center justify-between gap-4 px-5 py-5 sm:px-8 sm:py-6">
          <div className="min-w-0">
            <h1 id="overview-title" className="text-[clamp(1.875rem,5vw,3rem)] leading-[1.1] font-extrabold tracking-[-0.035em]">{copy.title}</h1>
            <p className="mt-2 text-sm leading-relaxed font-semibold text-[#dfede4] sm:text-[15px]">{copy.lead}</p>
            <div className="mt-4 flex flex-nowrap items-center gap-2 overflow-x-auto">
              <Link href="/dashboard/homeworks/new" className="inline-flex h-8 shrink-0 items-center justify-center gap-1.5 rounded-lg bg-[#c8f1af] px-2.5 text-xs font-extrabold whitespace-nowrap text-[#173e30] hover:bg-[#def8ce] focus-visible:ring-2 focus-visible:ring-white">
                <Plus aria-hidden="true" className="size-3.5 shrink-0" />
                {t.nav.homeworkCreate}
              </Link>
              <Link href="/dashboard/homeworks" className="inline-flex h-8 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-white/30 bg-white/7 px-2.5 text-xs font-extrabold whitespace-nowrap hover:bg-white/15 focus-visible:ring-2 focus-visible:ring-white">
                <ClipboardList aria-hidden="true" className="size-3.5 shrink-0 text-[#c8f1af]" />
                {copy.homeworkLink}
              </Link>
            </div>
          </div>
          <Image
            src="/brand/mascot-teacher.webp"
            alt=""
            width={512}
            height={512}
            sizes="(min-width: 1280px) 220px, (min-width: 640px) 160px, 1px"
            className="hidden h-auto max-h-42 w-[27%] max-w-[220px] shrink-0 object-contain drop-shadow-[0_14px_20px_#0e251d55] sm:block"
          />
        </div>
      </section>

      {overview.isPending ? (
        <div role="status" className="grid grid-cols-6 gap-2">
          <span className="sr-only">{copy.loading}</span>
          {[0, 1, 2, 3, 4, 5].map((item) => <Skeleton key={item} className="h-24 rounded-2xl bg-white/80" />)}
        </div>
      ) : overview.isError || !data ? (
        <section aria-label={copy.error} className={panel}>
          <p role="alert" className="font-bold text-destructive">{errorCode ? translateError(locale, errorCode) : copy.error}</p>
          {errorCode === "UNAUTHORIZED" ? (
            <Link href="/login" className={buttonVariants({ variant: "outline", size: "sm", className: "mt-3" })}>{t.login.title}</Link>
          ) : (
            <Button type="button" variant="outline" size="sm" className="mt-3" disabled={overview.isFetching} onClick={() => void overview.refetch()}>{copy.retry}</Button>
          )}
        </section>
      ) : <OverviewContent data={data} />}
    </div>
  )
}

function OverviewContent({ data }: { data: TeacherOverview }) {
  const { locale, t } = useLanguage()
  const copy = overviewCopy[locale]
  const [scope, setScope] = useState<Scope>("all")
  const language = locale === "vi" ? "vi-VN" : "en-GB"
  const number = new Intl.NumberFormat(language, { maximumFractionDigits: 2 })
  const percent = new Intl.NumberFormat(language, { style: "percent", maximumFractionDigits: 2 })
  const day = new Intl.DateTimeFormat(language, { timeZone, day: "2-digit", month: "2-digit", year: "numeric" })
  const time = new Intl.DateTimeFormat(language, { timeZone, day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
  const scopeLabels = { public: copy.publicWork, class: copy.classWork, all: copy.allScopes }

  function matchesScope(isPublic?: boolean) {
    return scope === "all" || isPublic === (scope === "public")
  }

  const { summary, submission_overview: submissions } = data
  const classScore = submissions.class.average_score_percent
  const publicScore = submissions.public.average_score_percent
  const overallScore = combinedAverage(submissions)
  const formatScore = (score: number | null | undefined) => score == null ? copy.noScore : percent.format(score / 100)
  const recent = (data.recent_submission ?? []).filter((item) => item.is_submitted && matchesScope(item.homework?.is_public))
  const due = (data.due_soon_homework ?? []).filter((item) => matchesScope(item.is_public))
  const stats = [
    { label: copy.homework, value: number.format(summary.homework_count), caption: copy.homeworkSplit.replace("{class}", number.format(summary.class_homework_count)).replace("{public}", number.format(summary.public_homework_count)), icon: ClipboardList, tone: "bg-[#e5f4eb] text-[#286744]", href: "/dashboard/homeworks" },
    { label: copy.bank, value: number.format(summary.question_count), caption: copy.questions.replace("{count}", number.format(summary.question_count)), icon: LibraryBig, tone: "bg-[#e6f2fd] text-[#286286]", href: "/dashboard/questions" },
    { label: copy.sets, value: number.format(summary.question_sets_count), caption: copy.setsCount.replace("{count}", number.format(summary.question_sets_count)), icon: Sparkles, tone: "bg-[#f0ebfa] text-[#694e96]", href: "/dashboard/question-sets" },
    { label: copy.classes, value: number.format(summary.total_classes), caption: copy.students.replace("{count}", number.format(summary.active_students)), icon: School, tone: "bg-[#fff1db] text-[#876028]", href: "/dashboard/classes" },
    { label: copy.totalSubmissions, value: number.format(submissions.submitted_count), caption: copy.submissionSplit.replace("{class}", number.format(submissions.class.submitted_count)).replace("{public}", number.format(submissions.public.submitted_count)), icon: BookOpenCheck, tone: "bg-[#e5f4eb] text-[#286744]", href: "#overview-distribution" },
    { label: copy.totalAverage, value: overallScore == null ? "—" : percent.format(overallScore / 100), caption: overallScore == null ? copy.noScore : copy.averageSplit.replace("{class}", formatScore(classScore)).replace("{public}", formatScore(publicScore)), icon: Target, tone: "bg-[#e6f2fd] text-[#286286]", href: "#overview-scores" },
  ]

  return (
    <>
      <ul className="grid grid-cols-6 gap-2">
        {stats.map(({ label, value, caption, icon: Icon, tone, href }) => (
          <li key={label} className="min-w-0">
            <Link href={href} title={caption} className="group flex h-full min-w-0 flex-col rounded-2xl border border-[#e2eee5] bg-white p-2.5 shadow-[0_7px_24px_-18px_#26543a30] hover:border-[#99c8aa] focus-visible:ring-2 focus-visible:ring-[#398757]">
              <div className="flex items-center justify-between gap-1">
                <span className={cn("grid size-7 shrink-0 place-items-center rounded-lg", tone)}><Icon aria-hidden="true" className="size-3.5" /></span>
                <ArrowUpRight aria-hidden="true" className="size-3.5 shrink-0 text-[#627d6b] group-hover:text-[#24704a]" />
              </div>
              <p className="mt-2 truncate text-[11px] leading-snug font-bold text-[#486053]">{label}</p>
              <p className="mt-0.5 truncate text-lg leading-none font-extrabold tracking-tight text-[#182e23] tabular-nums sm:text-xl">{value}</p>
              <p className="mt-1 truncate text-[10px] leading-snug font-semibold text-[#536b5c]">{caption}</p>
            </Link>
          </li>
        ))}
      </ul>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] xl:gap-5">
        <SubmissionBreakdown submissions={submissions} copy={copy} number={number} percent={percent} />
        <section id="overview-scores" aria-labelledby="overview-scores-title" className={cn(panel, "scroll-mt-5")}>
          <h2 id="overview-scores-title" className={heading}>{copy.average}</h2>
          <p className={cn(muted, "mt-1")}>{copy.averageHint}</p>
          <dl className="mt-5 grid gap-5">
            {([["all", overallScore, "#1f6b45"], ["class", classScore, "#4d80b6"], ["public", publicScore, "#348457"]] as const).map(([kind, score, color]) => (
              <div key={kind}>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-sm font-bold text-[#25392d]">{scopeLabels[kind]}</dt>
                  <dd className="text-sm font-extrabold text-[#25392d] tabular-nums">{formatScore(score)}</dd>
                </div>
                <div aria-hidden="true" className="mt-2 h-2.5 overflow-hidden rounded-full bg-[#edf3ee]">
                  {score == null ? null : <div className="h-full rounded-full" style={{ width: Math.max(0, Math.min(100, score)) + "%", backgroundColor: color }} />}
                </div>
              </div>
            ))}
          </dl>
        </section>
      </div>

      <section aria-labelledby="overview-watch" className="grid gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="overview-watch" className={heading}>{copy.watch}</h2>
          <div role="group" aria-label={copy.activityScope} className="flex rounded-xl border border-[#dae9de] bg-[#e9f3eb] p-1">
            {scopes.map((choice) => (
              <button
                key={choice}
                type="button"
                aria-pressed={scope === choice}
                onClick={() => setScope(choice)}
                className={cn("min-h-8 rounded-lg px-2.5 text-xs font-extrabold focus-visible:ring-2 focus-visible:ring-[#398757] sm:px-3", scope === choice ? "bg-white text-[#215c3e] shadow-sm" : "text-[#506b5c] hover:text-[#1a3428]")}
              >
                {scopeLabels[choice]}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-4 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] xl:gap-5">
          <section id="overview-recent" aria-labelledby="overview-recent-title" className={cn(panel, "scroll-mt-5")}>
            <h3 id="overview-recent-title" className={heading}>{copy.recent}</h3>
            <p className={cn(muted, "mt-1")}>{copy.recentHint}</p>
            {recent.length ? (
              <ul className="mt-3 divide-y divide-[#edf3ee]">
                {recent.map((item) => {
                  const name = item.student_name?.trim() || copy.unknownStudent
                  const score = item.max_score > 0 ? number.format(item.total_score) + "/" + number.format(item.max_score) : "—"
                  const content = (
                    <>
                      <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-full bg-[#e5f4eb] text-xs font-extrabold text-[#286744]">
                        {name.split(/\s+/).slice(-2).map((word) => word.charAt(0)).join("")}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-extrabold leading-snug text-[#25392d]">{name}</span>
                        <span className="block truncate text-xs font-semibold text-[#536b5c]">{item.homework?.title ?? copy.unknownHomework}</span>
                        <span className="mt-0.5 block text-xs font-semibold text-[#536b5c]">
                          {item.homework ? scopeLabels[item.homework.is_public ? "public" : "class"] + " · " : null}
                          <time dateTime={item.submitted_at}>{formatDate(item.submitted_at, time)}</time>
                        </span>
                      </span>
                      <span className="shrink-0 rounded-lg bg-[#eaf5ed] px-2 py-1 text-xs font-extrabold text-[#286744] tabular-nums">{score}</span>
                    </>
                  )
                  return (
                    <li key={item.id}>
                      {item.homework ? (
                        <Link href={`/dashboard/homeworks/${item.homework.id}/submissions`} className={rowLink}>
                          {content}<ArrowRight aria-hidden="true" className="size-4 shrink-0 text-[#627d6b]" />
                        </Link>
                      ) : <div className={row}>{content}</div>}
                    </li>
                  )
                })}
              </ul>
            ) : <p className={cn(muted, "mt-4 rounded-xl bg-[#f3f8f4] px-4 py-4")}>{copy.noRecent}</p>}
          </section>

          <section aria-labelledby="overview-due-title" className={panel}>
            <h3 id="overview-due-title" className={heading}>{copy.due}</h3>
            {due.length ? (
              <ul className="mt-3 divide-y divide-[#edf3ee]">
                {due.map((item) => (
                  <li key={item.id}>
                    <Link href={`/dashboard/homeworks/${item.id}`} className={rowLink}>
                      <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-[#fff1db] text-[#876028]"><CalendarDays aria-hidden="true" className="size-4" /></span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-extrabold leading-snug text-[#25392d]">{item.title}</span>
                        <span className="block text-xs font-semibold text-[#536b5c]">{scopeLabels[item.is_public ? "public" : "class"]}</span>
                      </span>
                      <time dateTime={item.due_date} className="shrink-0 rounded-lg bg-[#fbf3e5] px-2 py-1 text-xs font-extrabold text-[#725323] tabular-nums">{formatDate(item.due_date, day)}</time>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : <p className={cn(muted, "mt-4 rounded-xl bg-[#f3f8f4] px-4 py-4")}>{copy.noDue}</p>}
            {scope !== "all" ? (
              <Link href={scope === "public" ? publicHomeworkPath : classHomeworkPath} className="mt-4 inline-flex items-center gap-1.5 rounded-md text-sm font-extrabold text-[#25704b] hover:underline focus-visible:ring-2 focus-visible:ring-[#398757]">
                {scope === "public" ? copy.publicHomeworkLink : t.nav.homework}
                <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
            ) : null}
          </section>
        </div>
      </section>
    </>
  )
}

function SubmissionBreakdown({ submissions, copy, number, percent }: {
  submissions: TeacherOverview["submission_overview"]
  copy: Copy
  number: Intl.NumberFormat
  percent: Intl.NumberFormat
}) {
  const publicCount = submissions.public.submitted_count
  const classCount = submissions.class.submitted_count
  const other = Math.max(0, submissions.submitted_count - publicCount - classCount)
  const total = publicCount + classCount + other
  const publicStop = total ? publicCount / total * 100 : 0
  const classStop = total ? (publicCount + classCount) / total * 100 : 0
  const segments = [
    { label: copy.publicWork, value: publicCount, color: "#348457" },
    { label: copy.classWork, value: classCount, color: "#73a7dc" },
    ...(other ? [{ label: copy.unclassified, value: other, color: "#bfcac3" }] : []),
  ]

  return (
    <section id="overview-distribution" aria-labelledby="overview-distribution-title" className={cn(panel, "scroll-mt-5")}>
      <h2 id="overview-distribution-title" className={heading}>{copy.distribution}</h2>
      <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-4">
        <div
          role="img"
          aria-label={copy.chartLabel + " · " + copy.countSubmissions.replace("{count}", number.format(total))}
          className="relative grid size-31 shrink-0 place-items-center rounded-full sm:size-36"
          style={{
            background: total
              ? `conic-gradient(#348457 0% ${publicStop}%, #73a7dc ${publicStop}% ${classStop}%, #bfcac3 ${classStop}% 100%)`
              : "#edf3ee",
          }}
        >
          <span aria-hidden="true" className="grid size-[76%] place-items-center rounded-full bg-white text-xl font-extrabold text-[#1a3428] tabular-nums sm:text-2xl">{number.format(total)}</span>
        </div>
        <dl className="min-w-35 flex-1 space-y-3">
          {segments.map(({ label, value, color }) => (
            <div key={label} className="flex items-center justify-between gap-2">
              <dt className="flex items-center gap-2 text-sm font-bold text-[#25392d]">
                <span aria-hidden="true" className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: color }} />
                {label}
              </dt>
              <dd className="flex items-baseline gap-2 whitespace-nowrap tabular-nums">
                <span className="text-sm font-extrabold text-[#25392d]">{number.format(value)}</span>
                <span className="text-xs font-semibold text-[#536b5c]">{total ? percent.format(value / total) : "—"}</span>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}

"use client"

import { useQuery } from "@tanstack/react-query"
import { CalendarDays, ChevronLeft, Copy } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { useEffect, useState } from "react"
import { toast } from "sonner"
import { QuestionAnswer, homeworkImage } from "@/components/dashboard/homework-questions"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { getToken } from "@/lib/api/auth"
import { listClasses } from "@/lib/api/class"
import { ApiRequestError } from "@/lib/api/errors"
import { homeworkDetail } from "@/lib/api/homework"
import { translateError } from "@/lib/i18n/dictionaries"
import { homeworkCopy } from "@/lib/i18n/homework-copy"
import { useLanguage } from "@/lib/i18n/language"
import { questionBankCopy, questionTypeLabel } from "@/lib/i18n/question-bank-copy"

export function HomeworkDetail({ homeworkId }: { homeworkId: string }) {
  const { locale, t } = useLanguage()
  const copy = homeworkCopy[locale]
  const bank = questionBankCopy[locale]
  const detail = useQuery({
    queryKey: ["homework", homeworkId],
    queryFn: () => {
      const token = getToken()
      if (!token) throw new ApiRequestError("Unauthorized", "UNAUTHORIZED")
      return homeworkDetail(homeworkId, token)
    },
  })
  const item = detail.data
  const [studentLink, setStudentLink] = useState("")
  useEffect(() => {
    if (!item?.is_public) return
    setStudentLink(`${window.location.origin}/homework/${item.id}`)
  }, [item?.id, item?.is_public])
  const classes = useQuery({
    queryKey: ["classes", "homework-detail-name"],
    enabled: Boolean(item && !item.is_public),
    queryFn: () => {
      const token = getToken()
      if (!token) throw new ApiRequestError("Unauthorized", "UNAUTHORIZED")
      return listClasses({ page_index: 1, page_size: 100 }, token)
    },
  })
  const errorCode = detail.error instanceof ApiRequestError ? detail.error.code : undefined

  if (detail.isPending) {
    return <Skeleton className="h-[32rem] rounded-[28px] bg-white" />
  }
  if (detail.isError || !item) {
    return (
      <p className="rounded-2xl border border-[#ffd5d5] bg-white px-5 py-4 font-bold text-destructive">
        {translateError(locale, errorCode)}
        {errorCode === "UNAUTHORIZED" ? <> <Link href="/login" className="text-[#3b82f6]">{t.login.title}</Link></> : null}
      </p>
    )
  }

  const className = (classes.data?.classes ?? []).find((entry) => entry.id === item.class_id)?.name
  const due = item.due_date ? copy.due.replace("{date}", formatDay(item.due_date, locale)) : copy.noDue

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
            <h1 className="text-[28px] leading-tight font-extrabold text-[#1c1c1c] sm:text-[32px]">{item.title}</h1>
            {item.description ? <p className="mt-2 text-sm font-medium text-[#5f6b63]">{item.description}</p> : null}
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
            {item.is_public && studentLink ? (
              <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center">
                <p className="min-w-0 flex-1 break-all rounded-xl bg-white px-3 py-2 text-sm font-semibold text-[#1d7ab5]">{studentLink}</p>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    void navigator.clipboard.writeText(studentLink).then(() => toast.success(copy.copied))
                  }}
                >
                  <Copy />
                  {copy.copyLink}
                </Button>
              </div>
            ) : null}
          </div>
        </header>
        <ol className="flex flex-col gap-4 px-5 py-5 sm:px-7">
          {item.questions.map((question, index) => (
            <li key={`${question.id}-${index}`} className="rounded-[22px] border border-[#eef3ee] bg-[#fcfefc] px-4 py-4">
              <div className="flex items-center gap-2">
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#e9f8e4] text-sm font-extrabold text-[#2f9d32]">{index + 1}</span>
                <span className="text-xs font-bold text-[#8b938c]">{questionTypeLabel(bank, question.type)}</span>
              </div>
              <p className="mt-3 text-base font-extrabold text-[#1c1c1c]">{question.content.question}</p>
              <QuestionAnswer item={question} bank={bank} />
              {question.explanation?.text ? (
                <p className="mt-3 text-sm font-semibold text-[#6b7280]">
                  <span className="font-extrabold text-[#2f9d32]">{copy.solution}. </span>
                  {question.explanation.text}
                </p>
              ) : null}
            </li>
          ))}
        </ol>
      </article>
    </div>
  )
}

function formatDay(value: string, locale: "vi" | "en") {
  const date = new Date(`${value}T00:00:00Z`)
  if (Number.isNaN(date.getTime())) return value
  const parts = new Intl.DateTimeFormat(locale === "vi" ? "vi-VN" : "en-GB", {
    timeZone: "Asia/Ho_Chi_Minh",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).formatToParts(date)
  const pick = (type: Intl.DateTimeFormatPartTypes) => parts.find((part) => part.type === type)?.value ?? ""
  return `${pick("day")}/${pick("month")}/${pick("year")}`
}

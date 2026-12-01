"use client"

import Link from "next/link"
import { useState } from "react"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  className,
  classes,
  formatWhen,
  questionSets,
  submissions,
  type SubmissionItem,
} from "@/lib/dashboard/mock"
import { useLanguage } from "@/lib/i18n/language"
import { cn } from "@/lib/utils"

export function DashboardHome() {
  const { locale, t } = useLanguage()
  const copy = t.dashboard
  const [submission, setSubmission] = useState<SubmissionItem | null>(null)
  const waiting = submissions.length
  const questionCount = questionSets.reduce((sum, item) => sum + item.count, 0)

  return (
    <div className="flex flex-col gap-10">
      <section className="rounded-2xl bg-primary px-6 py-5 text-white shadow-[0_4px_0_0_var(--primary-dark)]">
        <p className="text-sm font-extrabold tracking-wide uppercase">{copy.today}</p>
        <h1 className="mt-1 text-3xl font-extrabold">{copy.greeting}</h1>
        <p className="mt-1 text-[15px] font-bold text-white/90">
          {copy.waiting.replace("{count}", String(waiting))}
        </p>
      </section>

      <section id="progress" className="flex scroll-mt-6 flex-col gap-4">
        <div>
          <h2 className="text-2xl font-extrabold">{copy.progressTitle}</h2>
          <p className="text-sm font-normal text-muted-foreground">{copy.progressHint}</p>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {classes.map((item) => (
            <Link
              key={item.id}
              href={`/dashboard/classes/${item.id}`}
              className="flex flex-col gap-4 rounded-xl border bg-card p-5 shadow-sm hover:border-primary"
            >
              <div className="flex items-start justify-between gap-3">
                <h3 className="text-lg font-bold">{item.name}</h3>
                <span className="text-sm font-bold text-info">{copy.assignedHomework}: {item.homework.length}</span>
              </div>
              <dl className="grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-muted px-3 py-2">
                  <dt className="text-xs font-medium text-muted-foreground">{copy.activeStudents}</dt>
                  <dd className="text-xl font-extrabold">{item.activeStudents}</dd>
                </div>
                <div className="rounded-xl bg-success-soft px-3 py-2">
                  <dt className="text-xs font-medium text-success-foreground">{copy.linkedParents}</dt>
                  <dd className="text-xl font-extrabold text-success-foreground">{item.linkedParents}</dd>
                </div>
              </dl>
              <ul className="flex flex-col gap-3">
                {item.homework.map((homework) => {
                  const missing = item.activeStudents - homework.submitted
                  const rate = Math.round((homework.submitted / item.activeStudents) * 100)
                  return (
                    <li key={homework.id}>
                      <div className="mb-1 flex items-center justify-between gap-3 text-sm">
                        <span className="font-bold">{homework.title}</span>
                        <span className="shrink-0 font-bold">{rate}%</span>
                      </div>
                      <div className="h-3 overflow-hidden rounded-full bg-muted">
                        <div className="h-full rounded-full bg-primary" style={{ width: `${rate}%` }} />
                      </div>
                      <p className="mt-1 text-xs font-medium text-muted-foreground">
                        {homework.submitted} {copy.submitted} · {missing} {copy.notSubmitted}
                      </p>
                    </li>
                  )
                })}
              </ul>
            </Link>
          ))}
        </div>
      </section>

      <section id="submissions" className="flex scroll-mt-6 flex-col gap-4">
        <div>
          <h2 className="text-2xl font-extrabold">{copy.submissionsTitle}</h2>
          <p className="text-sm font-normal text-muted-foreground">{copy.submissionsHint}</p>
        </div>
        <ul className="overflow-hidden rounded-xl border bg-card shadow-sm">
          {submissions.map((item) => (
            <li key={item.id} className="border-b last:border-b-0">
              <button
                type="button"
                onClick={() => setSubmission(item)}
                className="flex w-full items-center gap-3 px-5 py-4 text-left hover:bg-muted"
              >
                <div className="min-w-0 flex-1">
                  <div className="mb-1 flex flex-wrap items-center gap-2">
                    <Badge variant={item.kind === "class" ? "info" : "special"}>
                      {item.kind === "class" ? copy.classWork : copy.publicWork}
                    </Badge>
                    {item.classId ? (
                      <span className="text-xs font-bold text-muted-foreground">{className(item.classId)}</span>
                    ) : null}
                  </div>
                  <p className="font-bold">{item.homeworkTitle}</p>
                  <p className="text-sm font-normal text-muted-foreground">
                    {item.personName}
                    {item.isGuest ? ` · ${copy.guest}` : ""} · {formatWhen(item.submittedAt, locale)}
                  </p>
                </div>
                <p className="text-lg font-extrabold">
                  {item.score}/{item.total}
                </p>
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-xl border bg-card p-5 shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="min-w-0 flex-1">
            <h2 className="text-2xl font-extrabold">{copy.bankTitle}</h2>
            <p className="text-sm font-normal text-muted-foreground">{copy.bankHint}</p>
          </div>
          <div className="flex gap-3">
            <div className="rounded-xl bg-muted px-4 py-2">
              <p className="text-xs font-medium text-muted-foreground">{copy.questionCount}</p>
              <p className="text-xl font-extrabold">{questionCount}</p>
            </div>
            <div className="rounded-xl bg-muted px-4 py-2">
              <p className="text-xs font-medium text-muted-foreground">{copy.setCount}</p>
              <p className="text-xl font-extrabold">{questionSets.length}</p>
            </div>
          </div>
          <Link href="/dashboard/questions" className={cn(buttonVariants({ variant: "outline", size: "sm" }))}>
            {copy.openBank}
          </Link>
        </div>
      </section>

      <Dialog open={submission !== null} onOpenChange={(open) => { if (!open) setSubmission(null) }}>
        <DialogContent className="sm:max-w-xl">
          {submission ? (
            <>
              <DialogHeader>
                <DialogTitle>{submission.homeworkTitle}</DialogTitle>
                <DialogDescription>
                  {submission.personName}
                  {submission.isGuest ? ` · ${copy.guest}` : ""}
                  {submission.classId ? ` · ${className(submission.classId)}` : ""}
                  {" · "}
                  {formatWhen(submission.submittedAt, locale)}
                </DialogDescription>
              </DialogHeader>
              <div className="flex items-center gap-2">
                <Badge variant={submission.kind === "class" ? "info" : "special"}>
                  {submission.kind === "class" ? copy.classWork : copy.publicWork}
                </Badge>
                <p className="font-extrabold">
                  {copy.score} {submission.score}/{submission.total}
                </p>
              </div>
              <ul className="flex max-h-80 flex-col gap-3 overflow-y-auto">
                {submission.answers.map((answer) => {
                  const matched = answer.student === answer.correct
                  return (
                    <li key={answer.prompt} className="rounded-xl border px-4 py-3">
                      <div className="mb-2 flex items-start justify-between gap-3">
                        <p className="font-bold">{answer.prompt}</p>
                        <Badge variant={matched ? "success" : "destructive"}>
                          {matched ? copy.correct : copy.incorrect}
                        </Badge>
                      </div>
                      <p className="text-sm">
                        <span className="text-muted-foreground">{copy.studentAnswer}: </span>
                        {answer.student}
                      </p>
                      <p className="text-sm">
                        <span className="text-muted-foreground">{copy.correctAnswer}: </span>
                        <span className="font-bold">{answer.correct}</span>
                      </p>
                    </li>
                  )
                })}
              </ul>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  )
}

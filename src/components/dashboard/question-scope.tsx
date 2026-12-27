"use client"

import { Globe, LockKeyhole, ShieldCheck } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { QuestionFilterSelect } from "./question-filters"
import type { Question } from "@/lib/api/question"
import { effectiveScope, type CurriculumMetadata, type ScopeSelection } from "@/lib/api/question-scope"
import type { QuestionSetItem } from "@/lib/api/question-set"
import { useLanguage } from "@/lib/i18n/language"
import { difficultyLabel, gradeLabel, questionBankCopy, questionTypeLabel } from "@/lib/i18n/question-bank-copy"

const copy = {
  vi: {
    label: "Phạm vi", all: "Tất cả", shared: "Công khai", private: "Cá nhân",
    verified: "Đã kiểm duyệt", needsTeacherReview: "Cần giáo viên kiểm duyệt", book: "Bộ sách", semester: "Học kỳ",
    topic: "Chủ đề", lesson: "Bài học", objective: "Mục tiêu học tập", sources: "Nguồn",
    sharedSetNotice: "Bộ câu hỏi công khai chỉ có thể xem và sử dụng trong bài tập.",
  },
  en: {
    label: "Visibility", all: "All", shared: "Public", private: "Personal",
    verified: "Verified", needsTeacherReview: "Needs teacher review", book: "Textbook series", semester: "Semester",
    topic: "Topic", lesson: "Lesson", objective: "Learning objective", sources: "Sources",
    sharedSetNotice: "You can view this public set and use it in assignments.",
  },
} as const

export function scopeFilterSummary(locale: "vi" | "en", value: ScopeSelection) {
  return value === "all" ? null : { key: "scope", label: copy[locale].label, value: copy[locale][value] }
}

export function ScopeFilter({ value, onChange }: { value: ScopeSelection; onChange: (value: ScopeSelection) => void }) {
  const { locale } = useLanguage()
  const labels = copy[locale]
  return <QuestionFilterSelect label={labels.label} value={value} onChange={onChange}
    options={(["all", "shared", "private"] as const).map((scope) => ({ value: scope, label: labels[scope] }))} />
}

export function ScopeBadge({ scope }: { scope: Question["scope"] }) {
  const { locale } = useLanguage()
  const value = effectiveScope(scope)
  const Icon = value === "shared" ? Globe : LockKeyhole
  return <Badge variant="outline" className={value === "shared" ? "border-transparent bg-[#e7f1ff] text-[#2057a0]" : "border-transparent bg-[#f3f4f6] text-[#4b5563]"}>
    <Icon aria-hidden="true" />{copy[locale][value]}
  </Badge>
}

export function VerificationBadge({ status }: { status: Question["review_status"] }) {
  const { locale } = useLanguage()
  const value = status?.trim()
  if (value !== "verified" && value !== "needs_teacher_review") return null
  return value === "verified"
    ? <Badge variant="outline" className="border-transparent bg-[#e7f6e4] text-[#236b28]"><ShieldCheck aria-hidden="true" />{copy[locale].verified}</Badge>
    : <Badge variant="outline" className="border-transparent bg-[#fff4d6] text-[#845410]">{copy[locale].needsTeacherReview}</Badge>
}

export function SharedSetNotice() {
  const { locale } = useLanguage()
  return <p className="text-sm text-muted-foreground">{copy[locale].sharedSetNotice}</p>
}

const textbookNames: Record<string, string> = {
  ket_noi_tri_thuc: "Kết nối tri thức với cuộc sống",
  chan_troi_sang_tao: "Chân trời sáng tạo",
  canh_dieu: "Cánh Diều",
}

function curriculum(item: CurriculumMetadata & { lesson?: string }, locale: "vi" | "en") {
  const labels = copy[locale]
  return [
    [labels.book, item.textbook_series && (textbookNames[item.textbook_series] ?? item.textbook_series)],
    [labels.semester, item.semester],
    [labels.topic, item.topic],
    [labels.lesson, item.lesson],
  ] as const
}

function MetadataLine({ fields, compact }: {
  fields: readonly (readonly [string, string | undefined])[]
  compact?: boolean
}) {
  const text = fields.filter(([, value]) => value?.trim()).map(([label, value]) => label ? `${label} · ${value}` : value).join("  •  ")
  if (!text) return null
  return <p title={compact ? text : undefined} className={compact ? "mt-1 line-clamp-2 text-xs text-muted-foreground" : "mt-1 wrap-break-word text-xs text-muted-foreground"}>{text}</p>
}

export function QuestionMetadata({ item, curriculumOnly, detail }: {
  item: Question
  curriculumOnly?: boolean
  detail?: boolean
}) {
  const { locale } = useLanguage()
  const bank = questionBankCopy[locale]
  const labels = copy[locale]
  return <>
    {!curriculumOnly && <MetadataLine fields={[
      ["", bank.subjects[item.subject]],
      ["", item.grade ? gradeLabel(bank, item.grade) : undefined],
      ["", item.difficulty ? difficultyLabel(bank, item.difficulty) : undefined],
      ["", questionTypeLabel(bank, item.type)],
    ]} />}
    <MetadataLine fields={curriculum(item, locale)} compact={!detail} />
    {detail && <MetadataLine fields={[
      [labels.objective, item.learning_objective],
      [labels.sources, item.source_references?.filter(Boolean).join(" · ")],
    ]} />}
  </>
}

export function QuestionSetMetadata({ item, detail }: { item: QuestionSetItem; detail?: boolean }) {
  const { locale } = useLanguage()
  const bank = questionBankCopy[locale]
  const questions = item.questions ?? []
  const distinct = (values: (string | undefined)[]) => [...new Set(values.filter(Boolean))].join(", ")
  return <MetadataLine compact={!detail} fields={[
    [bank.subject, item.subject ? bank.subjects[item.subject] : distinct(questions.map((q) => bank.subjects[q.subject]))],
    [bank.grade, distinct(questions.map((q) => q.grade ? gradeLabel(bank, q.grade) : undefined))],
    [bank.difficulty, distinct(questions.map((q) => q.difficulty ? difficultyLabel(bank, q.difficulty) : undefined))],
    ...curriculum({
      textbook_series: item.textbook_series || distinct(questions.map((q) => q.textbook_series && (textbookNames[q.textbook_series] ?? q.textbook_series))),
      semester: item.semester || distinct(questions.map((q) => q.semester)),
      topic: item.topic || distinct(questions.map((q) => q.topic)),
      lesson: distinct(questions.map((q) => q.lesson)),
    }, locale),
  ]} />
}

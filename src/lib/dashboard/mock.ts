import type { Locale } from "@/lib/i18n/dictionaries"

export type DueState = "overdue" | "today" | "soon"
export type ImportStatus = "processing" | "done" | "error"
export type SubmissionKind = "class" | "public"

export type HomeworkItem = {
  id: string
  title: string
  dueAt: string
  dueState: DueState
  submitted: number
}

export type ClassItem = {
  id: string
  name: string
  activeStudents: number
  linkedParents: number
  homework: HomeworkItem[]
}

export type UnlinkedStudent = {
  id: string
  name: string
  classId: string
  code: string
}

export type ImportJob = {
  fileName: string
  status: ImportStatus
  detail: string
}

export type OpenRoom = {
  code: string
  questionSet: string
}

export type SubmissionAnswer = {
  prompt: string
  student: string
  correct: string
}

export type SubmissionItem = {
  id: string
  kind: SubmissionKind
  homeworkTitle: string
  personName: string
  isGuest: boolean
  score: number
  total: number
  submittedAt: string
  classId?: string
  answers: SubmissionAnswer[]
}

export type QuestionSetItem = {
  id: string
  title: string
  subject: string
  grade: string
  count: number
}

export const classes: ClassItem[] = [
  {
    id: "3a",
    name: "Lớp 3A",
    activeStudents: 28,
    linkedParents: 24,
    homework: [
      {
        id: "hw-multiply",
        title: "Phép nhân trong phạm vi 100",
        dueAt: "2026-11-14T17:00:00+07:00",
        dueState: "overdue",
        submitted: 18,
      },
      {
        id: "hw-length",
        title: "Đo độ dài",
        dueAt: "2026-11-17T17:00:00+07:00",
        dueState: "soon",
        submitted: 21,
      },
      {
        id: "hw-dictation",
        title: "Chính tả tuần 10",
        dueAt: "2026-11-15T17:00:00+07:00",
        dueState: "today",
        submitted: 28,
      },
    ],
  },
  {
    id: "2b",
    name: "Lớp 2B",
    activeStudents: 26,
    linkedParents: 18,
    homework: [
      {
        id: "hw-reading",
        title: "Đọc hiểu: Sự tích hồ Gươm",
        dueAt: "2026-11-13T17:00:00+07:00",
        dueState: "overdue",
        submitted: 11,
      },
      {
        id: "hw-writing",
        title: "Tập viết chữ hoa",
        dueAt: "2026-11-18T17:00:00+07:00",
        dueState: "soon",
        submitted: 20,
      },
    ],
  },
  {
    id: "4c",
    name: "Lớp 4C",
    activeStudents: 30,
    linkedParents: 30,
    homework: [
      {
        id: "hw-rectangle",
        title: "Hình chữ nhật",
        dueAt: "2026-11-15T17:00:00+07:00",
        dueState: "today",
        submitted: 22,
      },
    ],
  },
]

export const unlinkedStudents: UnlinkedStudent[] = [
  { id: "st-1", name: "Trần Minh Khang", classId: "3a", code: "HS-0312" },
  { id: "st-2", name: "Lê Hà My", classId: "2b", code: "HS-0208" },
  { id: "st-3", name: "Phạm Quốc Bảo", classId: "2b", code: "HS-0215" },
]

export const importJob: ImportJob = {
  fileName: "ngan-hang-toan-lop-3.xlsx",
  status: "error",
  detail: "Dòng 12 thiếu đáp án đúng. File dừng ở dòng này, chưa ghi câu nào vào kho.",
}

export const openRoom: OpenRoom = {
  code: "GS-1842",
  questionSet: "Ôn tập Toán tuần 12",
}

export const submissions: SubmissionItem[] = [
  {
    id: "sub-1",
    kind: "public",
    homeworkTitle: "Ôn tập giữa kỳ Toán",
    personName: "Nguyễn An",
    isGuest: true,
    score: 8,
    total: 10,
    submittedAt: "2026-11-15T09:12:00+07:00",
    answers: [
      { prompt: "25 × 4 bằng bao nhiêu?", student: "100", correct: "100" },
      { prompt: "Một hình chữ nhật có 4 góc vuông.", student: "Đúng", correct: "Đúng" },
    ],
  },
  {
    id: "sub-2",
    kind: "class",
    homeworkTitle: "Phép nhân trong phạm vi 100",
    personName: "Trần Minh Khang",
    isGuest: false,
    score: 6,
    total: 10,
    submittedAt: "2026-11-15T08:40:00+07:00",
    classId: "3a",
    answers: [
      { prompt: "7 × 8 bằng bao nhiêu?", student: "54", correct: "56" },
      { prompt: "9 × 6 bằng bao nhiêu?", student: "54", correct: "54" },
    ],
  },
  {
    id: "sub-3",
    kind: "public",
    homeworkTitle: "Ôn tập giữa kỳ Toán",
    personName: "Lê Hà My",
    isGuest: false,
    score: 9,
    total: 10,
    submittedAt: "2026-11-15T08:05:00+07:00",
    answers: [
      { prompt: "25 × 4 bằng bao nhiêu?", student: "100", correct: "100" },
      { prompt: "Số liền sau của 499 là số nào?", student: "500", correct: "500" },
    ],
  },
  {
    id: "sub-4",
    kind: "class",
    homeworkTitle: "Đọc hiểu: Sự tích hồ Gươm",
    personName: "Phạm Gia Hân",
    isGuest: false,
    score: 7,
    total: 10,
    submittedAt: "2026-11-14T20:30:00+07:00",
    classId: "2b",
    answers: [
      { prompt: "Ai trả gươm cho rùa vàng?", student: "Lê Lợi", correct: "Lê Lợi" },
      { prompt: "Hồ Gươm còn có tên là gì?", student: "Hồ Tây", correct: "Hồ Hoàn Kiếm" },
    ],
  },
  {
    id: "sub-5",
    kind: "public",
    homeworkTitle: "Ôn tập giữa kỳ Toán",
    personName: "Minh Anh",
    isGuest: true,
    score: 5,
    total: 10,
    submittedAt: "2026-11-14T17:15:00+07:00",
    answers: [
      { prompt: "25 × 4 bằng bao nhiêu?", student: "80", correct: "100" },
      { prompt: "Một giờ có bao nhiêu phút?", student: "60", correct: "60" },
    ],
  },
]

export const questionSets: QuestionSetItem[] = [
  { id: "set-1", title: "Ôn tập Toán tuần 12", subject: "Toán", grade: "Lớp 3", count: 20 },
  { id: "set-2", title: "Đọc hiểu lớp 2", subject: "Tiếng Việt", grade: "Lớp 2", count: 12 },
  { id: "set-3", title: "Hình học lớp 4", subject: "Toán", grade: "Lớp 4", count: 15 },
]

export function classById(id: string) {
  return classes.find((item) => item.id === id)
}

export function className(id: string) {
  return classById(id)?.name ?? id
}

export const dueHomework = classes.flatMap((item) =>
  item.homework
    .filter((homework) => homework.submitted < item.activeStudents)
    .map((homework) => ({ ...homework, classId: item.id, total: item.activeStudents }))
)

export function formatWhen(iso: string, locale: Locale) {
  const parts = new Intl.DateTimeFormat(locale === "vi" ? "vi-VN" : "en-GB", {
    timeZone: "Asia/Ho_Chi_Minh",
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date(iso))
  const pick = (type: Intl.DateTimeFormatPartTypes) => parts.find((part) => part.type === type)?.value ?? ""
  return `${pick("hour")}:${pick("minute")} ${pick("day")}/${pick("month")}`
}

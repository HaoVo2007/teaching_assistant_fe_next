import { ApiRequestError } from "./errors"
import { type Question, type QuestionType } from "./question"
import { type ApiResponse } from "./types"

export type Homework = {
  id: string
  class_id: string
  is_public: boolean
  title: string
  description: string | null
  due_date: string
  questions: Question[]
  created_at: string
  updated_at: string
}

export type HomeworkListMeta = {
  page: number
  limit: number
  total: number
  total_pages: number
}

export type HomeworkListQuery = {
  page_index: number
  page_size: number
  search?: string
  is_public?: boolean
}

export type HomeworkListResponse = {
  homeworks: Homework[]
  meta: HomeworkListMeta
}

export type HomeworkInput = {
  title: string
  description?: string
  is_public: boolean
  class_id?: string
  question_ids: string[]
  due_date?: string | null
}

export type HomeworkUpdate = {
  class_id: string
  title: string
  description: string
  question_ids: string[]
  question_set_id: string
  due_date: string
}

export type DownloadQuestion = {
  type: QuestionType
  content: Question["content"]
  answer: Question["answer"]
  explanation?: { text: string } | null
}

export type HomeworkDownload = {
  title: string
  subject_title: string
  description: string
  include_answer: boolean
  questions: DownloadQuestion[]
}

export type PublicAnswer = {
  question_id: string
  selected_index?: number
  selected_bool?: boolean
  selected_pairs?: { left_id: string; right_id: string }[]
}

export type PublicSubmission = {
  id: string
  student_name: string | null
  total_score: number
  max_score: number
  student_answers: {
    question: { id: string }
    is_correct: boolean
    score: number
    max_score: number
  }[]
}

async function readResult<T>(response: Response) {
  const result = (await response.json()) as ApiResponse<T>
  if (!result.success) throw new ApiRequestError(result.message, result.error.code)
  return result.data
}

function authHeaders(token: string) {
  return {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  }
}

export async function listHomeworks(query: HomeworkListQuery, token: string) {
  const params = new URLSearchParams({
    page_index: String(query.page_index),
    page_size: String(query.page_size),
  })
  const search = query.search?.trim()
  if (search) params.set("search", search)
  if (query.is_public) params.set("is_public", "true")
  const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/homeworks?${params.toString()}`, {
    headers: { Authorization: `Bearer ${token}` },
  })
  return readResult<HomeworkListResponse>(response)
}

export async function homeworkDetail(homeworkId: string, token: string) {
  const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/homeworks/${homeworkId}`, {
    headers: { Authorization: `Bearer ${token}` },
  })
  return readResult<Homework>(response)
}

export async function createHomework(input: HomeworkInput, token: string) {
  const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/homeworks`, {
    method: "POST",
    headers: authHeaders(token),
    body: JSON.stringify({
      title: input.title.trim(),
      description: input.description?.trim() ?? "",
      is_public: input.is_public,
      ...(input.is_public ? {} : { class_id: input.class_id }),
      question_ids: input.question_ids,
      due_date: input.due_date || null,
    }),
  })
  return readResult<null>(response)
}

export async function updateHomework(homeworkId: string, input: HomeworkUpdate, token: string) {
  const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/homeworks/${homeworkId}`, {
    method: "PUT",
    headers: authHeaders(token),
    body: JSON.stringify({
      class_id: input.class_id,
      title: input.title,
      description: input.description,
      question_ids: input.question_ids,
      question_set_id: input.question_set_id,
      due_date: input.due_date,
    }),
  })
  return readResult<null>(response)
}

export async function deleteHomework(homeworkId: string, token: string) {
  const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/homeworks/${homeworkId}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  })
  return readResult<null>(response)
}

function docxName(header: string | null) {
  const starred = header ? /filename\*=UTF-8''([^;]+)/i.exec(header) : null
  const plain = header ? /filename="?([^";]+)"?/i.exec(header) : null
  const raw = decodeURIComponent((starred?.[1] ?? plain?.[1] ?? "homework.docx").trim())
  return raw.toLowerCase().endsWith(".docx") ? raw : "homework.docx"
}

export async function downloadHomework(input: HomeworkDownload, token: string) {
  const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/homeworks/download`, {
    method: "POST",
    headers: authHeaders(token),
    body: JSON.stringify({
      title: input.title,
      subject_title: input.subject_title,
      description: input.description,
      include_answer: input.include_answer,
      questions: input.questions.map((item) => ({
        type: item.type,
        content: item.content,
        answer: item.answer,
        explanation: item.explanation?.text ? { text: item.explanation.text } : null,
      })),
    }),
  })
  if (!response.ok) await readResult<null>(response)
  const blob = await response.blob()
  return { blob, filename: docxName(response.headers.get("Content-Disposition")) }
}

export async function publicHomework(homeworkId: string) {
  const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/public-homeworks/${homeworkId}`)
  return readResult<Homework>(response)
}

export async function submitPublicHomework(homeworkId: string, studentName: string, answers: PublicAnswer[]) {
  const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/public-homework-submissions`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      homework_id: homeworkId,
      student_name: studentName.trim(),
      student_answers: answers,
    }),
  })
  return readResult<PublicSubmission>(response)
}

import { appendScopeFilters, type QuestionScope, type ScopeFilterQuery, type CurriculumMetadata } from "./question-scope"
import { ApiRequestError } from "./errors"
import { type CreatedAtSort, type GradeCode, type Question, type QuestionInput, type SubjectCode } from "./question"
import { type ApiResponse } from "./types"

export type QuestionSetItem = CurriculumMetadata & {
  id: string
  title: string
  description: string | null
  questions: Question[]
  scope?: QuestionScope | "" | null
  subject?: SubjectCode
  kind?: string
  created_at: string
  updated_at: string
}

export type QuestionSetListMeta = {
  page: number
  limit: number
  total: number
  total_pages: number
}

export type QuestionSetListQuery = ScopeFilterQuery & {
  page_index: number
  page_size: number
  title?: string
  subject?: SubjectCode
  sort_by?: CreatedAtSort
}

export type QuestionSetListResponse = {
  question_sets: QuestionSetItem[]
  meta: QuestionSetListMeta
}

export type QuestionSetInput = {
  title: string
  description: string
  questions: string[]
}

export type LessonKnowledge = {
  lesson_id: string
  subject: SubjectCode
  grade: GradeCode
  book: string
  chapter: string
  title: string
  pages: string
}

export type LessonKnowledgeListQuery = {
  page_index: number
  page_size: number
  subject?: string
  grade?: string
  title?: string
}

export type LessonKnowledgeListResponse = {
  lessons: LessonKnowledge[]
  meta: QuestionSetListMeta
}

export type GenerateQuestionSetInput = {
  title: string
  description: string
  quantity: number
  difficulty: string[]
  grade: GradeCode
  subjects: SubjectCode[]
  lesson: string[]
  question_type: Question["type"][]
}

export type LlmQuestionDraft = {
  id?: string
  type: Question["type"]
  subject: Question["subject"]
  grade: Question["grade"]
  difficulty: Question["difficulty"]
  content: Question["content"]
  answer: Question["answer"]
  explanation?: { text: string } | null
}

export type GenerateQuestionSetResult = {
  id?: string
  title: string
  description: string
  questions: LlmQuestionDraft[]
}

export type SaveLlmQuestionSetInput = {
  title: string
  description: string
  questions: QuestionInput[]
}

async function readResult<T>(response: Response) {
  if (response.status === 403) throw new ApiRequestError("Forbidden", "QUESTION_SET_FORBIDDEN")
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

export async function listQuestionSets(query: QuestionSetListQuery, token: string) {
  const params = new URLSearchParams({
    page_index: String(query.page_index),
    page_size: String(query.page_size),
  })
  const title = query.title?.trim()
  if (title) params.set("title", title)
  if (query.sort_by) params.set("sort_by", query.sort_by)
  if (query.subject) params.set("subject", query.subject)
  appendScopeFilters(params, query)
  const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/question-sets?${params.toString()}`, {
    headers: { Authorization: `Bearer ${token}` },
  })
  return readResult<QuestionSetListResponse>(response)
}

export async function questionSetDetail(setId: string, token: string) {
  const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/question-sets/${setId}`, {
    headers: { Authorization: `Bearer ${token}` },
  })
  return readResult<QuestionSetItem>(response)
}

export async function createQuestionSet(input: QuestionSetInput, token: string) {
  const description = input.description.trim()
  const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/question-sets`, {
    method: "POST",
    headers: authHeaders(token),
    body: JSON.stringify({
      title: input.title.trim(),
      description: description || null,
      questions: input.questions,
    }),
  })
  return readResult<null>(response)
}

export async function updateQuestionSet(setId: string, input: QuestionSetInput, token: string) {
  const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/question-sets/${setId}`, {
    method: "PUT",
    headers: authHeaders(token),
    body: JSON.stringify({
      title: input.title.trim(),
      description: input.description.trim(),
      questions: input.questions,
    }),
  })
  return readResult<null>(response)
}

export async function listLessonKnowledge(query: LessonKnowledgeListQuery, token: string, signal?: AbortSignal) {
  const params = new URLSearchParams({
    page_index: String(query.page_index),
    page_size: String(query.page_size),
  })
  if (query.subject) params.set("subject", query.subject)
  if (query.grade) params.set("grade", query.grade)
  const title = query.title?.trim()
  if (title) params.set("title", title)
  const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/lesson-knowledge?${params.toString()}`, {
    headers: { Authorization: `Bearer ${token}` },
    signal,
  })
  return readResult<LessonKnowledgeListResponse>(response)
}

export async function listLessonsForSubjects(
  query: Omit<LessonKnowledgeListQuery, "subject">,
  subjects: readonly SubjectCode[],
  token: string,
  signal?: AbortSignal,
): Promise<LessonKnowledgeListResponse> {
  const fetchPage = (subject: SubjectCode, page: number) =>
    listLessonKnowledge({ ...query, subject, page_index: page }, token, signal)

  if (subjects.length === 1) return fetchPage(subjects[0], query.page_index)

  const size = query.page_size
  const firstPages = await Promise.all(subjects.map((subject) => fetchPage(subject, 1)))
  const start = (query.page_index - 1) * size
  const end = start + size
  let total = 0
  // The combined list follows subject order, with each subject keeping its API sort order.
  const sections = firstPages.map(async (first, index) => {
    const from = Math.max(0, start - total)
    const to = Math.min(first.meta.total, end - total)
    total += first.meta.total
    if (from >= to) return []

    const firstPage = Math.floor(from / size) + 1
    const pageCount = Math.ceil(to / size) - firstPage + 1
    const pages = await Promise.all(Array.from({ length: pageCount }, (_, offset) => {
      const page = firstPage + offset
      return page === 1 ? first : fetchPage(subjects[index], page)
    }))
    const offset = from % size
    return pages.flatMap((page) => page.lessons).slice(offset, offset + to - from)
  })

  return {
    lessons: (await Promise.all(sections)).flat(),
    meta: { page: query.page_index, limit: size, total, total_pages: Math.ceil(total / size) },
  }
}

export async function generateLlmQuestionSet(input: GenerateQuestionSetInput, token: string, signal?: AbortSignal) {
  const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/llm-question-sets/generate`, {
    method: "POST",
    headers: authHeaders(token),
    body: JSON.stringify({
      title: input.title.trim(),
      description: input.description.trim(),
      quantity: input.quantity,
      difficulty: input.difficulty,
      grade: input.grade,
      subjects: input.subjects,
      lesson: input.lesson,
      question_type: input.question_type,
    }),
    signal,
  })
  return readResult<GenerateQuestionSetResult>(response)
}

export async function saveLlmQuestionSet(input: SaveLlmQuestionSetInput, token: string) {
  const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/llm-question-sets`, {
    method: "POST",
    headers: authHeaders(token),
    body: JSON.stringify({
      title: input.title.trim(),
      description: input.description.trim(),
      questions: input.questions,
    }),
  })
  return readResult<QuestionSetItem>(response)
}

export async function deleteQuestionSet(setId: string, token: string) {
  const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/question-sets/${setId}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  })
  return readResult<null>(response)
}

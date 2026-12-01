import { ApiRequestError } from "./errors"
import { type CreatedAtSort, type Question } from "./question"
import { type ApiResponse } from "./types"

export type QuestionSetItem = {
  id: string
  title: string
  description: string | null
  questions: Question[]
  created_at: string
  updated_at: string
}

export type QuestionSetListMeta = {
  page: number
  limit: number
  total: number
  total_pages: number
}

export type QuestionSetListQuery = {
  page_index: number
  page_size: number
  title?: string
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

export async function listQuestionSets(query: QuestionSetListQuery, token: string) {
  const params = new URLSearchParams({
    page_index: String(query.page_index),
    page_size: String(query.page_size),
  })
  const title = query.title?.trim()
  if (title) params.set("title", title)
  if (query.sort_by) params.set("sort_by", query.sort_by)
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

export async function deleteQuestionSet(setId: string, token: string) {
  const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/question-sets/${setId}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  })
  return readResult<null>(response)
}

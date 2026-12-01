import { ApiRequestError } from "./errors"
import { ApiResponse } from "./types"

export type ClassGuardian = {
  id: string
  username: string
  email: string
  role: string
}

export type ClassStudent = {
  id: string
  name: string
  code: string
  image: string
  public_id: string
  class_id: string
  status: string
  guardian: ClassGuardian | null
  created_at: string
  updated_at: string
}

export type ClassItem = {
  id: string
  name: string
  description: string
  image: string
  public_id: string
  created_by: string
  created_at: string
  updated_at: string
  students: ClassStudent[]
}

export type ClassListMeta = {
  page: number
  limit: number
  total: number
  total_pages: number
}

export type CreatedAtSort = "desc_created_at" | "asc_created_at"

export type ClassListQuery = {
  page_index: number
  page_size: number
  name?: string
  sort_by?: CreatedAtSort
}

export type ClassListResponse = {
  classes: ClassItem[]
  meta: ClassListMeta
}

export type ClassInput = {
  name: string
  description?: string
  image?: File | null
  students?: string[]
}

const imageLimit = 5 * 1024 * 1024

export function classImageError(file: File | null | undefined) {
  if (file && file.size > imageLimit) return "INVALID_IMAGE"
  return null
}

function formBody(input: ClassInput, includeStudents: boolean) {
  const body = new FormData()
  body.append("name", input.name)
  if (input.description !== undefined) body.append("description", input.description)
  if (input.image) body.append("image", input.image)
  if (includeStudents) {
    for (const student of input.students ?? []) body.append("students", student)
    if ((input.students ?? []).length === 0) body.append("students", "")
  }
  return body
}

async function readResult<T>(response: Response) {
  const result = (await response.json()) as ApiResponse<T>
  if (!result.success) throw new ApiRequestError(result.message, result.error.code)
  return result.data
}

export async function listClasses(query: ClassListQuery, token: string) {
  const params = new URLSearchParams({
    page_index: String(query.page_index),
    page_size: String(query.page_size),
  })
  const name = query.name?.trim()
  if (name) params.set("name", name)
  if (query.sort_by) params.set("sort_by", query.sort_by)
  const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/classes?${params.toString()}`, {
    headers: { Authorization: `Bearer ${token}` },
  })
  return readResult<ClassListResponse>(response)
}

export async function classDetail(classId: string, token: string) {
  const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/classes/${classId}`, {
    headers: { Authorization: `Bearer ${token}` },
  })
  return readResult<ClassItem>(response)
}

export async function createClass(input: ClassInput, token: string) {
  const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/classes`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: formBody(input, true),
  })
  return readResult<null>(response)
}

export async function updateClass(classId: string, input: ClassInput, token: string) {
  const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/classes/${classId}`, {
    method: "PUT",
    headers: { Authorization: `Bearer ${token}` },
    body: formBody(input, input.students !== undefined),
  })
  return readResult<null>(response)
}

export async function deleteClass(classId: string, token: string) {
  const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/classes/${classId}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  })
  return readResult<null>(response)
}

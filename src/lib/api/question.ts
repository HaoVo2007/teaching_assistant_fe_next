import { ApiResponse } from "./types"
import { ApiRequestError } from "./errors";

export const subjectCodes = [
    "vietnamese",
    "mathematics",
    "ethics",
    "english",
    "nature_and_society",
    "history_and_geography",
    "science",
    "informatics",
    "technology",
    "physical_education",
    "music",
    "art",
    "experiential_activities",
  ] as const
  
  export const gradeCodes = ["1", "2", "3", "4", "5"] as const
  export const difficultyCodes = ["easy", "medium", "hard"] as const
  export const questionTypes = ["multiple_choice", "true_false", "matching", "ordering"] as const
  
  export type SubjectCode = (typeof subjectCodes)[number]
  export type GradeCode = (typeof gradeCodes)[number]
  export type DifficultyCode = (typeof difficultyCodes)[number]
  export type QuestionType = (typeof questionTypes)[number]

  export type MatchItem = { id: string; text: string }
  export type MatchPair = { left_id: string; right_id: string }
  export type OrderingItem = { id: string; text: string }
  
  export type Question = {
    id: string
    type: QuestionType
    subject: SubjectCode
    grade: GradeCode
    difficulty: DifficultyCode
    content: {
      question: string
      options?: string[]
      left_items?: MatchItem[]
      right_items?: MatchItem[]
      items?: OrderingItem[]
    }
    answer: {
      correct_index?: number
      correct_bool?: boolean
      pairs?: MatchPair[]
      correct_order?: string[]
    }
    explanation?: {
      text: string
    }
    correct_rate: number
    total_answer: number
    created_by: string
    created_at: string
    updated_at: string
  }

  export type QuestionSummary = {
    question: {
      id: string
      type: QuestionType
      subject: SubjectCode
      grade: GradeCode
      difficulty: DifficultyCode
      content: {
        question: string
        options?: string[]
        left_items?: MatchItem[]
        right_items?: MatchItem[]
        items?: OrderingItem[]
      }
      answer: {
        correct_index?: number
        correct_bool?: boolean
        pairs?: MatchPair[]
        correct_order?: string[]
      }
      explanation?: {
        text: string
      } | null
      created_by: string
      created_at: string
      updated_at: string
    }
    usage: {
      in_question_set: boolean
      in_submission: boolean
      can_delete: boolean
      can_edit: boolean
      question_sets: {
        id: string
        title: string
        description?: string | null
        created_at: string
        updated_at: string
      }[]
      homeworks: {
        id: string
        class_id: string
        is_public: boolean
        title: string
        description?: string | null
        due_date?: string | null
        created_at: string
        updated_at: string
      }[]
    }
    stats: {
      submission_count: number
      correct_count: number
      incorrect_count: number
      correct_rate: number
      class_submission_count: number
      public_submission_count: number
      option_counts: {
        index: number
        count: number
        correct: boolean
      }[]
      true_false_count: {
        true_count: number
        false_count: number
      }
      pair_counts: {
        left_id: string
        right_id: string
        count: number
        correct: boolean
      }[]
      ordering_counts?: { order: string[]; count: number; correct: boolean }[]
    }
  }
  
  export type QuestionListMeta = {
    page: number
    limit: number
    total: number
    total_pages: number
  }
  
  export type CreatedAtSort = "desc_created_at" | "asc_created_at"

  export type QuestionQuery = {
    page_index: number
    page_size: number
    question_type?: QuestionType
    question_name?: string
    subject?: SubjectCode
    grade?: GradeCode
    difficulty?: DifficultyCode
    sort_by?: CreatedAtSort
  }

  export type QuestionListResponse = {
    questions: Question[]
    meta: QuestionListMeta
  }

  export async function listQuestions(query: QuestionQuery, token: string) {
    const params = new URLSearchParams({
        page_index: query.page_index.toString(),
        page_size: query.page_size.toString(),
    })
    if (query.question_type) {
        params.set("question_type", query.question_type)
    }
    if (query.question_name?.trim()) {
        params.set("question_name", query.question_name.trim())
    }
    if (query.subject) {
        params.set("subject", query.subject)
    }
    if (query.grade) {
        params.set("grade", query.grade)
    }
    if (query.difficulty) {
        params.set("difficulty", query.difficulty)
    }
    if (query.sort_by) {
        params.set("sort_by", query.sort_by)
    }

    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/questions?${params.toString()}`, {
        headers: {
            "Authorization": `Bearer ${token}`
        }
    })

    const result = await response.json() as ApiResponse<QuestionListResponse>
    if (!result.success) {
        throw new ApiRequestError(result.message, result.error.code)
    }
    return result.data

  }

  export async function questionDetail(questionId: string, token: string) {
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/questions/${questionId}`, {
        headers: {
            "Authorization": `Bearer ${token}`
        }
    })

    const result = await response.json() as ApiResponse<Question>
    if (!result.success) {
        throw new ApiRequestError(result.message, result.error.code)
    }
    return result.data
  }

  export type QuestionInput =
    | {
        type: "multiple_choice"
        subject: SubjectCode
        grade: GradeCode
        difficulty: DifficultyCode
        content: { question: string; options: string[] }
        answer: { correct_index: number }
        explanation: { text: string } | null
      }
    | {
        type: "true_false"
        subject: SubjectCode
        grade: GradeCode
        difficulty: DifficultyCode
        content: { question: string }
        answer: { correct_bool: boolean }
        explanation: { text: string } | null
      }
    | {
        type: "matching"
        subject: SubjectCode
        grade: GradeCode
        difficulty: DifficultyCode
        content: { question: string; left_items: MatchItem[]; right_items: MatchItem[] }
        answer: { pairs: MatchPair[] }
        explanation: { text: string } | null
      }
    | {
        type: "ordering"
        subject: SubjectCode
        grade: GradeCode
        difficulty: DifficultyCode
        content: { question: string; items: OrderingItem[] }
        answer: { correct_order: string[] }
        explanation: { text: string } | null
      }

  async function mutateQuestion(path: string, method: "POST" | "PUT" | "DELETE", token: string, body?: unknown) {
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}${path}`, {
      method,
      headers: {
        Authorization: `Bearer ${token}`,
        ...(body === undefined ? {} : { "Content-Type": "application/json" }),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
    const result = (await response.json()) as ApiResponse<null>
    if (!result.success) {
      throw new ApiRequestError(result.message, result.error.code)
    }
    return result.data
  }

  export function createQuestion(body: QuestionInput, token: string) {
    return mutateQuestion("/questions", "POST", token, body)
  }

  export function updateQuestion(questionId: string, body: QuestionInput, token: string) {
    return mutateQuestion(`/questions/${questionId}`, "PUT", token, body)
  }

  export function deleteQuestion(questionId: string, token: string) {
    return mutateQuestion(`/questions/${questionId}`, "DELETE", token)
  }

  export function deleteQuestions(questionIds: string[], token: string) {
    return mutateQuestion("/questions/delete/batch", "DELETE", token, { question_ids: questionIds })
  }

  export type GenerateQuestionsQuery = {
    question_type: QuestionType
    grade: GradeCode
    subject: SubjectCode
    difficulty: string
    quantity?: number
    description?: string
  }

  export async function generateQuestions(query: GenerateQuestionsQuery, token: string, signal?: AbortSignal) {
    const params = new URLSearchParams({
      question_type: query.question_type,
      grade: query.grade,
      subject: query.subject,
      difficulty: query.difficulty,
    })
    if (query.quantity !== undefined) params.set("quantity", String(query.quantity))
    const description = query.description?.trim()
    if (description) params.set("description", description)

    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/question-llm/generate?${params.toString()}`, {
      headers: { Authorization: `Bearer ${token}` },
      signal,
    })
    const result = (await response.json()) as ApiResponse<Question[]>
    if (!result.success) throw new ApiRequestError(result.message, result.error.code)
    if (!Array.isArray(result.data)) throw new ApiRequestError(result.message, "LLM_INVALID_RESPONSE")
    return result.data
  }

  export async function createGeneratedQuestions(body: QuestionInput[], token: string) {
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/question-llm/bulk`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    })
    const result = (await response.json()) as ApiResponse<Question[]>
    if (!result.success) throw new ApiRequestError(result.message, result.error.code)
    return result.data
  }

  export async function getQuestionSummary(questionId: string, token: string) {
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/questions/${questionId}/summary`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
    const result = await response.json() as ApiResponse<QuestionSummary>
    if (!result.success) throw new ApiRequestError(result.message, result.error.code)
    return result.data
  }

const importFileLimit = 100 * 1024 * 1024

export type ImportJobStatus = "queued" | "running" | "done" | "failed"

export type ImportJobError = {
  sheet: string
  row: number
  code: string
}

export type ImportJob = {
  id: string
  created_by: string
  status: ImportJobStatus
  total: number
  progressed: number
  success: number
  failed: number
  errors: ImportJobError[]
  created_at: string
  updated_at: string
}

export function importFileError(file: File) {
  const name = file.name.toLowerCase()
  if (!name.endsWith(".xlsx") || file.size > importFileLimit) return "INVALID_IMPORT_FILE" as const
  return undefined
}

function xlsxFileName(header: string | null) {
  const starred = header ? /filename\*=UTF-8''([^;]+)/i.exec(header) : null
  const plain = header ? /filename="?([^";]+)"?/i.exec(header) : null
  const raw = decodeURIComponent((starred?.[1] ?? plain?.[1] ?? "questions.xlsx").trim())
  return raw.toLowerCase().endsWith(".xlsx") ? raw : "questions.xlsx"
}

async function readJson<T>(response: Response) {
  const result = (await response.json()) as ApiResponse<T>
  if (!result.success) throw new ApiRequestError(result.message, result.error.code)
  return result.data
}

function readImportJob(data: ImportJob): ImportJob {
  return {
    ...data,
    total: data.total ?? 0,
    progressed: data.progressed ?? 0,
    success: data.success ?? 0,
    failed: data.failed ?? 0,
    errors: data.errors ?? [],
  }
}

export async function exportQuestionsFile(token: string) {
  const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/questions/export/file`, {
    headers: { Authorization: `Bearer ${token}` },
  })
  if (!response.ok) await readJson<null>(response)
  const blob = await response.blob()
  return { blob, filename: xlsxFileName(response.headers.get("Content-Disposition")) }
}

export async function importQuestionsFile(file: File, token: string) {
  const body = new FormData()
  body.append("file", file)
  const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/questions/import/file`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body,
  })
  return readImportJob(await readJson<ImportJob>(response))
}

export async function getImportJob(jobId: string, token: string) {
  const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/questions/import/job/${jobId}`, {
    headers: { Authorization: `Bearer ${token}` },
  })
  return readImportJob(await readJson<ImportJob>(response))
}

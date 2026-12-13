import { ApiRequestError } from "./errors"
import type { Homework, TeacherHomeworkSubmission } from "./homework"
import type { ApiResponse } from "./types"

type SubmissionCategory = {
  submitted_count: number
  average_score_percent?: number | null
}

export type OverviewSubmission = Omit<TeacherHomeworkSubmission, "homework" | "student_name"> & {
  homework: Homework | null
  student_name: string | null
}

export type TeacherOverview = {
  summary: {
    total_classes: number
    total_submitted_homework: number
    active_students: number
    question_count: number
    question_sets_count: number
    homework_count: number
    class_homework_count: number
    public_homework_count: number
  }
  submission_overview: {
    submitted_count: number
    class: SubmissionCategory
    public: SubmissionCategory
  }
  due_soon_homework: Homework[] | null
  recent_submission: OverviewSubmission[] | null
}

export async function getTeacherOverview(token: string, signal?: AbortSignal) {
  const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/teacher/overview`, {
    headers: { Authorization: `Bearer ${token}` },
    signal,
  })
  if (response.status === 401) throw new ApiRequestError("Unauthorized", "UNAUTHORIZED")
  if (response.status === 403) throw new ApiRequestError("Forbidden", "FORBIDDEN")

  const result = (await response.json()) as ApiResponse<TeacherOverview>
  if (!result.success) throw new ApiRequestError(result.message, result.error.code)
  return result.data
}

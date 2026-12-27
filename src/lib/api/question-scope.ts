import { getAccountId } from "./auth"

export type QuestionScope = "shared" | "private"
export type ScopeSelection = QuestionScope | "all"

export type CurriculumMetadata = {
  textbook_series?: string
  semester?: string
  topic?: string
}

export type ScopeFilterQuery = CurriculumMetadata & { scope?: QuestionScope }

export function appendScopeFilters(params: URLSearchParams, query: ScopeFilterQuery) {
  if (query.scope) params.set("scope", query.scope)
  if (query.textbook_series) params.set("textbook_series", query.textbook_series)
  if (query.semester) params.set("semester", query.semester)
  if (query.topic) params.set("topic", query.topic)
}

export function effectiveScope(scope?: QuestionScope | "" | null): QuestionScope {
  return scope === "shared" ? "shared" : "private"
}

type ScopedItem = { scope?: QuestionScope | "" | null }

export function canManageQuestion(item: ScopedItem & { created_by: string }, token: string | null) {
  const owner = getAccountId(token)
  return Boolean(owner && item.created_by === owner && effectiveScope(item.scope) === "private")
}

// The teacher list and detail endpoints only return shared sets or private sets owned by the caller.
export function canManageQuestionSet(item: ScopedItem) {
  return effectiveScope(item.scope) === "private"
}

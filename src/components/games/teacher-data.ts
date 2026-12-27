import { getToken } from "@/lib/api/auth"
import { listClasses, type ClassItem } from "@/lib/api/class"
import { ApiRequestError } from "@/lib/api/errors"

export function getTeacherToken() {
  const token = getToken()
  if (!token) throw new ApiRequestError("Unauthorized", "UNAUTHORIZED")
  return token
}

export async function getGameClasses(signal: AbortSignal) {
  const token = getTeacherToken()
  const query = { page_index: 1, page_size: 50 }
  const { classes, meta } = await listClasses(query, token)
  const options = new Map<string, Pick<ClassItem, "id" | "name">>()
  for (const { id, name } of classes) options.set(id, { id, name })
  for (let page = 2; page <= meta.total_pages; page++) {
    signal.throwIfAborted()
    const next = await listClasses({ ...query, page_index: page }, token)
    for (const { id, name } of next.classes) options.set(id, { id, name })
  }
  return [...options.values()]
}

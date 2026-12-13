import type { OrderingItem } from "@/lib/api/question"

export function defaultOrderingDraft() {
  const orderingItems = [{ id: "o1", text: "" }, { id: "o2", text: "" }]
  return { orderingItems, correctOrder: orderingItems.map((item) => item.id) }
}

export function isFullOrder(items: OrderingItem[], order: string[]) {
  if (items.length < 2 || items.length !== order.length) return false
  const remaining = new Set(items.map((item) => item.id))
  return order.every((id) => remaining.delete(id))
}

export function orderingError(items: OrderingItem[], order: string[]) {
  const ids = new Set(items.map((item) => item.id.trim()))
  if (items.length < 2 || ids.size !== items.length || ids.has("") || items.some((item) => !item.text.trim())) {
    return "INVALID_QUESTION_CONTENT"
  }
  if (!isFullOrder(items, order)) return "REQUIRED_CORRECT_ANSWER"
}

export function orderingQuestionParts(prompt: string, items: OrderingItem[], order: string[]) {
  return {
    content: { question: prompt.trim(), items: items.map((item) => ({ ...item, text: item.text.trim() })) },
    answer: { correct_order: [...order] },
  }
}

export function orderAnswerText(items: OrderingItem[] = [], order: string[] = []) {
  const textById = new Map(items.map((item) => [item.id, item.text]))
  return order.map((id) => textById.get(id) ?? id).join(" → ")
}

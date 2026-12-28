import { ArrowRight, Check } from "lucide-react"
import { OrderingAnswer } from "@/components/dashboard/ordering-fields"
import type { Question } from "@/lib/api/question"
import { questionBankCopy, type QuestionBankCopy } from "@/lib/i18n/question-bank-copy"
import { orderAnswerText } from "@/lib/ordering"

const optionLetters = ["A", "B", "C", "D", "E", "F", "G", "H"]
const homeworkImageCount = 4

export function homeworkImage(id: string) {
  let hash = 0
  for (let index = 0; index < id.length; index += 1) {
    hash = (hash * 31 + id.charCodeAt(index)) >>> 0
  }
  return `/education-icons/homework/homework_${(hash % homeworkImageCount) + 1}.webp`
}

export function QuestionAnswer({ item, bank }: { item: Question; bank: QuestionBankCopy }) {
  if (item.type === "ordering") {
    return <OrderingAnswer items={item.content.items} order={item.answer.correct_order} label={bank.orderingCorrect} />
  }
  if (item.type === "multiple_choice") {
    const options = item.content.options ?? []
    const columns = options.length === 4 || options.length === 2
    return (
      <ul className={columns ? "mt-3 grid grid-cols-2 gap-2" : "mt-3 flex flex-col gap-1.5"}>
        {options.map((option, index) => {
          const correct = index === item.answer.correct_index
          return (
            <li
              key={`${item.id}-${index}`}
              className={
                correct
                  ? "flex items-center gap-2 rounded-xl border border-[#7dce63] bg-[#f3fbf4] px-2.5 py-1.5 text-sm font-bold text-[#2f9d32]"
                  : "flex items-center gap-2 rounded-xl border border-[#ececec] px-2.5 py-1.5 text-sm font-semibold text-[#4b5563]"
              }
            >
              <span className="grid size-6 shrink-0 place-items-center rounded-md bg-white text-xs font-extrabold text-[#9aa39a]">{optionLetters[index] ?? index + 1}</span>
              <span className="min-w-0 flex-1">{option}</span>
              {correct ? <Check className="size-4 shrink-0" /> : null}
            </li>
          )
        })}
      </ul>
    )
  }

  if (item.type === "matching") {
    const left = item.content.left_items ?? []
    const rightText = new Map((item.content.right_items ?? []).map((entry) => [entry.id, entry.text]))
    const pairByLeft = new Map((item.answer.pairs ?? []).map((pair) => [pair.left_id, pair.right_id]))
    return (
      <ul className="mt-3 flex flex-col gap-1.5">
        {left.map((entry) => (
          <li key={entry.id} className="flex items-center gap-2 rounded-xl border border-[#7dce63] bg-[#f3fbf4] px-2.5 py-1.5 text-sm font-bold">
            <span className="min-w-0 flex-1 text-[#1c1c1c]">{entry.text}</span>
            <ArrowRight className="size-4 shrink-0 text-[#2f9d32]" />
            <span className="min-w-0 flex-1 text-[#2f9d32]">{rightText.get(pairByLeft.get(entry.id) ?? "") ?? ""}</span>
          </li>
        ))}
      </ul>
    )
  }

  return (
    <div className="mt-3 grid grid-cols-2 gap-2">
      {[true, false].map((value) => {
        const correct = item.answer.correct_bool === value
        return (
          <p
            key={String(value)}
            className={correct ? "flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[#7dce63] bg-[#f3fbf4] px-2.5 py-1.5 text-sm font-bold text-[#2f9d32]" : "flex min-h-11 items-center justify-center rounded-xl border border-[#ececec] px-2.5 py-1.5 text-sm font-semibold text-[#8b938c]"}
          >
            {value ? bank.trueLabel : bank.falseLabel}
            {correct ? <Check className="size-4 shrink-0" /> : null}
          </p>
        )
      })}
    </div>
  )
}

export function answerText(item: Question, bank: QuestionBankCopy) {
  if (item.type === "ordering") return orderAnswerText(item.content.items, item.answer?.correct_order)
  if (item.type === "multiple_choice") {
    const options = item.content.options ?? []
    const index = item.answer.correct_index ?? 0
    return `${optionLetters[index] ?? index + 1}. ${options[index] ?? ""}`
  }
  if (item.type === "matching") {
    const rightText = new Map((item.content.right_items ?? []).map((entry) => [entry.id, entry.text]))
    return (item.answer.pairs ?? [])
      .map((pair) => {
        const left = item.content.left_items?.find((entry) => entry.id === pair.left_id)?.text ?? pair.left_id
        return `${left} → ${rightText.get(pair.right_id) ?? pair.right_id}`
      })
      .join(" · ")
  }
  return item.answer.correct_bool ? bank.trueLabel : bank.falseLabel
}

export function bankCopy(locale: "vi" | "en") {
  return questionBankCopy[locale]
}

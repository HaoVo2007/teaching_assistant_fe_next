import type { MatchPair, Question } from "@/lib/api/question"

export function MatchingPlay({
  question,
  pairs,
  activeLeft,
  hint,
  empty,
  locked,
  onPickLeft,
  onPair,
}: {
  question: Question
  pairs: MatchPair[]
  activeLeft: string | null
  hint: string
  empty: string
  locked: boolean
  onPickLeft: (id: string) => void
  onPair: (leftId: string, rightId: string) => void
}) {
  const rightText = new Map((question.content.right_items ?? []).map((item) => [item.id, item.text]))
  const pairOf = new Map(pairs.map((pair) => [pair.left_id, pair.right_id]))
  return (
    <div className="mt-4">
      <p className="text-sm font-semibold text-[#6b7280]">{hint}</p>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          {(question.content.left_items ?? []).map((item) => (
            <button key={item.id} type="button" disabled={locked} onClick={() => onPickLeft(item.id)} className={activeLeft === item.id ? "min-h-11 rounded-xl border-2 border-[#4C8DFF] bg-[#e7f6ff] px-3 text-left text-sm font-bold text-[#1d7ab5]" : "min-h-11 rounded-xl border-2 border-[#ececec] bg-white px-3 text-left text-sm font-bold text-[#1c1c1c]"}>
              {item.text}
              <span className="mt-1 block text-sm font-semibold text-[#2f9d32]">{rightText.get(pairOf.get(item.id) ?? "") ?? empty}</span>
            </button>
          ))}
        </div>
        <div className="flex flex-col gap-2">
          {(question.content.right_items ?? []).map((item) => (
            <button key={item.id} type="button" disabled={locked || !activeLeft} onClick={() => { if (activeLeft) onPair(activeLeft, item.id) }} className="min-h-11 rounded-xl border-2 border-[#ececec] bg-white px-3 text-left text-sm font-bold text-[#1c1c1c] disabled:opacity-60">
              {item.text}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

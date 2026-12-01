"use client"

import { Plus, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import type { MatchItem, MatchPair } from "@/lib/api/question"
import { questionBankCopy } from "@/lib/i18n/question-bank-copy"
import { useLanguage } from "@/lib/i18n/language"

export function defaultLeft(): MatchItem[] {
  return [
    { id: "l1", text: "" },
    { id: "l2", text: "" },
  ]
}

export function defaultRight(): MatchItem[] {
  return [
    { id: "r1", text: "" },
    { id: "r2", text: "" },
  ]
}

export function nextMatchId(prefix: "l" | "r", items: MatchItem[]) {
  const used = new Set(items.map((item) => item.id))
  let number = 1
  while (used.has(`${prefix}${number}`)) number += 1
  return `${prefix}${number}`
}

export function matchingError(left: MatchItem[], right: MatchItem[], pairs: MatchPair[]) {
  const leftIds = new Set(left.map((item) => item.id))
  const rightIds = new Set(right.map((item) => item.id))
  if (
    left.length < 2 ||
    right.length < left.length ||
    left.some((item) => item.text.trim() === "") ||
    right.some((item) => item.text.trim() === "") ||
    leftIds.size !== left.length ||
    rightIds.size !== right.length
  ) {
    return "INVALID_QUESTION_CONTENT" as const
  }
  const usedLeft = new Set<string>()
  const usedRight = new Set<string>()
  for (const pair of pairs) {
    if (!leftIds.has(pair.left_id) || !rightIds.has(pair.right_id)) return "REQUIRED_CORRECT_ANSWER" as const
    if (usedLeft.has(pair.left_id) || usedRight.has(pair.right_id)) return "REQUIRED_CORRECT_ANSWER" as const
    usedLeft.add(pair.left_id)
    usedRight.add(pair.right_id)
  }
  if (usedLeft.size !== left.length) return "REQUIRED_CORRECT_ANSWER" as const
  return undefined
}

export function matchAnswerText(left: MatchItem[] | undefined, right: MatchItem[] | undefined, pairs: MatchPair[] | undefined) {
  const rightText = new Map((right ?? []).map((item) => [item.id, item.text]))
  const leftText = new Map((left ?? []).map((item) => [item.id, item.text]))
  return (pairs ?? [])
    .map((pair) => `${leftText.get(pair.left_id) ?? pair.left_id} → ${rightText.get(pair.right_id) ?? pair.right_id}`)
    .join(" · ")
}

export function MatchingFields({
  leftItems,
  rightItems,
  pairs,
  onChange,
}: {
  leftItems: MatchItem[]
  rightItems: MatchItem[]
  pairs: MatchPair[]
  onChange: (next: { leftItems: MatchItem[]; rightItems: MatchItem[]; pairs: MatchPair[] }) => void
}) {
  const { locale } = useLanguage()
  const copy = questionBankCopy[locale]
  const pairedRight = new Set(pairs.map((pair) => pair.right_id))

  function pairOf(leftId: string) {
    return pairs.find((pair) => pair.left_id === leftId)?.right_id ?? ""
  }

  function setPair(leftId: string, rightId: string) {
    const next = pairs.filter((pair) => pair.left_id !== leftId && pair.right_id !== rightId)
    onChange({
      leftItems,
      rightItems,
      pairs: rightId ? [...next, { left_id: leftId, right_id: rightId }] : next,
    })
  }

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-[15px] font-bold">{copy.leftColumn}</legend>
        {leftItems.map((item, index) => {
          const current = pairOf(item.id)
          const choices = rightItems.filter((right) => right.id === current || !pairedRight.has(right.id))
          return (
            <div key={item.id} className="flex flex-col gap-2 rounded-xl bg-[#f7f7f7] p-2">
              <div className="flex items-center gap-2">
                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-white text-xs font-extrabold">{index + 1}</span>
                <Input
                  value={item.text}
                  aria-label={`${copy.leftColumn} ${index + 1}`}
                  onChange={(event) => {
                    const text = event.target.value
                    onChange({
                      leftItems: leftItems.map((entry) => (entry.id === item.id ? { ...entry, text } : entry)),
                      rightItems,
                      pairs,
                    })
                  }}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label={copy.removeOption}
                  disabled={leftItems.length <= 2}
                  onClick={() => {
                    onChange({
                      leftItems: leftItems.filter((entry) => entry.id !== item.id),
                      rightItems,
                      pairs: pairs.filter((pair) => pair.left_id !== item.id),
                    })
                  }}
                >
                  <X />
                </Button>
              </div>
              <Select
                value={current || "none"}
                items={[{ value: "none", label: copy.notPaired }, ...choices.map((right) => ({ value: right.id, label: right.text || right.id }))]}
                onValueChange={(next) => {
                  if (next) setPair(item.id, next === "none" ? "" : next)
                }}
              >
                <SelectTrigger size="sm" className="w-full normal-case tracking-normal" aria-label={copy.pairWith} style={{ textTransform: "none", fontWeight: 700 }}>
                  <SelectValue placeholder={copy.pairWith} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">{copy.notPaired}</SelectItem>
                  {choices.map((right) => (
                    <SelectItem key={right.id} value={right.id}>{right.text || right.id}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )
        })}
        <Button
          type="button"
          variant="ghost"
          className="self-start"
          onClick={() => {
            const left = [...leftItems, { id: nextMatchId("l", leftItems), text: "" }]
            const right = rightItems.length < left.length
              ? [...rightItems, { id: nextMatchId("r", rightItems), text: "" }]
              : rightItems
            onChange({ leftItems: left, rightItems: right, pairs })
          }}
        >
          <Plus />
          {copy.addLeft}
        </Button>
      </fieldset>
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-[15px] font-bold">{copy.rightColumn}</legend>
        {rightItems.map((item, index) => (
          <div key={item.id} className="flex items-center gap-2 rounded-xl bg-[#f7f7f7] p-2">
            <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-white text-xs font-extrabold">{index + 1}</span>
            <Input
              value={item.text}
              aria-label={`${copy.rightColumn} ${index + 1}`}
              onChange={(event) => {
                const text = event.target.value
                onChange({
                  leftItems,
                  rightItems: rightItems.map((entry) => (entry.id === item.id ? { ...entry, text } : entry)),
                  pairs,
                })
              }}
            />
            {pairedRight.has(item.id) ? null : (
              <span className="shrink-0 rounded-full bg-[#fff4d6] px-2 py-1 text-xs font-bold text-[#b7791f]">{copy.distractor}</span>
            )}
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label={copy.removeOption}
              disabled={rightItems.length <= leftItems.length}
              onClick={() => {
                onChange({
                  leftItems,
                  rightItems: rightItems.filter((entry) => entry.id !== item.id),
                  pairs: pairs.filter((pair) => pair.right_id !== item.id),
                })
              }}
            >
              <X />
            </Button>
          </div>
        ))}
        <Button
          type="button"
          variant="ghost"
          className="self-start"
          onClick={() => {
            onChange({
              leftItems,
              rightItems: [...rightItems, { id: nextMatchId("r", rightItems), text: "" }],
              pairs,
            })
          }}
        >
          <Plus />
          {copy.addRight}
        </Button>
      </fieldset>
    </div>
  )
}

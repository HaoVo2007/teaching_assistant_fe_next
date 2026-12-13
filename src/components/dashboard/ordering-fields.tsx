"use client"

import { ArrowDown, ArrowUp, Plus, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import type { OrderingItem } from "@/lib/api/question"
import { useLanguage } from "@/lib/i18n/language"
import { questionBankCopy } from "@/lib/i18n/question-bank-copy"

export function OrderingFields({ orderingItems, correctOrder, onChange }: {
  orderingItems: OrderingItem[]
  correctOrder: string[]
  onChange: (next: { orderingItems: OrderingItem[]; correctOrder: string[] }) => void
}) {
  const { locale } = useLanguage()
  const copy = questionBankCopy[locale]
  const byId = new Map(orderingItems.map((item, index) => [item.id, { ...item, index }]))
  const order = [...new Set([
    ...correctOrder.filter((id) => byId.has(id)),
    ...orderingItems.map((item) => item.id),
  ])]
  const itemLabel = (index: number) => copy.orderingItem.replace("{number}", String(index + 1))

  function move(index: number, offset: number) {
    const target = index + offset
    if (target < 0 || target >= order.length) return
    const next = [...order]
    const [moved] = next.splice(index, 1)
    next.splice(target, 0, moved)
    onChange({ orderingItems, correctOrder: next })
  }

  function addItem() {
    let index = orderingItems.length + 1
    while (byId.has(`o${index}`)) index++
    const id = `o${index}`
    onChange({ orderingItems: [...orderingItems, { id, text: "" }], correctOrder: [...order, id] })
  }

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <fieldset className="flex min-w-0 flex-col gap-2">
        <legend className="mb-2 text-sm font-extrabold">{copy.orderingItems}</legend>
        {orderingItems.map((item, index) => (
          <div key={item.id} className="flex items-center gap-2">
            <span aria-hidden="true" className="grid size-7 shrink-0 place-items-center rounded-lg bg-muted text-xs font-bold">{index + 1}</span>
            <Input
              aria-label={itemLabel(index)}
              placeholder={itemLabel(index)}
              value={item.text}
              onChange={(event) => {
                const text = event.target.value
                onChange({ orderingItems: orderingItems.map((entry) => entry.id === item.id ? { ...entry, text } : entry), correctOrder: order })
              }}
            />
            <Button
              type="button"
              size="icon-sm"
              variant="ghost"
              disabled={orderingItems.length <= 2}
              aria-label={copy.orderingRemove.replace("{number}", String(index + 1))}
              onClick={() => onChange({ orderingItems: orderingItems.filter((entry) => entry.id !== item.id), correctOrder: order.filter((id) => id !== item.id) })}
            >
              <X />
            </Button>
          </div>
        ))}
        <Button type="button" variant="outline" size="sm" className="self-start" onClick={addItem}><Plus />{copy.orderingAdd}</Button>
      </fieldset>
      <fieldset className="min-w-0">
        <legend className="mb-2 text-sm font-extrabold">{copy.orderingCorrect}</legend>
        <ol className="grid gap-2">
          {order.map((id, index) => {
            const item = byId.get(id)
            if (!item) return null
            const label = item.text.trim() || itemLabel(item.index)
            return (
              <li key={id} className="flex items-center gap-2 rounded-xl bg-muted px-2 py-1.5">
                <span className="shrink-0 text-xs font-bold text-muted-foreground">{index + 1}.</span>
                <span className="min-w-0 flex-1 wrap-break-word text-sm font-semibold">{label}</span>
                <div className="flex shrink-0 gap-1">
                  <Button type="button" size="icon-xs" variant="outline" disabled={index === 0} aria-label={copy.orderingMoveUp.replace("{number}", String(index + 1)) + " · " + label} onClick={() => move(index, -1)}><ArrowUp /></Button>
                  <Button type="button" size="icon-xs" variant="outline" disabled={index === order.length - 1} aria-label={copy.orderingMoveDown.replace("{number}", String(index + 1)) + " · " + label} onClick={() => move(index, 1)}><ArrowDown /></Button>
                </div>
              </li>
            )
          })}
        </ol>
      </fieldset>
    </div>
  )
}

export function OrderingAnswer({ items = [], order = [], label }: {
  items?: OrderingItem[]
  order?: string[]
  label: string
}) {
  const byId = new Map(items.map((item) => [item.id, item.text]))
  if (!order.length) return null
  return (
    <div className="mt-3">
      <p className="text-xs font-extrabold text-success-foreground">{label}</p>
      <ol className="mt-1 grid gap-1.5">
        {order.map((id, index) => (
          <li key={id} className="flex items-start gap-2 rounded-xl border border-[#dcefdc] bg-[#f3fbf4] px-3 py-1.5 text-sm font-semibold">
            <span className="shrink-0 font-extrabold text-success-foreground">{index + 1}.</span>
            <span className="min-w-0 wrap-break-word">{byId.get(id) ?? id}</span>
          </li>
        ))}
      </ol>
    </div>
  )
}

"use client"

import { Search, X } from "lucide-react"
import { cn } from "cn"
import { useId, useState, type ComponentProps } from "react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

export const questionFilterLabelClass = "text-[13px] font-semibold text-[#8b938c]"

export function useFilterPage(filters: readonly (string | number | boolean)[]) {
  const key = JSON.stringify(filters)
  const [page, setPage] = useState({ key, index: 1 })
  if (page.key !== key) setPage({ key, index: 1 })
  return [page.key === key ? page.index : 1, (index: number) => setPage({ key, index })] as const
}

export function QuestionFilterSearch({ className, ...props }: Omit<ComponentProps<"input">, "type">) {
  return (
    <div className={cn("relative min-w-0", className)}>
      <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-[#b0b7b0]" />
      <input
        {...props}
        type="search"
        className="h-12 w-full rounded-2xl bg-[#f5f6f7] pr-4 pl-11 text-[15px] font-medium text-[#2c2c2c] outline-none placeholder:font-medium placeholder:text-[#b0b7b0] focus-visible:ring-2 focus-visible:ring-secondary disabled:opacity-50"
      />
    </div>
  )
}

export function QuestionFilterSelect<Value extends string>({
  label,
  value,
  options,
  onChange,
  disabled,
  inline,
}: {
  label: string
  value: Value
  options: { value: Value; label: string }[]
  onChange: (value: Value) => void
  disabled?: boolean
  inline?: boolean
}) {
  const id = useId()

  return (
    <div className={inline ? "flex items-center gap-3" : "flex min-w-0 flex-col gap-1.5"}>
      <label htmlFor={id} className={inline ? "text-sm font-semibold whitespace-nowrap text-[#8b938c]" : questionFilterLabelClass}>
        {label}
      </label>
      <Select value={value} items={options} disabled={disabled} onValueChange={(next) => {
        if (next !== null) onChange(next)
      }}>
        <SelectTrigger id={id} size="sm" className="w-full min-w-0 border-[#e8e8e8] bg-white font-bold normal-case tracking-normal shadow-none">
          <SelectValue className="block! min-w-0 truncate" />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}

export function QuestionFilterSummary({
  filters,
  clear,
  className,
  disabled,
}: {
  filters: ({ key: string; label?: string; value: string; remove?: { label: string; onClick: () => void } } | null)[]
  clear?: { label: string; onClick: () => void }
  className?: string
  disabled?: boolean
}) {
  const active = filters.filter((item) => item !== null)
  if (active.length === 0) return null

  return (
    <ul role="list" className={cn("flex flex-wrap items-center gap-2", className)}>
      {active.map((item) => (
        <li key={item.key} className="inline-flex min-h-8 max-w-full items-center gap-1.5 rounded-xl bg-[#e9f8e4] px-3 py-1.5 text-xs text-[#236b28]">
          <span className="min-w-0 wrap-break-word">
            {item.label ? <span className="font-semibold">{item.label}: </span> : null}
            <span className="font-extrabold">{item.value}</span>
          </span>
          {item.remove ? (
            <button
              type="button"
              aria-label={item.remove.label}
              disabled={disabled}
              onClick={item.remove.onClick}
              className="-my-0.5 -mr-1 inline-flex size-6 shrink-0 items-center justify-center rounded-lg hover:bg-[#d4edce] focus-visible:ring-2 focus-visible:ring-current disabled:opacity-50"
            >
              <X aria-hidden="true" className="size-3.5" />
            </button>
          ) : null}
        </li>
      ))}
      {clear ? (
        <li>
          <button type="button" disabled={disabled} onClick={clear.onClick} className="inline-flex min-h-8 items-center gap-1.5 rounded-xl bg-[#ffe8e8] px-3 py-1.5 text-xs font-bold text-[#a92d2d] hover:bg-[#ffdada] focus-visible:ring-2 focus-visible:ring-current disabled:opacity-50">
            <X aria-hidden="true" className="size-3.5" />
            {clear.label}
          </button>
        </li>
      ) : null}
    </ul>
  )
}

export function QuestionCheckbox(props: Omit<ComponentProps<"input">, "type" | "className">) {
  return <input {...props} type="checkbox" className="size-5 shrink-0 accent-primary" />
}

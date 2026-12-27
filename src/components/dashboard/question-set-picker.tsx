"use client"

import { useQuery } from "@tanstack/react-query"
import { ChevronLeft, ChevronRight, Search } from "lucide-react"
import Link from "next/link"
import { useState } from "react"
import { useFilterPage } from "./question-filters"
import { Button } from "@/components/ui/button"
import { useDebouncedValue } from "@/hooks/use-debounced-value"
import { getToken } from "@/lib/api/auth"
import { ApiRequestError } from "@/lib/api/errors"
import { canManageQuestionSet, type ScopeSelection } from "@/lib/api/question-scope"
import { listQuestionSets, type QuestionSetListQuery } from "@/lib/api/question-set"
import { translateError } from "@/lib/i18n/dictionaries"
import { homeworkCopy } from "@/lib/i18n/homework-copy"
import { useLanguage } from "@/lib/i18n/language"
import { QuestionSetMetadata, ScopeBadge, ScopeFilter } from "./question-scope"

export function QuestionSetPicker({ pending, onAdd, privateOnly, actionLabel }: {
  pending: boolean
  onAdd: (id: string) => void
  privateOnly?: boolean
  actionLabel?: string
}) {
  const { locale, t } = useLanguage()
  const copy = homeworkCopy[locale]
  const [name, setName] = useState("")
  const [scope, setScope] = useState<ScopeSelection>("all")
  const title = useDebouncedValue(name, 300)
  const [pageIndex, setPageIndex] = useFilterPage([scope, title])
  const query: QuestionSetListQuery = {
    page_index: pageIndex, page_size: 8, title, sort_by: "desc_created_at",
    scope: privateOnly ? "private" : scope === "all" ? undefined : scope,
  }
  const sets = useQuery({
    queryKey: ["question-sets", query],
    queryFn: () => {
      const token = getToken()
      if (!token) throw new ApiRequestError("Unauthorized", "UNAUTHORIZED")
      return listQuestionSets(query, token)
    },
  })
  const result = sets.data
  const items = (result?.question_sets ?? []).filter((item) => !privateOnly || canManageQuestionSet(item))
  const errorCode = sets.error instanceof ApiRequestError ? sets.error.code : undefined
  const page = result?.meta.page && result.meta.page > 0 ? result.meta.page : 1
  const totalPages = result?.meta.total_pages && result.meta.total_pages > 0 ? result.meta.total_pages : 1
  return (
    <div className="mt-4">
      {!privateOnly && <h2 className="text-lg font-extrabold text-[#1c1c1c]">{copy.setPicker}</h2>}
      <div className="relative mt-3">
        <Search className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-[#b0b7b0]" />
        <input value={name} placeholder={copy.searchPlaceholder} aria-label={copy.search} onChange={(event) => setName(event.target.value)} className="h-12 w-full rounded-2xl bg-[#f5f6f7] pr-4 pl-11 text-[15px] font-medium outline-none" />
      </div>
      {!privateOnly && <div className="mt-3 sm:max-w-52"><ScopeFilter value={scope} onChange={setScope} /></div>}
      {sets.isError ? (
        <p className="mt-4 text-sm font-bold text-destructive">{translateError(locale, errorCode)} {errorCode === "UNAUTHORIZED" ? <Link href="/login" className="text-[#3b82f6]">{t.login.title}</Link> : null}</p>
      ) : sets.isPending ? (
        <p className="mt-4 text-sm font-semibold text-[#8b938c]">{copy.setLoading}</p>
      ) : items.length === 0 ? (
        <p className="mt-4 rounded-2xl bg-[#f7f8f7] px-4 py-8 text-center text-sm font-semibold text-[#8b938c]">{copy.setEmpty}</p>
      ) : (
        <ul className="mt-4 flex max-h-[45dvh] flex-col gap-3 overflow-y-auto">
          {items.map((item) => (
            <li key={item.id} className="flex items-center gap-3 rounded-2xl border border-[#eef3ee] px-4 py-3">
              <div className="min-w-0 flex-1">
                <ScopeBadge scope={item.scope} />
                <p className="text-sm font-bold text-[#1c1c1c]">{item.title}</p>
                <p className="mt-1 text-xs font-semibold text-[#8b938c]">{copy.questions.replace("{count}", String(item.questions?.length ?? 0))}</p>
                <QuestionSetMetadata item={item} />
              </div>
              <Button type="button" size="sm" disabled={pending} onClick={() => onAdd(item.id)}>{actionLabel ?? copy.addSet}</Button>
            </li>
          ))}
        </ul>
      )}
      {result && result.meta.total_pages > 1 ? (
        <div className="mt-4 flex justify-end gap-2">
          <Button type="button" variant="outline" size="icon-sm" aria-label={copy.prev} disabled={page <= 1} onClick={() => setPageIndex(page - 1)}><ChevronLeft /></Button>
          <Button type="button" variant="outline" size="icon-sm" aria-label={copy.nextPage} disabled={page >= totalPages} onClick={() => setPageIndex(page + 1)}><ChevronRight /></Button>
        </div>
      ) : null}
    </div>
  )
}

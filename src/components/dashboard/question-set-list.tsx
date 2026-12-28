"use client"

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { CalendarDays, ChevronLeft, ChevronRight, Eye, MoreVertical, Pencil, Plus, Search, Sparkles, Trash2 } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { toast } from "sonner"
import { QuestionFilterSelect, QuestionFilterSummary, useFilterPage } from "@/components/dashboard/question-filters"
import { Button, buttonVariants } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Skeleton } from "@/components/ui/skeleton"
import { useDebouncedValue } from "@/hooks/use-debounced-value"
import { canManageQuestionSet, type ScopeSelection } from "@/lib/api/question-scope"
import { QuestionSetMetadata, ScopeBadge, ScopeFilter, scopeFilterSummary } from "./question-scope"
import { getToken } from "@/lib/api/auth"
import { ApiRequestError } from "@/lib/api/errors"
import { type CreatedAtSort } from "@/lib/api/question"
import { deleteQuestionSet, listQuestionSets, type QuestionSetItem, type QuestionSetListQuery } from "@/lib/api/question-set"
import { translateError } from "@/lib/i18n/dictionaries"
import { useLanguage } from "@/lib/i18n/language"
import { questionSetCopy } from "@/lib/i18n/question-set-copy"

const pageSizes = [10, 20, 50]
const setImageCount = 5

function setImage(id: string) {
  let hash = 0
  for (let index = 0; index < id.length; index += 1) {
    hash = (hash * 31 + id.charCodeAt(index)) >>> 0
  }
  return `/education-icons/question-sets/question_set_${(hash % setImageCount) + 1}.webp`
}

export function QuestionSetList() {
  const { locale, t } = useLanguage()
  const copy = questionSetCopy[locale]
  const queryClient = useQueryClient()
  const [title, setTitle] = useState("")
  const [scope, setScope] = useState<ScopeSelection>("all")
  const [pageSize, setPageSize] = useState(10)
  const [sortBy, setSortBy] = useState<CreatedAtSort>("desc_created_at")
  const setTitleQuery = useDebouncedValue(title, 300)
  const [pendingDelete, setPendingDelete] = useState<QuestionSetItem | null>(null)

  const [pageIndex, setPageIndex] = useFilterPage([scope, setTitleQuery, pageSize, sortBy])

  const query: QuestionSetListQuery = {
    page_index: pageIndex,
    page_size: pageSize,
    title: setTitleQuery,
    scope: scope === "all" ? undefined : scope,
    sort_by: sortBy,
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
  const errorCode = sets.error instanceof ApiRequestError ? sets.error.code : undefined
  const trimmed = title.trim()

  const remove = useMutation({
    mutationFn: (item: QuestionSetItem) => {
      const token = getToken()
      if (!token) throw new ApiRequestError("Unauthorized", "UNAUTHORIZED")
      if (!canManageQuestionSet(item)) throw new ApiRequestError("Forbidden", "QUESTION_SET_FORBIDDEN")
      return deleteQuestionSet(item.id, token)
    },
    onSuccess: () => {
      toast.success(copy.deleted)
      void queryClient.invalidateQueries({ queryKey: ["question-sets"] })
      void queryClient.invalidateQueries({ queryKey: ["question-set"] })
      void queryClient.invalidateQueries({ queryKey: ["question-summary"] })
    },
    onError: (error) => {
      const code = error instanceof ApiRequestError ? error.code : undefined
      toast.error(translateError(locale, code))
    },
  })

  const pageText = result
    ? copy.page
        .replace("{page}", String(result.meta.page > 0 ? result.meta.page : 1))
        .replace("{totalPages}", String(result.meta.total_pages > 0 ? result.meta.total_pages : 1))
    : null

  return (
    <div className="flex flex-col gap-5">
      <header className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex items-center gap-4">
          <Image src="/education-icons/headers/question-sets.webp" alt="" width={128} height={128} className="size-28 object-contain" />
          <div>
            <h1 className="text-[32px] leading-none font-extrabold text-[#1c1c1c]">{copy.title}</h1>
            <p className="mt-2 text-sm font-medium text-[#8b938c]">{copy.lead}</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link href="/dashboard/question-sets/ai" className={buttonVariants({ variant: "secondary" })}>
            <Sparkles />
            {copy.createWithAi}
          </Link>
          <Link href="/dashboard/question-sets/new" className={buttonVariants()}>
            <Plus />
            {copy.create}
          </Link>
        </div>
      </header>

      <section className="rounded-[28px] border border-[#eef3ee] bg-white p-5 shadow-[0_10px_30px_rgba(40,80,40,0.04)]">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative min-w-0 flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-[#b0b7b0]" />
            <input
              value={title}
              placeholder={copy.searchPlaceholder}
              aria-label={copy.search}
              onChange={(event) => setTitle(event.target.value)}
              className="h-12 w-full rounded-2xl bg-[#f5f6f7] pr-4 pl-11 text-[15px] font-medium text-[#2c2c2c] outline-none placeholder:font-medium placeholder:text-[#b0b7b0]"
            />
          </div>
          <ScopeFilter value={scope} onChange={setScope} />
          <QuestionFilterSelect
            inline
            label={copy.sort}
            value={sortBy}
            onChange={setSortBy}
            options={[
              { value: "desc_created_at", label: copy.newest },
              { value: "asc_created_at", label: copy.oldest },
            ]}
          />
        </div>
        <QuestionFilterSummary
          className="mt-4"
          filters={[trimmed ? { key: "title", label: copy.search, value: trimmed } : null, scopeFilterSummary(locale, scope)]}
          clear={{ label: copy.clear, onClick: () => { setTitle(""); setScope("all") } }}
        />
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <p className="text-sm font-semibold text-[#6b7280]">
            {result ? copy.showing.replace("{total}", String(result.meta.total)) : sets.isPending ? copy.loading : null}
          </p>
          {pageText ? (
            <span className="inline-flex h-7 items-center rounded-full bg-[#e7f8df] px-3 text-[13px] font-bold text-[#2f9d32]">{pageText}</span>
          ) : null}
        </div>
        <QuestionFilterSelect
          inline
          label={copy.pageSize}
          value={String(pageSize)}
          onChange={(value) => setPageSize(Number(value))}
          options={pageSizes.map((size) => ({ value: String(size), label: String(size) }))}
        />
      </div>

      {sets.isError ? (
        <p className="rounded-2xl border border-[#ffd5d5] bg-white px-5 py-4 font-bold text-destructive">
          {translateError(locale, errorCode)}
          {errorCode === "UNAUTHORIZED" ? (
            <> <Link href="/login" className="text-[#3b82f6]">{t.login.title}</Link></>
          ) : null}
        </p>
      ) : null}

      {sets.isPending ? (
        <div className="flex flex-col gap-4">
          <Skeleton className="h-28 rounded-[24px] bg-white" />
          <Skeleton className="h-28 rounded-[24px] bg-white" />
        </div>
      ) : result && result.question_sets.length === 0 ? (
        <p className="rounded-[24px] border border-[#eef3ee] bg-white px-5 py-10 text-center font-bold text-[#8b938c]">
          {trimmed || scope !== "all" ? copy.noMatch : copy.empty}
        </p>
      ) : result ? (
        <ul className={sets.isFetching ? "flex flex-col gap-4 opacity-60" : "flex flex-col gap-4"}>
          {result.question_sets.map((item) => (
            <SetCard key={item.id} item={item} onDelete={() => setPendingDelete(item)} />
          ))}
        </ul>
      ) : null}

      {result && result.meta.total_pages > 1 ? (
        <PageNumbers
          page={result.meta.page}
          total={result.meta.total_pages}
          previousLabel={copy.prev}
          nextLabel={copy.next}
          onChange={setPageIndex}
        />
      ) : null}

      <Dialog open={pendingDelete !== null} onOpenChange={(open) => { if (!open) setPendingDelete(null) }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{copy.confirmDeleteTitle}</DialogTitle>
            <DialogDescription>{copy.confirmDeleteBody}</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setPendingDelete(null)}>{copy.cancel}</Button>
            <Button
              type="button"
              variant="destructive"
              disabled={remove.isPending}
              onClick={() => {
                const id = pendingDelete
                setPendingDelete(null)
                if (id) remove.mutate(id)
              }}
            >
              {copy.delete}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

function SetCard({ item, onDelete }: { item: QuestionSetItem; onDelete: () => void }) {
  const { locale } = useLanguage()
  const copy = questionSetCopy[locale]
  const router = useRouter()
  return (
    <li className="flex flex-col gap-4 rounded-[24px] border border-[#eef3ee] bg-white p-4 shadow-[0_8px_24px_rgba(40,80,40,0.04)] lg:flex-row lg:items-center">
      <Image
        src={setImage(item.id)}
        alt=""
        width={60}
        height={60}
        className="size-16 shrink-0 rounded-2xl object-contain"
      />
      <div className="min-w-0 flex-1">
        <p className="text-lg font-extrabold text-[#1c1c1c]">{item.title}</p>
        <p className="mt-1 line-clamp-2 text-sm font-medium text-[#6b7280]">{item.description || copy.noDescription}</p>
        <div className="mt-3 flex flex-wrap items-center gap-3 text-sm font-semibold text-[#6b7280]">
          <ScopeBadge scope={item.scope} />
          <span>{copy.questions.replace("{count}", String(item.questions?.length ?? 0))}</span>
        </div>
        <QuestionSetMetadata item={item} />
      </div>
      <div className="flex shrink-0 flex-col items-end gap-2 lg:self-start">
        <div className="flex items-center gap-1">
          <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#4b5563]">
            <CalendarDays className="size-4" />
            {formatDay(item.created_at, locale)}
          </span>
          {canManageQuestionSet(item) && <DropdownMenu>
            <DropdownMenuTrigger render={<Button variant="ghost" size="icon-xs" aria-label={copy.edit} />}>
              <MoreVertical />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" style={{ minWidth: "14rem" }}>
              <DropdownMenuItem onClick={() => router.push(`/dashboard/question-sets/${item.id}`)} style={{ paddingBlock: 8, paddingInline: 10 }}>
                <Pencil />
                {copy.edit}
              </DropdownMenuItem>
              <DropdownMenuItem variant="destructive" onClick={onDelete} style={{ paddingBlock: 8, paddingInline: 10 }}>
                <Trash2 />
                {copy.delete}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>}
        </div>
        <Link href={`/dashboard/question-sets/${item.id}`} className={buttonVariants({ variant: "outline", size: "sm" })}>
          <Eye />
          {copy.view}
          <ChevronRight />
        </Link>
      </div>
    </li>
  )
}

function PageNumbers({
  page,
  total,
  previousLabel,
  nextLabel,
  onChange,
}: {
  page: number
  total: number
  previousLabel: string
  nextLabel: string
  onChange: (page: number) => void
}) {
  const start = Math.max(1, Math.min(page - 2, total - 4))
  const end = Math.min(total, start + 4)
  const pages = Array.from({ length: Math.max(0, end - start + 1) }, (_, index) => start + index)
  return (
    <div className="flex items-center justify-center gap-2 pt-2">
      <Button type="button" variant="outline" size="icon-sm" aria-label={previousLabel} disabled={page <= 1} onClick={() => onChange(page - 1)}>
        <ChevronLeft />
      </Button>
      {pages.map((item) => (
        <Button key={item} type="button" variant={item === page ? "default" : "outline"} size="icon-sm" onClick={() => onChange(item)}>
          {item}
        </Button>
      ))}
      <Button type="button" variant="outline" size="icon-sm" aria-label={nextLabel} disabled={page >= total} onClick={() => onChange(page + 1)}>
        <ChevronRight />
      </Button>
    </div>
  )
}

function formatDay(iso: string, locale: "vi" | "en") {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ""
  const parts = new Intl.DateTimeFormat(locale === "vi" ? "vi-VN" : "en-GB", {
    timeZone: "Asia/Ho_Chi_Minh",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).formatToParts(date)
  const pick = (type: Intl.DateTimeFormatPartTypes) => parts.find((part) => part.type === type)?.value ?? ""
  return `${pick("day")}/${pick("month")}/${pick("year")}`
}

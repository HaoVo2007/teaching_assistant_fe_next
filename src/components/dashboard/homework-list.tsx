"use client"

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { BarChart3, CalendarDays, ChevronLeft, ChevronRight, ClipboardList, Download, Eye, MoreVertical, Pencil, Plus, Search, Trash2 } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { toast } from "sonner"
import { Button, buttonVariants } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { useDebouncedValue } from "@/hooks/use-debounced-value"
import { getToken } from "@/lib/api/auth"
import { listClasses } from "@/lib/api/class"
import { ApiRequestError } from "@/lib/api/errors"
import { deleteHomework, listHomeworks, type Homework, type HomeworkListQuery } from "@/lib/api/homework"
import { translateError } from "@/lib/i18n/dictionaries"
import { homeworkCopy } from "@/lib/i18n/homework-copy"
import { useLanguage } from "@/lib/i18n/language"
import { homeworkImage } from "@/components/dashboard/homework-questions"
import { HomeworkDownloadDialog } from "@/components/dashboard/homework-preview"

const pageSizes = [10, 20, 50]

export function HomeworkList({ initialScope }: { initialScope: "class" | "public" }) {
  const { locale, t } = useLanguage()
  const copy = homeworkCopy[locale]
  const queryClient = useQueryClient()
  const router = useRouter()
  const [search, setSearch] = useState("")
  const [scope, setScope] = useState<"class" | "public">(initialScope)
  const [pageSize, setPageSize] = useState(10)
  const [pageIndex, setPageIndex] = useState(1)
  const [pendingDelete, setPendingDelete] = useState<Homework | null>(null)
  const [downloading, setDownloading] = useState<Homework | null>(null)
  const searchQuery = useDebouncedValue(search, 300)

  useEffect(() => {
    setScope(initialScope)
  }, [initialScope])

  useEffect(() => {
    setPageIndex(1)
  }, [searchQuery, scope, pageSize])

  function chooseScope(next: "class" | "public") {
    setScope(next)
    router.replace(next === "public" ? "/dashboard/homeworks?scope=public" : "/dashboard/homeworks?scope=class")
  }

  const query: HomeworkListQuery = {
    page_index: pageIndex,
    page_size: pageSize,
    search: searchQuery,
    is_public: scope === "public" ? true : undefined,
  }
  const homeworks = useQuery({
    queryKey: ["homeworks", query],
    placeholderData: keepPreviousData,
    queryFn: () => {
      const token = getToken()
      if (!token) throw new ApiRequestError("Unauthorized", "UNAUTHORIZED")
      return listHomeworks(query, token)
    },
  })
  const classes = useQuery({
    queryKey: ["classes", "homework-names"],
    queryFn: () => {
      const token = getToken()
      if (!token) throw new ApiRequestError("Unauthorized", "UNAUTHORIZED")
      return listClasses({ page_index: 1, page_size: 100 }, token)
    },
  })
  const className = new Map((classes.data?.classes ?? []).map((item) => [item.id, item.name]))
  const result = homeworks.data
  const errorCode = homeworks.error instanceof ApiRequestError ? homeworks.error.code : undefined

  const remove = useMutation({
    mutationFn: (homework: Homework) => {
      const token = getToken()
      if (!token) throw new ApiRequestError("Unauthorized", "UNAUTHORIZED")
      return deleteHomework(homework.id, token)
    },
    onSuccess: () => {
      toast.success(copy.deleted)
      setPendingDelete(null)
      void queryClient.invalidateQueries({ queryKey: ["homeworks"] })
    },
    onError: (error) => {
      const code = error instanceof ApiRequestError ? error.code : undefined
      toast.error(translateError(locale, code))
    },
  })

  const page = result?.meta.page && result.meta.page > 0 ? result.meta.page : 1
  const totalPages = result?.meta.total_pages && result.meta.total_pages > 0 ? result.meta.total_pages : 1

  return (
    <div className="flex flex-col gap-5">
      <header className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex items-center gap-4">
          <Image src="/education-icons/headers/homework.webp" alt="" width={128} height={128} className="size-24 object-contain" />
          <div>
            <h1 className="text-[32px] leading-none font-extrabold text-[#1c1c1c]">{copy.title}</h1>
            <p className="mt-2 text-sm font-medium text-[#8b938c]">{copy.lead}</p>
          </div>
        </div>
        <Link href="/dashboard/homeworks/new" className={buttonVariants()}>
          <Plus />
          {copy.create}
        </Link>
      </header>

      <section className="rounded-[28px] border border-[#eef3ee] bg-white p-5 shadow-[0_10px_30px_rgba(40,80,40,0.04)]">
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => chooseScope("class")}
            className={scope === "class" ? "h-11 rounded-xl bg-[#e9f8e4] text-sm font-bold text-[#2f9d32]" : "h-11 rounded-xl bg-[#f5f6f7] text-sm font-bold text-[#4b5563]"}
          >
            {copy.classWork}
          </button>
          <button
            type="button"
            onClick={() => chooseScope("public")}
            className={scope === "public" ? "h-11 rounded-xl bg-[#e7f6ff] text-sm font-bold text-[#1d7ab5]" : "h-11 rounded-xl bg-[#f5f6f7] text-sm font-bold text-[#4b5563]"}
          >
            {copy.publicWork}
          </button>
        </div>
        <div className="mt-4 flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative min-w-0 flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-[#b0b7b0]" />
            <input
              value={search}
              placeholder={copy.searchPlaceholder}
              aria-label={copy.search}
              onChange={(event) => setSearch(event.target.value)}
              className="h-12 w-full rounded-2xl bg-[#f5f6f7] pr-4 pl-11 text-[15px] font-medium text-[#2c2c2c] outline-none placeholder:font-medium placeholder:text-[#b0b7b0]"
            />
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm font-semibold whitespace-nowrap text-[#8b938c]">{copy.pageSize}</span>
            <Select value={String(pageSize)} items={pageSizes.map((size) => ({ value: String(size), label: String(size) }))} onValueChange={(value) => { if (value) setPageSize(Number(value)) }}>
              <SelectTrigger className="w-24 normal-case tracking-normal" style={{ height: 40, borderColor: "#e8e8e8", textTransform: "none", fontWeight: 700 }}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {pageSizes.map((size) => <SelectItem key={size} value={String(size)}>{size}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        </div>
      </section>

      {homeworks.isError ? (
        <p className="rounded-2xl border border-[#ffd5d5] bg-white px-5 py-4 font-bold text-destructive">
          {translateError(locale, errorCode)}
          {errorCode === "UNAUTHORIZED" ? <> <Link href="/login" className="text-[#3b82f6]">{t.login.title}</Link></> : null}
        </p>
      ) : homeworks.isPending ? (
        <div className="flex flex-col gap-4">
          <Skeleton className="h-28 rounded-[24px] bg-white" />
          <Skeleton className="h-28 rounded-[24px] bg-white" />
        </div>
      ) : result && result.homeworks.length === 0 ? (
        <p className="rounded-[24px] border border-[#eef3ee] bg-white px-5 py-10 text-center font-bold text-[#8b938c]">
          {search.trim() ? copy.noMatch : copy.empty}
        </p>
      ) : result ? (
        <ul className="flex flex-col gap-4">
          {result.homeworks.map((item) => (
            <HomeworkCard
              key={item.id}
              item={item}
              className={className.get(item.class_id) ?? ""}
              onDelete={() => setPendingDelete(item)}
              onDownload={() => setDownloading(item)}
            />
          ))}
        </ul>
      ) : null}

      {result && result.meta.total_pages > 1 ? (
        <div className="flex items-center justify-center gap-2">
          <Button type="button" variant="outline" size="icon-sm" aria-label={copy.prev} disabled={page <= 1} onClick={() => setPageIndex(page - 1)}>
            <ChevronLeft />
          </Button>
          <span className="text-sm font-bold text-[#4b5563]">{copy.page.replace("{page}", String(page)).replace("{totalPages}", String(totalPages))}</span>
          <Button type="button" variant="outline" size="icon-sm" aria-label={copy.nextPage} disabled={page >= totalPages} onClick={() => setPageIndex(page + 1)}>
            <ChevronRight />
          </Button>
        </div>
      ) : null}

      <Dialog open={pendingDelete !== null} onOpenChange={(open) => { if (!open) setPendingDelete(null) }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{copy.confirmDeleteTitle}</DialogTitle>
            <DialogDescription>{copy.confirmDeleteBody}</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setPendingDelete(null)}>{copy.cancel}</Button>
            <Button type="button" variant="destructive" disabled={remove.isPending} onClick={() => { if (pendingDelete) remove.mutate(pendingDelete) }}>
              {copy.delete}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <HomeworkDownloadDialog item={downloading} open={downloading !== null} onOpenChange={(open) => { if (!open) setDownloading(null) }} />
    </div>
  )
}

function HomeworkCard({ item, className, onDelete, onDownload }: { item: Homework; className: string; onDelete: () => void; onDownload: () => void }) {
  const { locale } = useLanguage()
  const copy = homeworkCopy[locale]
  const router = useRouter()
  const due = item.due_date ? copy.due.replace("{date}", formatDay(item.due_date, locale)) : copy.noDue
  const questionCount = item.stats?.question_count ?? item.questions.length
  const dueState = item.stats?.due_state
  return (
    <li className="flex flex-col gap-4 rounded-[24px] border border-[#eef3ee] bg-white p-4 shadow-[0_8px_24px_rgba(40,80,40,0.04)] lg:flex-row lg:items-center">
      <Image src={homeworkImage(item.id)} alt="" width={80} height={80} className="size-20 shrink-0 rounded-2xl object-contain" />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className={item.is_public ? "inline-flex h-6 items-center rounded-full bg-[#e7f6ff] px-2.5 text-xs font-bold text-[#1d7ab5]" : "inline-flex h-6 items-center rounded-full bg-[#e7f6e4] px-2.5 text-xs font-bold text-[#3d8f2e]"}>
            {item.is_public ? copy.publicWork : className || copy.classWork}
          </span>
          <span className="inline-flex h-6 items-center rounded-full bg-[#f3e8ff] px-2.5 text-xs font-bold text-[#7c4dbe]">
            {copy.questions.replace("{count}", String(questionCount))}
          </span>
          {dueState === "open" ? (
            <span className="inline-flex h-6 items-center rounded-full bg-[#e7f6e4] px-2.5 text-xs font-bold text-[#3d8f2e]">{copy.dueOpen}</span>
          ) : dueState === "closed" ? (
            <span className="inline-flex h-6 items-center rounded-full bg-[#ffe8e8] px-2.5 text-xs font-bold text-[#d64545]">{copy.dueClosed}</span>
          ) : null}
        </div>
        <p className="mt-2 text-lg font-extrabold text-[#1c1c1c]">{item.title}</p>
        {item.description ? <p className="mt-1 line-clamp-2 text-sm font-medium text-[#6b7280]">{item.description}</p> : null}
      </div>
      <div className="flex shrink-0 items-center gap-3 self-start lg:self-center">
        <div className="flex h-[4.5rem] w-[13.75rem] items-center gap-3 rounded-[20px] bg-[#e9f8e8] px-4">
          <BarChart3 className="size-5 shrink-0 text-[#2f9d32]" />
          <div className="w-[4.25rem]">
            <div className="text-[28px] leading-none font-extrabold text-[#22a34a] tabular-nums">{item.stats ? formatScore(item.stats.average_score) : "—"}</div>
            <div className="mt-1 text-xs font-semibold text-[#7d8a78]">{copy.averageShort}</div>
          </div>
          <span className="h-9 w-px shrink-0 bg-[#d5e8d2]" />
          <div className="w-[3.25rem]">
            <div className="text-[28px] leading-none font-extrabold text-[#1c1c1c] tabular-nums">{item.stats ? item.stats.submitted_count : "—"}</div>
            <div className="mt-1 text-xs font-semibold text-[#7d8a78]">{copy.submittedShort}</div>
          </div>
        </div>
        <div className="flex w-[12rem] flex-col items-end gap-2">
          <div className="flex items-center gap-1">
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-sm font-semibold text-[#4b5563]">
              <CalendarDays className="size-4" />
              {due}
            </span>
            <DropdownMenu>
              <DropdownMenuTrigger render={<Button variant="ghost" size="icon-xs" aria-label={copy.actions} />}>
                <MoreVertical />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" style={{ minWidth: "13.5rem" }}>
                <DropdownMenuItem onClick={() => router.push(`/dashboard/homeworks/${item.id}/submissions`)} style={{ paddingBlock: 8, paddingInline: 10 }}>
                  <ClipboardList />
                  {copy.viewSubmissions}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => router.push(`/dashboard/homeworks/${item.id}/edit`)} style={{ paddingBlock: 8, paddingInline: 10 }}>
                  <Pencil />
                  {copy.edit}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={onDownload} style={{ paddingBlock: 8, paddingInline: 10 }}>
                  <Download />
                  {copy.download}
                </DropdownMenuItem>
                <DropdownMenuItem variant="destructive" onClick={onDelete} style={{ paddingBlock: 8, paddingInline: 10 }}>
                  <Trash2 />
                  {copy.delete}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
          <Link href={`/dashboard/homeworks/${item.id}`} className={buttonVariants({ variant: "outline", size: "sm" })}>
            <Eye />
            {copy.view}
            <ChevronRight />
          </Link>
        </div>
      </div>
    </li>
  )
}

function formatScore(value: number) {
  if (!Number.isFinite(value)) return "—"
  return `${Math.round(value <= 1 ? value * 100 : value)}%`
}

function formatDay(value: string, locale: "vi" | "en") {
  const date = new Date(`${value}T00:00:00Z`)
  if (Number.isNaN(date.getTime())) return value
  const parts = new Intl.DateTimeFormat(locale === "vi" ? "vi-VN" : "en-GB", {
    timeZone: "Asia/Ho_Chi_Minh",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).formatToParts(date)
  const pick = (type: Intl.DateTimeFormatPartTypes) => parts.find((part) => part.type === type)?.value ?? ""
  return `${pick("day")}/${pick("month")}/${pick("year")}`
}

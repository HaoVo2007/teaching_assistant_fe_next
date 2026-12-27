"use client"

import {
  BarChart3,
  Bell,
  BookOpen,
  FileText,
  Gamepad2,
  Home,
  Library,
  LogOut,
  Menu,
  School,
  Settings,
  UserRound,
} from "lucide-react"
import Image from "next/image"
import { useQueryClient } from "@tanstack/react-query"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useEffect, useState, useSyncExternalStore } from "react"
import { LanguageSwitch } from "@/components/language-switch"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet"
import { clearToken, getAccountName, getValidToken, hasValidToken, subscribeToToken } from "@/lib/api/auth"
import { ApiRequestError } from "@/lib/api/errors"
import { useLanguage } from "@/lib/i18n/language"
import { cn } from "@/lib/utils"

const items = [
  { href: "/dashboard", key: "home", icon: Home },
  { href: "/dashboard/questions", key: "questions", icon: Library },
  { href: "/dashboard/question-sets", key: "questionSets", icon: BookOpen },
  { href: "/dashboard/homeworks", key: "homework", icon: FileText },
  { href: "/dashboard/classes", key: "classes", icon: School },
  { href: "/dashboard/games", key: "games", icon: Gamepad2 },
  { href: "", key: "stats", icon: BarChart3 },
  { href: "", key: "settings", icon: Settings },
] as const

function Logo() {
  return (
    <Link
      href="/dashboard"
      className="mx-auto block w-[78%] overflow-hidden"
      style={{ aspectRatio: "1122 / 445" }}
    >
      <Image
        src="/logo.png"
        alt="Teaching Assignment"
        width={1536}
        height={1024}
        priority
        className="h-auto max-w-none"
        style={{ width: "136.9%", marginLeft: "-18.8%", marginTop: "-21.4%" }}
      />
    </Link>
  )
}

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname()
  const { t } = useLanguage()

  return (
    <nav className="flex flex-col gap-1">
      {items.map((item) => {
        const active = item.href === "/dashboard/questions"
          ? pathname.startsWith("/dashboard/questions")
          : item.href === "/dashboard/classes"
            ? pathname.startsWith("/dashboard/classes")
            : item.href === "/dashboard/question-sets"
              ? pathname.startsWith("/dashboard/question-sets")
              : item.href === "/dashboard/homeworks"
                ? pathname.startsWith("/dashboard/homeworks")
                : item.key === "games"
                  ? pathname.startsWith("/dashboard/games")
                  : item.key === "home" && pathname === "/dashboard"
        const Icon = item.icon
        const className = cn(
          "flex h-11 items-center gap-3 rounded-xl px-3 text-[15px] font-bold",
          active ? "bg-[#e9f8e4] text-[#2f9d32]" : "text-[#4b5563] hover:bg-[#f4f7f4]"
        )
        const body = (
          <>
            <Icon className="size-5" />
            <span className="flex-1 text-left">{t.nav[item.key]}</span>
          </>
        )
        if (!item.href) {
          return (
            <button key={item.key} type="button" className={className}>
              {body}
            </button>
          )
        }
        return (
          <Link key={item.key} href={item.href} onClick={onNavigate} aria-current={active ? "page" : undefined} className={className}>
            {body}
          </Link>
        )
      })}
    </nav>
  )
}

function AccountCard({ name }: { name: string }) {
  const { t } = useLanguage()
  return (
    <div className="rounded-2xl border border-[#eef2ee] bg-white p-3 shadow-[0_8px_24px_rgba(40,80,40,0.04)]">
      <div className="flex items-center gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[#ffe8d6] text-[#d97746]">
          <UserRound className="size-5" />
        </span>
        <span className="min-w-0">
          <span className="block truncate text-sm font-extrabold text-[#1c1c1c]">{name || t.nav.teacherMeta}</span>
          {name && <span className="block truncate text-xs font-semibold text-[#8b938c]">{t.nav.teacherMeta}</span>}
        </span>
      </div>
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="mt-3 w-full"
        onClick={clearToken}
      >
        <LogOut />
        {t.nav.logout}
      </Button>
    </div>
  )
}

function Crumb() {
  const pathname = usePathname()
  const { t } = useLanguage()
  const questionDetail = /^\/dashboard\/questions\/[^/]+$/.test(pathname)
  const classDetail = /^\/dashboard\/classes\/[^/]+$/.test(pathname)
  const setCreate = pathname === "/dashboard/question-sets/new"
  const setAi = pathname === "/dashboard/question-sets/ai"
  const setEdit = /^\/dashboard\/question-sets\/[^/]+$/.test(pathname) && !setCreate && !setAi
  const homeworkCreate = pathname === "/dashboard/homeworks/new"
  const homeworkPaper = /^\/dashboard\/homeworks\/[^/]+$/.test(pathname)
  const homeworkEditPage = /^\/dashboard\/homeworks\/[^/]+\/edit$/.test(pathname)
  const homeworkSubmissions = /^\/dashboard\/homeworks\/[^/]+\/submissions$/.test(pathname)
  const current = pathname.startsWith("/dashboard/questions")
    ? t.nav.questions
    : pathname.startsWith("/dashboard/classes")
      ? t.nav.classes
      : pathname.startsWith("/dashboard/question-sets")
        ? t.nav.questionSets
        : pathname.startsWith("/dashboard/homeworks")
          ? t.nav.homework
          : pathname.startsWith("/dashboard/games")
            ? t.nav.games
            : t.nav.home

  return (
    <nav aria-label={t.dashboard.bankTitle} className="flex items-center gap-2 text-[13px] font-semibold text-[#9aa39a]">
      <Link href="/dashboard" className="text-[#9aa39a]" aria-label={t.nav.home}>
        <Home className="size-4" />
      </Link>
      <span>/</span>
      {questionDetail ? (
        <Link href="/dashboard/questions" className="text-[#9aa39a]">{t.nav.questions}</Link>
      ) : classDetail ? (
        <Link href="/dashboard/classes" className="text-[#9aa39a]">{t.nav.classes}</Link>
      ) : setCreate || setAi || setEdit ? (
        <Link href="/dashboard/question-sets" className="text-[#9aa39a]">{t.nav.questionSets}</Link>
      ) : homeworkCreate || homeworkPaper || homeworkEditPage || homeworkSubmissions ? (
        <Link href="/dashboard/homeworks" className="text-[#9aa39a]">{t.nav.homework}</Link>
      ) : (
        <span className="text-[#6b7280]">{current}</span>
      )}
      {questionDetail ? (
        <>
          <span>/</span>
          <span className="text-[#6b7280]">{t.nav.questionDetail}</span>
        </>
      ) : null}
      {classDetail ? (
        <>
          <span>/</span>
          <span className="text-[#6b7280]">{t.nav.classDetail}</span>
        </>
      ) : null}
      {setCreate || setAi || setEdit ? (
        <>
          <span>/</span>
          <span className="text-[#6b7280]">{setCreate ? t.nav.questionSetCreate : setAi ? t.nav.questionSetCreateAi : t.nav.questionSetEdit}</span>
        </>
      ) : null}
      {homeworkCreate || homeworkPaper || homeworkEditPage || homeworkSubmissions ? (
        <>
          <span>/</span>
          <span className="text-[#6b7280]">{homeworkCreate ? t.nav.homeworkCreate : homeworkEditPage ? t.nav.homeworkEdit : homeworkSubmissions ? t.nav.homeworkSubmissions : t.nav.homeworkDetail}</span>
        </>
      ) : null}
    </nav>
  )
}

function isUnauthorized(error: unknown) {
  return error instanceof ApiRequestError && error.code === "UNAUTHORIZED"
}

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const { t } = useLanguage()
  const pathname = usePathname()
  const router = useRouter()
  const queryClient = useQueryClient()
  const [open, setOpen] = useState(false)
  const token = useSyncExternalStore(subscribeToToken, getValidToken, () => null)

  useEffect(() => {
    function sendToLogin() {
      clearToken()
      queryClient.clear()
      router.replace("/login")
    }

    // The server snapshot is empty during hydration. Check browser storage
    // before redirecting a teacher who already has a valid session.
    if (!token && !hasValidToken()) {
      sendToLogin()
      return
    }

    const queries = queryClient.getQueryCache().subscribe((event) => {
      if (event.type === "updated" && isUnauthorized(event.query.state.error)) sendToLogin()
    })
    const mutations = queryClient.getMutationCache().subscribe((event) => {
      if (event.type === "updated" && isUnauthorized(event.mutation.state.error)) sendToLogin()
    })
    return () => {
      queries()
      mutations()
    }
  }, [queryClient, router, token])

  if (!token) return null
  const name = getAccountName(token)

  if ([
    "/dashboard/games/knowledge-journey",
    "/dashboard/games/tug-of-war",
    "/dashboard/games/territory-war",
    "/dashboard/games/head-motion-quiz",
    "/dashboard/games/lucky-fishing",
    "/dashboard/games/lucky-marble-race",
    "/dashboard/games/lucky-duck-race",
    "/dashboard/games/lucky-ufo",
    "/dashboard/games/dino-chase",
    "/dashboard/games/hot-potato",
    "/dashboard/games/crazy-claw",
    "/dashboard/games/crazy-octopus",
    "/dashboard/games/cat-and-mouse",
    "/dashboard/games/cowboy-lasso",
  ].includes(pathname)) return children

  return (
    <div className="flex min-h-svh bg-[#f3faf4]">
      <aside className="sticky top-0 hidden h-svh w-[248px] shrink-0 flex-col bg-white px-4 py-5 lg:flex">
        <Logo />
        <div className="mt-3 flex-1 overflow-y-auto">
          <NavLinks />
        </div>
        <AccountCard name={name} />
      </aside>
      <div className="relative flex min-w-0 flex-1 flex-col">
        <div className="pointer-events-none absolute -top-16 right-0 h-64 w-[28rem] rounded-full bg-[#e7f6d4] blur-3xl" />
        <div className="pointer-events-none absolute top-40 -left-10 h-40 w-40 rounded-full bg-[#e5f8df] blur-2xl" />
        <header className="relative flex items-center justify-between gap-3 px-4 pt-5 sm:px-8">
          <div className="flex items-center gap-3">
            <Sheet open={open} onOpenChange={setOpen}>
              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                className="lg:hidden"
                aria-label={t.nav.menu}
                onClick={() => setOpen(true)}
              >
                <Menu />
              </Button>
              <SheetContent side="left" className="w-72 bg-white p-4">
                <SheetTitle className="sr-only">{t.nav.menu}</SheetTitle>
                <Logo />
                <div className="mt-3">
                  <NavLinks onNavigate={() => setOpen(false)} />
                </div>
                <div className="mt-6">
                  <AccountCard name={name} />
                </div>
              </SheetContent>
            </Sheet>
            <Crumb />
          </div>
          <div className="flex items-center gap-3">
            <Button type="button" variant="outline" size="icon-sm" aria-label={t.nav.notifications} className="relative">
              <Bell />
              <span className="absolute -top-0.5 -right-0.5 grid size-4 place-items-center rounded-full bg-[#ff4d4f] text-[10px] font-extrabold text-white">
                2
              </span>
            </Button>
            <LanguageSwitch variant="pill" />
          </div>
        </header>
        <div className="relative flex-1 px-4 py-6 sm:px-8">{children}</div>
      </div>
    </div>
  )
}

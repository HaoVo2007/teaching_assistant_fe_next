"use client"

import { ChevronDown } from "lucide-react"
import { useId } from "react"
import { locales, type Locale } from "@/lib/i18n/dictionaries"
import { buttonVariants } from "@/components/ui/button"
import { useLanguage } from "@/lib/i18n/language"
import { cn } from "@/lib/utils"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

const labels = { vi: "VI", en: "EN" } as const
const names = { vi: "Tiếng Việt", en: "English" } as const

function Flag({ locale }: { locale: Locale }) {
  const rawId = useId()
  const clipId = rawId.replace(/:/g, "")
  if (locale === "vi") {
    return (
      <svg viewBox="0 0 30 20" className="h-4 w-6 shrink-0 rounded-[3px]" aria-hidden="true">
        <rect width="30" height="20" fill="#da251d" />
        <polygon fill="#ff0" points="15,3.2 16.8,8.4 22.3,8.4 17.9,11.6 19.6,16.8 15,13.7 10.4,16.8 12.1,11.6 7.7,8.4 13.2,8.4" />
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 60 30" className="h-4 w-6 shrink-0 rounded-[3px]" aria-hidden="true">
      <clipPath id={clipId}>
        <path d="M0,0 h60 v30 h-60 z" />
      </clipPath>
      <g clipPath={`url(#${clipId})`}>
        <path d="M0,0 v30 h60 v-30 z" fill="#012169" />
        <path d="M0,0 L60,30 M60,0 L0,30" stroke="#fff" strokeWidth="6" />
        <path d="M0,0 L60,30 M60,0 L0,30" stroke="#C8102E" strokeWidth="4" />
        <path d="M30,0 v30 M0,15 h60" stroke="#fff" strokeWidth="10" />
        <path d="M30,0 v30 M0,15 h60" stroke="#C8102E" strokeWidth="6" />
      </g>
    </svg>
  )
}

export function LanguageSwitch({
  align = "end",
  variant = "toggle",
}: {
  align?: "start" | "end"
  variant?: "toggle" | "pill"
}) {
  const { locale, setLocale, t } = useLanguage()

  if (variant === "pill") {
    return (
      <DropdownMenu>
        <DropdownMenuTrigger
          aria-label={t.language.label}
          className={buttonVariants({ variant: "outline", size: "sm" })}
        >
          <Flag locale={locale} />
          {names[locale]}
          <ChevronDown className="size-4 text-[#8b938c]" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          {locales.map((item) => (
            <DropdownMenuItem key={item} onClick={() => setLocale(item)}>
              <Flag locale={item} />
              {names[item]}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    )
  }

  return (
    <div
      className={align === "start" ? "flex justify-start" : "flex justify-end"}
      role="group"
      aria-label={t.language.label}
    >
      <div className="flex rounded-lg bg-muted p-1">
        {locales.map((item) => (
          <button
            key={item}
            type="button"
            aria-pressed={locale === item}
            onClick={() => setLocale(item)}
            className={cn(
              "inline-flex h-8 items-center gap-1.5 rounded-[12px] px-3 text-sm font-bold",
              locale === item ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"
            )}
          >
            <Flag locale={item} />
            {labels[item]}
          </button>
        ))}
      </div>
    </div>
  )
}

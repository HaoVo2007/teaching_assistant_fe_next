"use client"

import { Bell } from "lucide-react"
import { useLanguage } from "@/lib/i18n/language"

export function Notifications() {
  const { t } = useLanguage()

  return (
    <div className="flex flex-col gap-5">
      <h1 className="text-[32px] leading-none font-extrabold text-[#1c1c1c]">{t.nav.notifications}</h1>
      <section className="grid min-h-64 place-items-center rounded-[28px] border border-[#eef3ee] bg-white p-6 text-center shadow-[0_10px_30px_rgba(40,80,40,0.04)]">
        <div className="flex flex-col items-center gap-3">
          <span className="grid size-16 place-items-center rounded-2xl bg-[#e9f8e4] text-[#2f9d32]">
            <Bell aria-hidden="true" className="size-8" />
          </span>
          <p className="text-sm font-semibold text-[#6b7280]">{t.dashboard.notificationsUnavailable}</p>
        </div>
      </section>
    </div>
  )
}

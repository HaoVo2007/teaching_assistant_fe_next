"use client"

import Image from "next/image"
import Link from "next/link"
import { Badge } from "@/components/ui/badge"
import { openRoom } from "@/lib/dashboard/mock"
import { useLanguage } from "@/lib/i18n/language"

export function RoomView({ code }: { code: string }) {
  const { t } = useLanguage()
  const copy = t.dashboard

  if (code !== openRoom.code) {
    return (
      <div className="flex flex-col gap-3">
        <p className="text-lg font-bold">{copy.roomMissing}</p>
        <Link href="/dashboard" className="font-bold text-info">{copy.backHome}</Link>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <Link href="/dashboard" className="text-sm font-bold text-info">{copy.backHome}</Link>
      <section className="max-w-2xl overflow-hidden rounded-2xl border bg-card shadow-sm">
        <div className="relative aspect-video bg-[#dceff5]">
          <Image src="/game-covers/cartoon/quiz-room.webp" alt="" fill loading="eager" sizes="(max-width: 768px) 100vw, 672px" className="object-cover"/>
        </div>
        <div className="p-6">
          <Badge variant="special">{copy.roomOpen}</Badge>
          <h1 className="mt-3 text-4xl font-extrabold tracking-wide">{openRoom.code}</h1>
          <p className="mt-2 text-lg font-bold">{copy.roomSet}: {openRoom.questionSet}</p>
          <p className="mt-2 max-w-md text-sm font-normal text-muted-foreground">{copy.roomHint}</p>
        </div>
      </section>
    </div>
  )
}

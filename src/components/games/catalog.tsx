"use client"

import { ArrowRight, Dices, GraduationCap } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { buttonVariants } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { openRoom } from "@/lib/dashboard/mock"
import { useLanguage } from "@/lib/i18n/language"
import { gamesCopy } from "./copy"
import { OceanScene } from "./lucky-fishing/ocean-scene"

import { PotatoPreview } from "./hot-potato/game"
import { DinoPreview } from "./dino/game"
import { UfoPreview } from "./ufo/game"
import { DuckPreview } from "./duck-race/board"
import { RacePreview } from "./marble-race/board"

export function GamesCatalog() {
  const { locale } = useLanguage()
  const copy = gamesCopy[locale]

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex items-center gap-4">
          <Image src="/games-owl.webp" alt="" width={128} height={128} className="size-24 object-contain" />
          <div>
            <h1 className="text-[32px] leading-none font-extrabold text-[#1c1c1c]">{copy.title}</h1>
            <p className="mt-2 text-sm font-medium text-[#8b938c]">{copy.lead}</p>
          </div>
        </div>
      </header>
      <Tabs defaultValue="random" className="gap-4">
        <TabsList aria-label={copy.title} className="h-auto max-w-full flex-wrap gap-1 bg-white">
          <TabsTrigger value="random" className="py-2"><Dices aria-hidden="true"/>{copy.random}</TabsTrigger>
          <TabsTrigger value="knowledge" className="py-2"><GraduationCap aria-hidden="true"/>{copy.knowledge}</TabsTrigger>
        </TabsList>
        <TabsContent value="random" className="grid gap-5 lg:grid-cols-2">
          <article className="group max-w-2xl overflow-hidden rounded-[28px] border border-[#c9ebed] bg-white shadow-sm">
            <div className="relative isolate h-44 overflow-hidden bg-[#26ade8] sm:h-64"><OceanScene preview/></div>
            <div className="flex flex-wrap items-center justify-between gap-4 p-5 sm:p-6">
              <div>
                <h2 className="text-xl font-extrabold text-foreground">{copy.fishing}</h2>
                <p className="mt-1 text-sm text-muted-foreground">{copy.fishingLead}</p>
              </div>
              <Link href="/dashboard/games/lucky-fishing" className={buttonVariants()}>{copy.openGame}<ArrowRight aria-hidden="true"/></Link>
            </div>
          </article>
          <article className="group max-w-2xl overflow-hidden rounded-[28px] border border-[#c9ebed] bg-white shadow-sm">
            <div className="relative isolate h-44 overflow-hidden bg-[#293071] sm:h-64"><RacePreview/></div>
            <div className="flex flex-wrap items-center justify-between gap-4 p-5 sm:p-6">
              <div>
                <h2 className="text-xl font-extrabold text-foreground">{copy.race}</h2>
                <p className="mt-1 text-sm text-muted-foreground">{copy.raceLead}</p>
              </div>
              <Link href="/dashboard/games/lucky-marble-race" className={buttonVariants()}>{copy.openGame}<ArrowRight aria-hidden="true"/></Link>
            </div>
          </article>
          <article className="group max-w-2xl overflow-hidden rounded-[28px] border border-[#c9ebed] bg-white shadow-sm">
            <div className="relative isolate h-44 overflow-hidden bg-[#7cdbda] sm:h-64"><DuckPreview/></div>
            <div className="flex flex-wrap items-center justify-between gap-4 p-5 sm:p-6">
              <div>
                <h2 className="text-xl font-extrabold text-foreground">{copy.duck}</h2>
                <p className="mt-1 text-sm text-muted-foreground">{copy.duckLead}</p>
              </div>
              <Link href="/dashboard/games/lucky-duck-race" className={buttonVariants()}>{copy.openGame}<ArrowRight aria-hidden="true"/></Link>
            </div>
          </article>
          <article className="group max-w-2xl overflow-hidden rounded-[28px] border border-[#c9ebed] bg-white shadow-sm">
            <div className="relative isolate h-44 overflow-hidden bg-[#7cdbda] sm:h-64"><UfoPreview/></div>
            <div className="flex flex-wrap items-center justify-between gap-4 p-5 sm:p-6">
              <div>
                <h2 className="text-xl font-extrabold text-foreground">{copy.ufo}</h2>
                <p className="mt-1 text-sm text-muted-foreground">{copy.ufoLead}</p>
              </div>
              <Link href="/dashboard/games/lucky-ufo" className={buttonVariants()}>{copy.openGame}<ArrowRight aria-hidden="true"/></Link>
            </div>
          </article>
          <article className="group max-w-2xl overflow-hidden rounded-[28px] border border-[#c9ebed] bg-white shadow-sm">
            <div className="relative isolate h-44 overflow-hidden bg-[#7cdbda] sm:h-64"><DinoPreview/></div>
            <div className="flex flex-wrap items-center justify-between gap-4 p-5 sm:p-6">
              <div>
                <h2 className="text-xl font-extrabold text-foreground">{copy.dino}</h2>
                <p className="mt-1 text-sm text-muted-foreground">{copy.dinoLead}</p>
              </div>
              <Link href="/dashboard/games/dino-chase" className={buttonVariants()}>{copy.openGame}<ArrowRight aria-hidden="true"/></Link>
            </div>
          </article>
          <article className="group max-w-2xl overflow-hidden rounded-[28px] border border-[#c9ebed] bg-white shadow-sm">
            <div className="relative isolate h-44 overflow-hidden bg-[#7cdbda] sm:h-64"><PotatoPreview/></div>
            <div className="flex flex-wrap items-center justify-between gap-4 p-5 sm:p-6">
              <div>
                <h2 className="text-xl font-extrabold text-foreground">{copy.potato}</h2>
                <p className="mt-1 text-sm text-muted-foreground">{copy.potatoLead}</p>
              </div>
              <Link href="/dashboard/games/hot-potato" className={buttonVariants()}>{copy.openGame}<ArrowRight aria-hidden="true"/></Link>
            </div>
          </article>
        </TabsContent>
        <TabsContent value="knowledge">
          <article className="flex max-w-2xl flex-wrap items-center gap-4 rounded-[28px] border bg-white p-5 shadow-sm sm:p-6">
            <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-[#e9e6ff] text-[#5345a9]"><GraduationCap aria-hidden="true"/></span>
            <div className="grow">
              <h2 className="text-xl font-extrabold text-foreground">{copy.quizRoom}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{copy.quizLead}</p>
            </div>
            <Link href={`/dashboard/rooms/${openRoom.code}`} className={buttonVariants({ variant: "outline" })}>{copy.openRoom}<ArrowRight aria-hidden="true"/></Link>
          </article>
        </TabsContent>
      </Tabs>
    </div>
  )
}

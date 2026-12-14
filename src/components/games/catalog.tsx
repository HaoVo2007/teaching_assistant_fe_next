"use client"

import { ArrowRight, Dices, GraduationCap } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { buttonVariants } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { openRoom } from "@/lib/dashboard/mock"
import { useLanguage } from "@/lib/i18n/language"
import { gamesCopy } from "./copy"

const randomGames = [
  { slug: "lucky-fishing", title: "fishing", description: "fishingLead" },
  { slug: "lucky-marble-race", title: "race", description: "raceLead" },
  { slug: "lucky-duck-race", title: "duck", description: "duckLead" },
  { slug: "lucky-ufo", title: "ufo", description: "ufoLead" },
  { slug: "dino-chase", title: "dino", description: "dinoLead" },
  { slug: "hot-potato", title: "potato", description: "potatoLead" },
  { slug: "crazy-claw", title: "claw", description: "clawLead" },
  { slug: "crazy-octopus", cover: "crazy-octopus-chase", title: "octopus", description: "octopusLead" },
  { slug: "cat-and-mouse", cover: "cat-and-mouse-cartoon", title: "catMouse", description: "catMouseLead" },
  { slug: "cowboy-lasso", cover: "cowboy-lasso-cartoon", title: "cowboy", description: "cowboyLead" },
] as const

type FeaturedGame = (typeof randomGames)[number]

type GameCardProps = {
  cover: FeaturedGame["slug"] | Extract<FeaturedGame, { cover: string }>["cover"] | "quiz-room"
  title: string
  description: string
  href: string
  action: string
  outline?: boolean
  eager?: boolean
}

function GameCard({ cover, title, description, href, action, outline, eager }: GameCardProps) {
  return (
    <article className="flex min-w-0 flex-col overflow-hidden rounded-[28px] border border-[#c9ebed] bg-white shadow-sm">
      <div className="relative aspect-video overflow-hidden bg-[#dceff5]">
        <Image
          src={`/game-covers/cartoon/${cover}.webp`}
          alt=""
          fill
          loading={eager ? "eager" : "lazy"}
          sizes="(min-width: 1680px) 672px, (min-width: 1024px) 45vw, 100vw"
          className="object-cover"
        />
      </div>
      <div className="grid flex-1 grid-cols-[minmax(0,1fr)_auto] items-center gap-3 p-4 sm:gap-4 sm:p-6">
        <div className="min-w-0">
          <h2 className="text-xl font-extrabold text-foreground">{title}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{description}</p>
        </div>
        <Link href={href} className={buttonVariants({ variant: outline ? "outline" : "default" })}>
          {action}<ArrowRight aria-hidden="true"/>
        </Link>
      </div>
    </article>
  )
}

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
        <TabsContent value="random" className="grid max-w-[85rem] gap-5 lg:grid-cols-2">
          {randomGames.map((game, index) => (
            <GameCard
              key={game.slug}
              cover={"cover" in game ? game.cover : game.slug}
              title={copy[game.title]}
              description={copy[game.description]}
              href={`/dashboard/games/${game.slug}`}
              action={copy.openGame}
              eager={index < 2}
            />
          ))}
        </TabsContent>
        <TabsContent value="knowledge" className="max-w-2xl">
          <GameCard
            cover="quiz-room"
            title={copy.quizRoom}
            description={copy.quizLead}
            href={`/dashboard/rooms/${openRoom.code}`}
            action={copy.openRoom}
            outline
            eager
          />
        </TabsContent>
      </Tabs>
    </div>
  )
}

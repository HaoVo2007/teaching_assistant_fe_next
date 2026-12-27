import { creatureForm, type Creature, type World, type Portrait } from "./data"

export function creatureArtwork(creature: Creature, stage: number) {
  return creatureForm(creature, stage).portrait
}

export function bossArtwork(world: World) {
  return world.boss.portrait
}

export function miniArtwork(world: World) {
  return world.mini.portrait
}

type ImageEntry = {
  status: "loading" | "ready" | "error"
  image?: HTMLImageElement
  ready: Promise<boolean>
}

function imageAttempt(source: string) {
  return new Promise<HTMLImageElement | undefined>(resolve => {
    const url = new URL(source, window.location.href)
    const image = new Image()
    const timeout = window.setTimeout(() => finish(), 4000)
    function finish(result?: HTMLImageElement) {
      window.clearTimeout(timeout)
      image.onload = image.onerror = null
      if (!result) image.removeAttribute("src")
      resolve(result)
    }
    if ((url.protocol === "https:" || url.protocol === "http:") && url.origin !== window.location.origin) {
      image.crossOrigin = "anonymous"
    }
    image.onload = () => finish(image.naturalWidth ? image : undefined)
    image.onerror = () => finish()
    image.src = source
  })
}

export const imageAssets = new class {
  private entries = new Map<string, ImageEntry>()

  private load(source: string, retry: boolean) {
    const cached = this.entries.get(source)
    if (cached && !(retry && cached.status === "error")) return cached.ready
    const entry: ImageEntry = { status: "loading", ready: Promise.resolve(false) }
    this.entries.set(source, entry)
    entry.ready = imageAttempt(source).catch(() => undefined).then(image => {
      entry.image = image
      entry.status = image ? "ready" : "error"
      return entry.status === "ready"
    })
    return entry.ready
  }

  async preload(portraits: readonly Portrait[], retry = false) {
    const sources = new Set(portraits.map(portrait => portrait.src))
    const results = await Promise.all(Array.from(sources, source => this.load(source, retry)))
    return results.filter(loaded => !loaded).length
  }

  get(portrait: Portrait) {
    return this.entries.get(portrait.src)?.image
  }
}

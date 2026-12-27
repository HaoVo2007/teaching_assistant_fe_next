import { difficultyCodes, type DifficultyCode } from "@/lib/api/question"
import { seeded, shuffle } from "../tug-of-war/balance"

export const values = { grass: 1, forest: 1, farm: 2, gold: 3, diamond: 5, castle: 5, mountain: 0, water: 0, wild: 0, base: 0 } as const
export const landDifficulty = {
  grass: "easy", forest: "easy", farm: "easy", gold: "medium", diamond: "hard", castle: "hard",
  mountain: null, water: null, wild: null, base: null,
} satisfies Record<keyof typeof values, DifficultyCode | null>

export const difficultyColors = { easy: "#207649", medium: "#976000", hard: "#983264" } as const

const easyLand = ["grass", "forest", "farm"] as const
export type QuestionSupply = Record<DifficultyCode, number>
export type Land = keyof typeof values
const sizes = [5, 6, 7, 8, 9, 10] as const
export type Size = (typeof sizes)[number]
const minimumObstacles = 2

export function sizeForQuestions(questions: number, teams: number): Size {
  return sizes.find(size => size * size >= questions + teams + minimumObstacles) ?? 10
}
export type Tile = { id: number; row: number; col: number; land: Land; owner: number | null; defense: number; shield: boolean; bridge: boolean }
export type Board = { size: Size; tiles: Tile[]; neighbors: number[][]; bases: number[] }

export function makeBoard(size: Size, teams: number, obstacles: number, seed: number, supply: QuestionSupply) {
  const random = seeded(seed)
  const last = size - 1
  const corners = [0, size * size - 1, last, last * size]
  const bases = corners.slice(0, teams)
  const neighbors = Array.from({ length: size * size }, (_, id) => {
    const r = Math.floor(id / size), c = id % size
    const shift = r % 2 ? 1 : -1
    return [[r,c-1],[r,c+1],[r-1,c],[r+1,c],[r-1,c+shift],[r+1,c+shift]]
      .filter(([y,x]) => y >= 0 && y < size && x >= 0 && x < size)
      .map(([y,x]) => y * size + x)
  })
  const randomNeighbors = neighbors.map(ids => shuffle(ids, random))
  // The outer circuit gives every corner two routes to each other base.
  const edge = Array.from({ length: last }, (_, i) => i)
  const perimeter = [
    ...edge,
    ...edge.map(row => row * size + last),
    ...edge.map(col => last * size + last - col),
    ...edge.map(row => (last - row) * size),
  ]
  const route = new Set(perimeter)
  const totalQuestions = difficultyCodes.reduce((total, level) => total + supply[level], 0)
  const spare = size * size - bases.length - totalQuestions
  const preferred = Math.max(minimumObstacles, Math.round(size * size * obstacles))
  const obstacleCount = Math.min(preferred, Math.max(minimumObstacles, spare))

  const obstaclesById = new Map<number, "water" | "mountain">()
  // Try interior obstacles in random order without cutting off any land.
  const candidates = shuffle(neighbors.flatMap((_, id) => route.has(id) ? [] : [id]), random)
  for (const blocked of candidates) {
    if (obstaclesById.size >= obstacleCount) break
    const reachable = new Set([bases[0]])
    const open = [bases[0]]
    for (const id of open) {
      for (const next of neighbors[id]) {
        if (next !== blocked && !obstaclesById.has(next) && !reachable.has(next)) {
          reachable.add(next)
          open.push(next)
        }
      }
    }
    if (open.length !== size * size - obstaclesById.size - 1) continue
    const obstacle = obstaclesById.size === 0 ? "water"
      : obstaclesById.size === 1 ? "mountain"
      : random() < .58 ? "water" : "mountain"
    obstaclesById.set(blocked, obstacle)
  }

  const maxLand = Math.min(totalQuestions, size * size - bases.length - obstaclesById.size)
  // Grow only from connected land. Unused positions stay as scenery.
  const field = new Set(route.size <= maxLand + bases.length ? route : bases)
  const frontier = () => [...new Set([...field].flatMap(id => randomNeighbors[id]))]
    .filter(id => !field.has(id) && !obstaclesById.has(id))
  while (field.size < maxLand + bases.length) {
    const next = frontier()
    if (!next.length) break
    field.add(next[Math.floor(random() * next.length)])
  }

  const plots = [...field].filter(id => !bases.includes(id))
  // Place one distinct question's worth of land per budget slot. When the
  // board is smaller than the set, distribute slots in proportion to supply.
  const tileBudget: QuestionSupply = { easy: 0, medium: 0, hard: 0 }
  for (const level of difficultyCodes) {
    if (supply[level] > 0 && plots.length >= difficultyCodes.length) tileBudget[level]++
  }
  const reserved = difficultyCodes.reduce((sum, level) => sum + tileBudget[level], 0)
  for (let budgeted = reserved; budgeted < plots.length && budgeted < totalQuestions; budgeted++) {
    const [level] = difficultyCodes.filter(level => tileBudget[level] < supply[level])
      .sort((a, b) => (supply[b] - supply[a]) * plots.length / totalQuestions + tileBudget[a] - tileBudget[b])
    tileBudget[level]++
  }
  const land = new Map<number, Land>(obstaclesById)
  const free = new Set(plots)
  const take = (id: number, terrain: Land) => {
    land.set(id, terrain)
    free.delete(id)
  }
  const placeEasy = (id: number) => {
    take(id, easyLand[Math.floor(random() * easyLand.length)])
    tileBudget.easy--
  }

  // Follow the circuit in the same direction from each base, so the
  // protected easy openings remain distinct even on the smallest board.
  const turnOrder = shuffle(bases.map((_, index) => index), random)
  const direction = random() < .5 ? -1 : 1
  const openingLength = Math.min(2, Math.floor(tileBudget.easy / teams))
  const easyExits = new Map<number, number>()
  for (const base of bases) {
    const start = perimeter.indexOf(base)
    for (let step = 1; step <= openingLength; step++) {
      const id = perimeter[(start + step * direction + perimeter.length) % perimeter.length]
      if (free.has(id)) {
        if (step === 1) easyExits.set(base, id)
        placeEasy(id)
      }
    }
  }

  // Use walking distances around obstacles; another team's base is off limits.
  const walkingDistances = (base: number, alternate = false) => {
    const steps = new Map([[base, 0]])
    const queue = [base]
    for (const id of queue) {
      for (const next of neighbors[id]) {
        if (alternate && id === base && next === easyExits.get(base)) continue
        if (field.has(next) && !bases.includes(next) && !steps.has(next)) {
          steps.set(next, steps.get(id)! + 1)
          queue.push(next)
        }
      }
    }
    return steps
  }
  const distances = bases.map(base => walkingDistances(base))
  const alternateRoutes = bases.map(base => walkingDistances(base, true))
  const positions = new Map(plots.map(id => {
    const steps = distances.map(distance => distance.get(id) ?? size * size)
    const alternate = alternateRoutes.map(distance => distance.get(id) ?? size * size)
    return [id, { steps, alternate, nearest: Math.min(...steps), farthest: Math.max(...steps), jitter: random() }]
  }))

  // Allocate equal full batches to teams, and put leftover prizes on contested ground.
  const diamonds = Math.min(tileBudget.hard, Math.max(teams, Math.ceil(tileBudget.hard * .66)))
  const resources = [
    { terrain: "diamond", count: diamonds },
    { terrain: "gold", count: tileBudget.medium },
    { terrain: "castle", count: tileBudget.hard - diamonds },
  ] as const
  const shared = new Set<number>()
  for (const { terrain, count } of resources) {
    for (let i = 0; i < count % teams; i++) {
      const [id] = [...free].sort((a, b) => {
        const left = positions.get(a)!, right = positions.get(b)!
        return (left.farthest - left.nearest) - (right.farthest - right.nearest)
          || left.farthest - right.farthest || left.jitter - right.jitter
      })
      take(id, terrain)
      shared.add(id)
    }
  }
  const targetDistance = Math.max(2, Math.floor(size / 2))
  const batches = Math.max(...resources.map(({ count }) => Math.floor(count / teams)))
  for (let batch = 0; batch < batches; batch++) {
    for (const { terrain, count } of resources) {
      if (batch >= Math.floor(count / teams)) continue
      for (const team of shuffle(turnOrder, random)) {
        const cost = (id: number) => {
          const { steps, alternate, nearest, jitter } = positions.get(id)!
          const walk = steps[team]
          return 9 * (walk - nearest) + 2 * Math.abs(walk - targetDistance) + Math.min(3, alternate[team] - walk) * .8 + jitter
        }
        const [id] = [...free].sort((a, b) => cost(a) - cost(b))
        take(id, terrain)
      }
    }
  }
  // Compare the actual access each team has after the draft, then swap plots
  // when that improves travel fairness without moving the contested prizes.
  const resourcePlots = new Map<Land, number[]>(
    resources.map(({ terrain }) => [terrain, plots.filter(id => land.get(id) === terrain)])
  )
  const score = (ids: readonly number[]) => {
    if (!ids.length) return 0
    const first = bases.map(() => size * size)
    const local = bases.map(() => 0)
    const alternateFirst = [...first]
    let openingPenalty = 0
    for (const id of ids) {
      const { steps, alternate, nearest } = positions.get(id)!
      const share = 1 / steps.filter(distance => distance === nearest).length
      for (const [team, walk] of steps.entries()) {
        first[team] = Math.min(first[team], walk)
        alternateFirst[team] = Math.min(alternateFirst[team], alternate[team])
        if (walk === nearest) local[team] += share
      }
      openingPenalty += Math.max(0, 2 - nearest) * 4
    }
    const distanceGap = Math.max(...first) - Math.min(...first)
    const shareGap = Math.max(...local) - Math.min(...local)
    const detours = alternateFirst.reduce((sum, distance, team) => sum + Math.min(4, distance - first[team]), 0)
    return 10 * distanceGap ** 2 + 5 * shareGap ** 2 + Math.max(...first) * 3 + openingPenalty + detours * .65
  }

  for (let pass = 0; pass < 4; pass++) {
    let improved = false
    for (const [terrain, ids] of resourcePlots) {
      if (ids.length < teams) continue
      const oldScore = score(ids)
      let best = oldScore
      let exchange: { index: number; next: number; other?: number[]; otherIndex: number } | undefined
      for (const [index, id] of ids.entries()) {
        if (shared.has(id)) continue
        for (const next of plots) {
          const nextTerrain = land.get(next)
          if (nextTerrain === terrain || nextTerrain && (landDifficulty[nextTerrain] === "easy" || shared.has(next))) continue
          const other = nextTerrain ? resourcePlots.get(nextTerrain) : undefined
          const otherIndex = other?.indexOf(next) ?? -1
          const otherScore = other ? score(other) : 0
          ids[index] = next
          if (other) other[otherIndex] = id
          const delta = score(ids) + (other ? score(other) : 0) - otherScore
          ids[index] = id
          if (other) other[otherIndex] = next
          if (delta < best - .001) {
            best = delta
            exchange = { index, next, other, otherIndex }
          }
        }
      }
      if (!exchange) continue
      const { index, next, other, otherIndex } = exchange
      const previous = ids[index]
      if (other) {
        land.set(previous, land.get(next)!)
        other[otherIndex] = previous
      } else {
        land.delete(previous)
        free.add(previous)
      }
      take(next, terrain)
      ids[index] = next
      improved = true
    }
    if (!improved) break
  }
  for (const id of free) placeEasy(id)

  const tiles = neighbors.map((_, id): Tile => {
    const owner = bases.indexOf(id)
    return {
      id, row: Math.floor(id / size), col: id % size,
      land: owner >= 0 ? "base" : land.get(id) ?? "wild",
      owner: owner < 0 ? null : owner, defense: 1, shield: false, bridge: false,
    }
  })
  return { size, tiles, neighbors, bases }
}

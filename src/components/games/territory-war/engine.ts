import { difficultyCodes, type DifficultyCode, type Question } from "@/lib/api/question"
import { grade, playable, type Draft } from "../knowledge-journey/engine"
import { seeded } from "../tug-of-war/balance"
import { landDifficulty, makeBoard, sizeForQuestions, values, type Board, type Tile, type QuestionSupply } from "./board"

export const skills = ["rush", "power", "shield", "bridge", "fort", "scout"] as const
export type Skill = typeof skills[number]
export type Move = "claim" | "attack" | "build" | Skill
const isSkill = (move: Move): move is Skill => skills.some(skill => skill === move)
export type Rules = { turns: number; seconds: number; attack: boolean; build: boolean; skills: boolean; obstacles: number }
export function skillEnabled(rules: Rules, skill: Skill) {
  return rules.skills
    && (rules.attack || skill !== "power" && skill !== "shield")
    && (rules.build || skill !== "fort")
}
export type Config = { rules: Rules; names: string[]; questions: Question[]; title: string }
export const colors = ["#2977d5", "#df5362", "#dd9a1c", "#8853ce"]
export const lightColors = ["#c8eaff", "#ffd4d0", "#fff0ba", "#ebd7ff"]

type Team = { name: string; right: number; wrong: number; streak: number; best: number; taken: number; skills: Skill[] }
type Answer = { team: number; question: Question; correct: boolean; timeout: boolean; skill?: Skill }
type Effect = { move: Move; from: number; to: number; changed: boolean; previous: Tile; blocked: boolean; bridge?: number }
export type Match = {
  phase: "intro" | "question" | "answer" | "action" | "animation" | "result"
  config: Config; board: Board; turn: number; teams: Team[]; answers: Answer[]
  selected?: Move; extraFrom?: number; challenge?: { target: Target; question: Question }; effect?: Effect; paused: boolean; seed: number
}
type Event =
  | { type: "advance"; turn: number; phase: Match["phase"] }
  | { type: "answer"; turn: number; draft?: Draft }
  | { type: "select"; move: Move }
  | { type: "target"; id: number; turn: number }
  | { type: "pause" }
  | { type: "skip" }

export const eligibleQuestions = (questions: readonly Question[]) =>
  [...new Map(questions.filter(q => difficultyCodes.includes(q.difficulty) && playable(q)).map(q => [q.id, q])).values()]

export function questionSupply(questions: readonly Question[]): QuestionSupply {
  const supply: QuestionSupply = { easy: 0, medium: 0, hard: 0 }
  for (const question of questions) supply[question.difficulty]++
  return supply
}

export function startMatch(config: Config, seed: number): Match {
  return {
    phase: "intro", config, board: makeBoard(sizeForQuestions(config.questions.length, config.names.length), config.names.length, config.rules.obstacles, seed, questionSupply(config.questions)),
    turn: 0, teams: config.names.map(name => ({ name, right: 0, wrong: 0, streak: 0, best: 0, taken: 0, skills: [] })),
    answers: [], paused: false, seed,
  }
}

export const activeTeam = (s: Match) => s.turn % s.teams.length
export const roundIndex = (s: Match) => Math.floor(s.turn / s.teams.length)
export const activeQuestion = (s: Match) => s.challenge?.question

function unusedQuestions(s: Match) {
  const used = new Set(s.answers.map(answer => answer.question.id))
  return s.config.questions.filter(question => !used.has(question.id))
}

export function remainingSupply(s: Match) {
  return questionSupply(unusedQuestions(s))
}

function drawQuestion(s: Match, difficulty: DifficultyCode) {
  const candidates = unusedQuestions(s).filter(question => question.difficulty === difficulty)
  const random = seeded(s.seed ^ Math.imul(s.turn + 1, 915488749))
  return candidates[Math.floor(random() * candidates.length)]
}

type Target = { id: number; from: number; bridge?: number }

export function targets(s: Match, move: Move): Target[] {
  const team = activeTeam(s)
  const { tiles, neighbors } = s.board
  const mine = (tile: Tile) => tile.owner === team
  const neutral = (tile: Tile) => tile.owner === null && values[tile.land] > 0
  const bordering = (ids: number[]) => ids.find(id => mine(tiles[id]))
  const owned = tiles.filter(tile => mine(tile) && values[tile.land] > 0)
  const canFollow = (first: Tile, next: Tile) => neutral(next) && values[next.land] <= maxRushPoints(first)
  if (s.extraFrom !== undefined) return move === "rush" ? neighbors[s.extraFrom].filter(id => canFollow(tiles[s.extraFrom!], tiles[id])).map(id => ({ id, from: s.extraFrom! })) : []
  const supply = remainingSupply(s)
  const hasQuestion = (tile: Tile) => {
    const level = landDifficulty[tile.land]
    return level !== null && supply[level] > 0
  }
  if (move === "build" || move === "fort" || move === "shield") {
    return owned.filter(tile => hasQuestion(tile) && (move === "shield" ? !tile.shield : tile.defense < 3)).map(tile => ({ id: tile.id, from: tile.id }))
  }
  return tiles.flatMap(tile => {
    if (!hasQuestion(tile)) return []
    const adjacent = neighbors[tile.id]
    const from = bordering(adjacent)
    if (move === "attack" || move === "power") {
      return from !== undefined && values[tile.land] > 0 && tile.owner !== null && !mine(tile) ? [{ id: tile.id, from }] : []
    }
    if (!neutral(tile)) return []
    if (move === "claim" || move === "rush") {
      if (from === undefined || (move === "rush" && !adjacent.some(id => canFollow(tile, tiles[id])))) return []
      return [{ id: tile.id, from }]
    }
    if (move === "scout" && from !== undefined) return [{ id: tile.id, from }]
    for (const between of adjacent) {
      const via = tiles[between]
      if (move === "bridge" ? via.land !== "water" : !neutral(via)) continue
      const source = bordering(neighbors[between])
      if (source !== undefined) return [{ id: tile.id, from: source, bridge: move === "bridge" ? between : undefined }]
    }
    return []
  })
}

function maxRushPoints(tile: Tile) {
  return landDifficulty[tile.land] === "easy" ? values.farm : values[tile.land]
}

export function availableMoves(s: Match): Move[] {
  if (s.extraFrom !== undefined) return ["rush"]
  const { rules } = s.config
  return ["claim", ...(rules.attack ? ["attack" as const] : []), ...(rules.build ? ["build" as const] : []), ...new Set(s.teams[activeTeam(s)].skills)]
}

export function ranking(s: Match) {
  return s.teams.map((team, id) => {
    const land = s.board.tiles.filter(tile => tile.owner === id && values[tile.land] > 0)
    return { ...team, id, count: land.length, points: land.reduce((sum, tile) => sum + values[tile.land], 0), resources: land.filter(tile => values[tile.land] >= 3).length }
  }).sort((a,b) => compareRank(a,b))
}

export function compareRank(a: { points: number; right: number; count: number }, b: typeof a) {
  return b.points - a.points || b.right - a.right || b.count - a.count
}

function nextTurn(s: Match): Match {
  const turn = s.turn + 1
  if (turn >= s.config.rules.turns * s.teams.length) {
    return { ...s, phase: "result", challenge: undefined, teams: s.teams.map(team => ({ ...team, skills: [] })), selected: undefined, effect: undefined }
  }
  return { ...s, phase: "action", turn, challenge: undefined, selected: "claim", extraFrom: undefined, effect: undefined }
}

export function reducer(s: Match, event: Event): Match {
  if (event.type === "pause") return s.phase === "result" ? s : { ...s, paused: !s.paused }
  if (s.paused || ("turn" in event && event.turn !== s.turn)) return s
  switch (event.type) {
    case "advance":
      if (event.phase !== s.phase) return s
      if (s.phase === "intro") return { ...s, phase: "action", selected: "claim" }
      if (s.phase === "answer") {
        return s.answers.at(-1)?.correct && s.selected && s.challenge
          ? applyMove(s, s.selected, s.challenge.target) : nextTurn(s)
      }
      if (s.phase === "animation") {
        return s.extraFrom !== undefined ? { ...s, phase: "action", challenge: undefined, effect: undefined } : nextTurn(s)
      }
      return s
    case "answer": {
      const question = activeQuestion(s)
      if (s.phase !== "question" || !question) return s
      const correct = event.draft ? grade(question, event.draft) : false
      if (correct === undefined) return s
      const id = activeTeam(s)
      const team = s.teams[id]
      const streak = correct ? team.streak + 1 : 0
      const rules = s.config.rules
      const pool = skills.filter(skill => skillEnabled(rules, skill))
      const skill = pool.length > 0 && streak > 0 && streak % 3 === 0 && team.skills.length < 2
        ? pool[Math.floor(seeded((s.seed ^ Math.imul(s.turn + 1, 1103515245)) >>> 0)() * pool.length)] : undefined
      const update = { ...team, streak, best: Math.max(team.best, streak), right: team.right + Number(correct), wrong: team.wrong + Number(!correct), skills: skill ? [...team.skills, skill] : team.skills }
      return { ...s, phase: "answer", answers: [...s.answers, { team: id, question, correct, timeout: !event.draft, skill }], teams: s.teams.map((t,i) => i === id ? update : t) }
    }
    case "select":
      return s.phase === "action" && availableMoves(s).includes(event.move) && targets(s,event.move).length
        ? { ...s, selected: event.move } : s
    case "skip":
      return s.phase === "action" && !availableMoves(s).some(move => targets(s,move).length) ? nextTurn(s) : s
    case "target": {
      const move = s.selected
      if (s.phase !== "action" || !move) return s
      const target = targets(s,move).find(tile => tile.id === event.id)
      if (!target) return s
      if (s.extraFrom !== undefined) return applyMove(s, move, target)
      const difficulty = landDifficulty[s.board.tiles[target.id].land]
      const question = difficulty && drawQuestion(s, difficulty)
      return question ? { ...s, phase: "question", challenge: { question, target } } : s
    }
  }
}

function applyMove(s: Match, move: Move, target: Target): Match {
  const team = activeTeam(s)
  const old = s.board.tiles[target.id]
  const attack = move === "attack" || move === "power"
  const blocked = attack && old.shield
  const defense = attack ? old.defense - (move === "power" ? 2 : 1) : old.defense
  const changed = attack ? !blocked && defense <= 0 : old.owner !== team
  const tile: Tile = changed ? { ...old, owner: team, defense: 1, shield: false }
    : move === "build" || move === "fort" ? { ...old, defense: move === "fort" ? 3 : old.defense + 1 }
    : blocked ? { ...old, shield: false }
    : attack ? { ...old, defense }
    : { ...old, shield: true }
  const tiles = [...s.board.tiles]
  tiles[target.id] = tile
  if (target.bridge !== undefined) tiles[target.bridge] = { ...tiles[target.bridge], bridge: true }
  const current = s.teams[team]
  const index = isSkill(move) && s.extraFrom === undefined ? current.skills.indexOf(move) : -1
  const update = { ...current, taken: current.taken + Number(attack && changed), skills: current.skills.filter((_,i) => i !== index) }
  const extraFrom = move === "rush" && s.extraFrom === undefined ? target.id : undefined
  return {
    ...s, phase: "animation", board: { ...s.board, tiles }, extraFrom, selected: extraFrom !== undefined ? "rush" : undefined,
    effect: { move, from: target.from, to: target.id, changed, previous: old, blocked, bridge: target.bridge },
    teams: s.teams.map((t,i) => i === team ? update : t),
  }
}

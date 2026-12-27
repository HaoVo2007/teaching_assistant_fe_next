export type Names = readonly [vi: string, en: string]
export type Element = "leaf" | "water" | "fire" | "storm" | "ice" | "shade" | "wind" | "stone"
export type Style = "strike" | "guard" | "heal" | "swift" | "combo" | "charge" | "pierce"

export const elements: Record<Element, { name: Names; color: string; light: string; dark: string; skill: Names }> = {
  leaf: { name: ["Lá", "Leaf"], color: "#62c957", light: "#ddf988", dark: "#236256", skill: ["Vũ điệu lá", "Leaf Dance"] },
  water: { name: ["Nước", "Water"], color: "#3daef3", light: "#b3fff2", dark: "#244782", skill: ["Sóng ngọc", "Jade Wave"] },
  fire: { name: ["Lửa", "Fire"], color: "#fa7849", light: "#fff29c", dark: "#932f54", skill: ["Đuốc sao", "Star Torch"] },
  storm: { name: ["Sét", "Storm"], color: "#eeac27", light: "#fff8a5", dark: "#8a4853", skill: ["Sấm mai", "Dawn Thunder"] },
  ice: { name: ["Băng", "Ice"], color: "#6fbafb", light: "#e8ffff", dark: "#47498f", skill: ["Hoa băng", "Frost Bloom"] },
  shade: { name: ["Bóng", "Shadow"], color: "#ac79ee", light: "#ffd3ff", dark: "#412870", skill: ["Trăng tím", "Violet Moon"] },
  wind: { name: ["Gió", "Wind"], color: "#41cbbc", light: "#efffac", dark: "#23638c", skill: ["Lốc cánh", "Wing Gust"] },
  stone: { name: ["Đá", "Stone"], color: "#e49757", light: "#ffe5ac", dark: "#744552", skill: ["Nhịp địa tầng", "Stone Pulse"] },
}

export const styles: Record<Style, Names> = {
  strike: ["Đòn mạnh", "Power strike"], guard: ["Tạo khiên", "Shield"], heal: ["Hồi phục HP", "Healing"],
  swift: ["Đòn kép", "Double strike"], combo: ["Tăng sức mạnh theo chuỗi", "Combo boost"],
  charge: ["Tích tuyệt chiêu nhanh", "Quick charge"], pierce: ["Xuyên giáp", "Armor pierce"],
}

export type Portrait = {
  src: string
  scale?: number
  /** Offsets in logical Canvas units from the bottom-center anchor. */
  offsetX?: number
  offsetY?: number
  facing?: "left" | "right"
}

type Pokemon = { name: string; portrait: Portrait }
export type Creature = {
  id: string; element: Element; style: Style; forms: readonly [Pokemon, Pokemon, ...Pokemon[]]
}

function pokemon(name: string, file: string, portrait: Omit<Portrait, "src"> = {}): Pokemon {
  return { name, portrait: { src: `/pokemon/${file}.gif`, facing: "left", ...portrait } }
}

type FormEntry = readonly [name: string, imageId: number]

function line(id: string, element: Element, style: Style, folder: number, entries: readonly [FormEntry, FormEntry, ...FormEntry[]]): Creature {
  const [base, evolved, ...rest] = entries
  const renderForm = ([name, imageId]: FormEntry) => pokemon(name, `${folder}/${imageId}`)
  return { id, element, style, forms: [renderForm(base), renderForm(evolved), ...rest.map(renderForm)] }
}

export const creatures: Creature[] = [
  line("bulbasaur", "leaf", "heal", 1, [["Bulbasaur", 1], ["Ivysaur", 2], ["Venusaur", 3], ["Mega Venusaur", 10033]]),
  line("charmander", "fire", "strike", 2, [["Charmander", 4], ["Charmeleon", 5], ["Charizard", 6], ["Mega Charizard X", 10034]]),
  line("squirtle", "water", "guard", 3, [["Squirtle", 7], ["Wartortle", 8], ["Blastoise", 9], ["Mega Blastoise", 10036]]),
  line("caterpie", "leaf", "swift", 4, [["Caterpie", 10], ["Metapod", 11], ["Butterfree", 12]]),
  line("pidgey", "wind", "swift", 5, [["Pidgey", 16], ["Pidgeotto", 17], ["Pidgeot", 18]]),
  line("rattata", "stone", "swift", 6, [["Rattata", 19], ["Raticate", 20]]),
  line("spearow", "wind", "pierce", 7, [["Spearow", 21], ["Fearow", 22]]),
  line("ekans", "shade", "pierce", 8, [["Ekans", 23], ["Arbok", 24]]),
  line("pikachu", "storm", "combo", 9, [["Pikachu", 25], ["Raichu", 26]]),
  line("voltorb", "storm", "charge", 10, [["Voltorb", 100], ["Electrode", 101]]),
  line("exeggcute", "leaf", "heal", 11, [["Exeggcute", 102], ["Exeggutor", 103]]),
  line("cubone", "stone", "guard", 12, [["Cubone", 104], ["Marowak", 105]]),
  line("larvitar", "stone", "strike", 13, [["Larvitar", 246], ["Pupitar", 247], ["Tyranitar", 248]]),
  line("gible", "stone", "pierce", 14, [["Gible", 443], ["Gabite", 444], ["Garchomp", 445]]),
  line("beldum", "stone", "guard", 15, [["Beldum", 374], ["Metang", 375], ["Metagross", 376]]),
  line("bagon", "wind", "strike", 16, [["Bagon", 371], ["Shelgon", 372], ["Salamence", 373]]),
  line("aron", "stone", "guard", 17, [["Aron", 304], ["Lairon", 305], ["Aggron", 306]]),
  line("abra", "shade", "charge", 18, [["Abra", 63], ["Kadabra", 64], ["Alakazam", 65]]),
  line("gastly", "shade", "swift", 19, [["Gastly", 92], ["Haunter", 93], ["Gengar", 94], ["Mega Gengar", 10038]]),
  line("ralts", "shade", "guard", 20, [["Ralts", 280], ["Kirlia", 281], ["Gardevoir", 282], ["Mega Gardevoir", 10051]]),
  line("mareep", "storm", "charge", 21, [["Mareep", 179], ["Flaaffy", 180], ["Ampharos", 181], ["Mega Ampharos", 10045]]),
  line("mudkip", "water", "guard", 22, [["Mudkip", 258], ["Marshtomp", 259], ["Swampert", 260], ["Mega Swampert", 10064]]),
  line("torchic", "fire", "combo", 23, [["Torchic", 255], ["Combusken", 256], ["Blaziken", 257], ["Mega Blaziken", 10050]]),
  line("treecko", "leaf", "swift", 24, [["Treecko", 252], ["Grovyle", 253], ["Sceptile", 254], ["Mega Sceptile", 10065]]),
  line("dratini", "wind", "pierce", 25, [["Dratini", 147], ["Dragonair", 148], ["Dragonite", 149], ["Mega Dragonite", 10281]]),
]

export function creatureForm(creature: Creature, stage: number) {
  return creature.forms[Math.min(creature.forms.length - 1, Math.max(0, stage))]
}

const stages: Names[] = [["Cơ bản", "Basic"], ["Tiến hóa lần 1", "First evolution"], ["Tiến hóa lần 2", "Final evolution"], ["Cường hóa", "Powered up"]]

export function creatureStageLabel(creature: Creature, stage: number): Names {
  if (stage === 3 && creature.forms[3]) return ["Tiến hóa Mega", "Mega Evolution"]
  if (stage === 2 && !creature.forms[2]) return ["Tăng sức mạnh", "Strengthened"]
  return stages[stage]
}

type DifficultySettings = { name: Names; hint: Names; bossHealth: number; counterDamage: number }
export const journeyDifficulties = {
  easy: {
    name: ["Dễ", "Easy"], hint: ["Ít máu, phản công nhẹ", "Lower health and lighter counters"],
    bossHealth: .75, counterDamage: .7,
  },
  medium: {
    name: ["Vừa", "Medium"], hint: ["Máu và phản công cân bằng", "Balanced health and counters"],
    bossHealth: 1, counterDamage: 1,
  },
  hard: {
    name: ["Khó", "Hard"], hint: ["Nhiều máu, phản công mạnh", "Higher health and stronger counters"],
    bossHealth: 1.18, counterDamage: 1.35,
  },
} as const satisfies Record<string, DifficultySettings>
export type JourneyDifficulty = keyof typeof journeyDifficulties

export const stats = [
  { hp: 100, attack: 20, defense: 10 },
  { hp: 160, attack: 31, defense: 20 },
  { hp: 240, attack: 42, defense: 35 },
  { hp: 350, attack: 54, defense: 55 },
] as const

const bosses = {
  kyogre: pokemon("Kyogre", "boss/382", { scale: 1.12, offsetY: -25 }),
  groudon: pokemon("Groudon", "boss/383"),
  rayquaza: pokemon("Rayquaza", "boss/384", { offsetY: -8 }),
  dialga: pokemon("Dialga", "boss/483"),
  palkia: pokemon("Palkia", "boss/484"),
  giratina: pokemon("Giratina", "boss/487", { offsetY: -8 }),
  arceus: pokemon("Arceus", "boss/493"),
  xerneas: pokemon("Xerneas", "boss/716"),
  yveltal: pokemon("Yveltal", "boss/717", { offsetY: -8 }),
  zygarde: pokemon("Zygarde", "boss/718"),
}

export type World = { id: Element; name: Names; boss: Pokemon; mini: Pokemon; sky: string; horizon: string; ground: string; road: string; badge: string; }
export const worlds: World[] = [
  { id: "leaf", name: ["Rừng khởi nguyên", "Firstwood"], boss: bosses.xerneas, mini: bosses.zygarde, sky: "#438fcd", horizon: "#d0f9ba", ground: "#318669", road: "#ffc684", badge: "❋" },
  { id: "water", name: ["Đại dương bí ẩn", "Opal Coast"], boss: bosses.kyogre, mini: bosses.zygarde, sky: "#298ac9", horizon: "#befcec", ground: "#058c9f", road: "#ffdb91", badge: "≈" },
  { id: "fire", name: ["Núi lửa rực cháy", "Ember Summit"], boss: bosses.groudon, mini: bosses.zygarde, sky: "#982e63", horizon: "#ffb168", ground: "#482552", road: "#c37c77", badge: "▲" },
  { id: "storm", name: ["Thung lũng sấm sét", "Storm Vale"], boss: bosses.dialga, mini: bosses.zygarde, sky: "#30265e", horizon: "#9b95e5", ground: "#324574", road: "#9a83a6", badge: "ϟ" },
  { id: "ice", name: ["Vương quốc băng giá", "Frost Kingdom"], boss: bosses.palkia, mini: bosses.yveltal, sky: "#477ac5", horizon: "#dcf6ff", ground: "#6cb0db", road: "#e8faff", badge: "✦" },
  { id: "shade", name: ["Thành phố bóng tối", "Moonlit City"], boss: bosses.giratina, mini: bosses.yveltal, sky: "#171d4c", horizon: "#7756ac", ground: "#282647", road: "#7770a2", badge: "☾" },
  { id: "wind", name: ["Vương quốc trên mây", "Cloud Kingdom"], boss: bosses.rayquaza, mini: bosses.yveltal, sky: "#5984d4", horizon: "#fff0b8", ground: "#747ac2", road: "#dec7af", badge: "❊" },
  { id: "stone", name: ["Đền thờ huyền thoại", "Starlight Temple"], boss: bosses.arceus, mini: bosses.yveltal, sky: "#251748", horizon: "#a975b9", ground: "#34284e", road: "#b19ac3", badge: "◆" },
]

export const encounters = ["crystal", "chest", "block", "heal", "gate", "mini"] as const
export type Encounter = (typeof encounters)[number] | "boss"
export const encounterNames: Record<Encounter, Names> = {
  crystal: ["Tinh thể tri thức", "Knowledge Crystal"], chest: ["Rương kho báu", "Treasure Chest"],
  block: ["Đá chắn đường", "Blocked Path"], heal: ["Trạm hồi phục", "Healing Shrine"],
  gate: ["Cổng năng lượng", "Energy Gate"], mini: ["Vệ binh tí hon", "Mini Boss"],
  boss: ["Đấu Boss", "Boss Battle"],
}

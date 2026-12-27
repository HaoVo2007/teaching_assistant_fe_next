import type { Land } from "./board"
import type { Move } from "./engine"

const viMoves: Record<Move, readonly [string,string]> = {
  claim: ["Chiếm đất","Chọn một ô trung lập liền kề."],
  attack: ["Tấn công","Giảm 1 cấp phòng thủ của ô đối phương liền kề."],
  build: ["Phòng thủ","Tăng 1 cấp phòng thủ cho ô của đội."],
  rush: ["Mở rộng thần tốc","Chiếm hai ô trung lập liên tiếp."],
  power: ["Tấn công mạnh","Giảm 2 cấp phòng thủ của ô đối phương liền kề."],
  shield: ["Lá chắn","Chặn lần tấn công kế tiếp vào ô của đội."],
  bridge: ["Xây cầu","Qua một ô sông để chiếm vùng đất bên kia."],
  fort: ["Xây thành","Nâng ngay một ô của đội lên phòng thủ cấp 3."],
  scout: ["Khám phá","Chiếm đất trung lập trong phạm vi hai ô, qua đường trung lập."],
}
const enMoves: typeof viMoves = {
  claim: ["Claim","Claim an adjacent neutral tile."],
  attack: ["Challenge","Lower an adjacent rival tile’s defense by 1."],
  build: ["Defend","Raise an owned tile’s defense by 1."],
  rush: ["Rapid expansion","Claim two consecutive neutral tiles."],
  power: ["Strong challenge","Lower an adjacent rival tile’s defense by 2."],
  shield: ["Shield","Block the next challenge against an owned tile."],
  bridge: ["Bridge","Cross one river tile to claim the land beyond."],
  fort: ["Fortify","Raise an owned tile’s defense to level 3."],
  scout: ["Explore","Claim a neutral tile up to two steps away through neutral land."],
}

export const territoryCopy = {
  vi: {
    howTo: [
      ["Mỗi vòng, mỗi đội trả lời một câu", "Các đội có cùng số lượt. Chọn hành động và ô trước, rồi trả lời câu hỏi của ô đó. Trả lời đúng mới thực hiện hành động. Trả lời sai hoặc hết giờ thì mất cơ hội hành động và chuỗi đúng trở về 0. Các ô đang giữ vẫn tính điểm."],
      ["Chiếm ô chung cạnh với đất của đội", "Chọn Chiếm đất rồi bấm một ô đất trống đang sáng trên bản đồ, hoặc chọn ô từ danh sách. Căn cứ là điểm xuất phát và luôn thuộc đội. Nếu mọi hành động đều hết ô hợp lệ, bấm Chuyển lượt."],
      ["Điểm tính theo đất đang sở hữu", "Điểm hiển thị trên từng ô. Khi một ô đổi chủ, đội mới nhận điểm của ô đó và đội cũ mất số điểm tương ứng. Các ô khác vẫn thuộc chủ cũ, kể cả khi bị tách khỏi căn cứ."],
      ["Xếp hạng khi hết lượt", "Đội nhiều điểm nhất thắng. Nếu bằng điểm, xét số câu đúng, rồi xét số ô đang giữ. Nếu vẫn bằng cả ba, các đội dẫn đầu cùng hòa."],
    ],
    names: ["Đội Xanh","Đội Đỏ","Đội Vàng","Đội Tím"],
    modes: ["Cơ bản · Lớp 1–2","Trung bình · Lớp 3","Nâng cao · Lớp 4–5"],
    setup: "Thiết lập trận đấu", teamCount: "Số đội", mapSize: "Kích thước bản đồ", autoMap: "Tự chọn theo bộ đề", turns: "Số câu mỗi đội",
    limit: "Thời gian trả lời", untimed: "Không giới hạn", attacks: "Cho phép tấn công", defense: "Cho phép phòng thủ", abilities: "Kỹ năng đặc biệt",
    start: "Bắt đầu trận đấu", need: "Cần {need} câu hợp lệ. Bộ hiện có {have} câu.", allocation: "Số ô có điểm ở mỗi mức không vượt quá số câu hợp lệ cùng mức. Mỗi câu chỉ xuất hiện một lần trong trận, kể cả khi trả lời sai hoặc hết giờ.",
    levels: { easy: "Dễ", medium: "Vừa", hard: "Khó" }, pointBands: { easy: "1–2", medium: "3", hard: "5" },
    questionsLeft: "câu còn", exhausted: "Hết câu", mapBudget: "Nguồn câu hỏi cho bản đồ",
    terrain: "Địa hình", preview: "Bản đồ Chiếm lãnh thổ", points: "điểm", tiles: "ô đất", round: "Vòng", turn: "Lượt", remaining: "lượt còn lại",
    pause: "Tạm dừng", resume: "Tiếp tục", paused: "Trận đấu đang tạm dừng", ready: "Các đội đã vào căn cứ!",
    next: "Tiếp tục", action: "Chọn một hành động", target: "Chọn ô sáng để mở câu hỏi", secondTile: "Chọn ô thứ hai liền kề, cùng mức hoặc dễ hơn",
    targetLabel: "Chọn ô bằng danh sách", emptyTarget: "Chọn ô", none: "Không còn ô hợp lệ có câu hỏi chưa dùng.", skip: "Chuyển lượt",
    skills: "Kỹ năng", awarded: "Nhận kỹ năng", streak: "Chuỗi đúng", noSkills: "Chưa có", defenseLevel: "Phòng thủ",
    blocked: "Lá chắn đã chặn lượt tấn công!", took: "Đã chiếm ô", reinforced: "Đã tăng phòng thủ", lowered: "Đã giảm phòng thủ",
    shielded: "Đã đặt lá chắn", winner: "chiến thắng!", draw: "Các đội dẫn đầu hòa!", finished: "Đã hoàn thành {count} vòng",
    correct: "Đúng", incorrect: "Sai", accuracy: "Chính xác", resources: "Ô tài nguyên", captures: "Ô chiếm từ đối thủ", best: "Chuỗi dài nhất",
    review: "Xem lại câu trả lời sai", answer: "Đáp án", change: "Đổi thiết lập",
    lands: { grass:"Đồng cỏ",forest:"Rừng cây",farm:"Nông trại",gold:"Mỏ vàng",diamond:"Mỏ kim cương",castle:"Lâu đài",mountain:"Núi đá",water:"Sông, hồ",wild:"Đất hoang",base:"Căn cứ" } satisfies Record<Land,string>,
    moves: viMoves,
  },
  en: {
    howTo: [
      ["Each team answers once per round", "All teams get the same number of turns. Choose an action and tile first, then answer the question for that tile. A correct answer carries out the action. A wrong answer or timeout skips the action and resets the streak. Owned tiles still count toward the score."],
      ["Claim a tile sharing an edge with your land", "Choose Claim, then pick a highlighted neutral land tile on the map or from the list. Your base is your starting point and always belongs to your team. If no action has an eligible tile, select Pass turn."],
      ["Score comes from the land you own", "Each tile shows its point value. When control changes, the new owner gains those points and the previous owner loses them. Other tiles keep their owners even when cut off from their base."],
      ["Rankings are decided after the last turn", "The highest score wins. Ties are broken by correct answers, then by tiles owned. Teams tied on all three share first place."],
    ],
    names: ["Blue Team","Red Team","Gold Team","Purple Team"],
    modes: ["Basic · Grades 1–2","Intermediate · Grade 3","Advanced · Grades 4–5"],
    setup: "Match setup", teamCount: "Teams", mapSize: "Map size", autoMap: "Automatic for this question set", turns: "Questions per team",
    limit: "Answer time", untimed: "Unlimited", attacks: "Enable challenges", defense: "Enable defense", abilities: "Special skills",
    start: "Start match", need: "{need} playable questions required. This set has {have}.", allocation: "Each difficulty has at most one scoring tile per playable question. Each question appears once per match, even after a wrong answer or timeout.",
    levels: { easy: "Easy", medium: "Medium", hard: "Hard" }, pointBands: { easy: "1–2", medium: "3", hard: "5" },
    questionsLeft: "questions left", exhausted: "No questions left", mapBudget: "Questions available for the map",
    terrain: "Terrain", preview: "Territory War map", points: "points", tiles: "tiles", round: "Round", turn: "Turn", remaining: "turns left",
    pause: "Pause", resume: "Resume", paused: "Match paused", ready: "All teams are at their bases!",
    next: "Continue", action: "Choose one action", target: "Choose a highlighted tile to reveal its question", secondTile: "Choose a second adjacent tile at the same or a lower level",
    targetLabel: "Choose a tile from the list", emptyTarget: "Choose a tile", none: "No valid tile has an unused question.", skip: "Pass turn",
    skills: "Skills", awarded: "Skill earned", streak: "Streak", noSkills: "None", defenseLevel: "Defense",
    blocked: "The shield blocked the challenge!", took: "Tile captured", reinforced: "Defense raised", lowered: "Defense lowered",
    shielded: "Shield placed", winner: "wins!", draw: "The leaders tied!", finished: "Completed {count} rounds",
    correct: "Correct", incorrect: "Incorrect", accuracy: "Accuracy", resources: "Resource tiles", captures: "Rival tiles captured", best: "Best streak",
    review: "Review missed questions", answer: "Answer", change: "Change setup",
    lands: { grass:"Grassland",forest:"Forest",farm:"Farm",gold:"Gold mine",diamond:"Crystal mine",castle:"Castle",mountain:"Mountain",water:"Water",wild:"Wilderness",base:"Base" } satisfies Record<Land,string>,
    moves: enMoves,
  },
} as const
export type Locale = keyof typeof territoryCopy
export type TerritoryCopy = (typeof territoryCopy)[Locale]

"use client"

import { Cat } from "lucide-react"
import { CanvasSelectionGame, type SelectionGame } from "../canvas-selection-game"
import { catMousePainter } from "./art"
import { beats, finale, planChase, type ChasePlan, type Gag } from "./chase"

const gagLines = {
  box: { vi: "Rầm! Chuột chui qua hộp giấy, mèo lại mắc kẹt!", en: "Bump! The mouse slipped through the box, and the cat got stuck!" },
  slipper: { vi: "Ối! Mèo vồ nhầm chiếc dép rồi!", en: "Oops! The cat pounced on a slipper!" },
  table: { vi: "Chuột chạy vòng quanh bàn. Phô mai văng cả ra!", en: "The mouse is circling the table. There goes the cheese!" },
  tail: { vi: "Chuột kéo đuôi trêu mèo rồi nhảy vọt đi!", en: "The mouse tugged the cat's tail and hopped away!" },
  ambush: { vi: "Mèo núp sau ghế, nhưng chuột lách qua kịp!", en: "The cat hid behind the chair, but the mouse slipped past!" },
} satisfies Record<Gag, { vi: string; en: string }>

const game: SelectionGame<ChasePlan> = {
  game: "catMouse",
  icon: Cat,
  title: "catMouse",
  start: "catMouseStart",
  next: "catMouseNext",
  attempt: planChase,
  timeline: plan => ({
    revealAt: plan.revealAt,
    cues: [
      [1.25, "snore"], [beats.notice, "meow"], [beats.scatter, "scurry"], [6.25, "pounce"],
      ...plan.acts.flatMap(({ gag, at }) => [
        [at + .52, "pounce"],
        [at + (gag === "table" ? 2 : .98), gag === "tail" ? "squeak" : gag === "ambush" ? "scurry" : "bump"],
        [at + 2.2, "squeak"],
      ] as const),
      [plan.final, "scurry"], [plan.final + finale.windup, "squeak"], [plan.final + finale.launch, "pounce"],
      [plan.final + finale.dodge, "scurry"], [plan.final + finale.miss, "bump"], [plan.final + finale.miss + .06, "skid"],
      [plan.final + finale.intercept, "meow"], [plan.final + finale.lastLaunch, "pounce"], [plan.catchAt, "land"],
    ],
    dialogue: [
      { at: 0, line: { vi: "Mèo đang ngủ. Đàn chuột tranh thủ tìm phô mai!", en: "The cat is asleep. The mice are hunting for cheese!" } },
      { at: beats.notice, line: { vi: "Tai mèo dựng lên. Hình như có tiếng động!", en: "The cat's ears perked up. What was that noise?" } },
      { at: beats.scatter, line: { vi: "Chạy mau! Mèo nhảy khỏi sofa rồi!", en: "Run! The cat just jumped off the sofa!" } },
      ...plan.acts.map(({ gag, at }) => ({ at: at + .95, line: gagLines[gag] })),
      { at: plan.final, line: { vi: "Một chú chuột zigzag về phía cửa hang!", en: "A mouse is zigzagging toward the mouse hole!" } },
      { at: plan.final + finale.windup, line: { vi: "Mèo hạ người, lắc đuôi lấy đà…", en: "The cat crouches, tail twitching, ready to leap…" } },
      { at: plan.final + finale.miss, line: { vi: "Vồ hụt! Chuột né sát nút, mèo trượt dài trên thảm!", en: "A near miss! The mouse dodged, and the cat slid across the rug!" } },
      { at: plan.final + finale.intercept, line: { vi: "Mèo cắt ngang, chặn ngay trước cửa hang!", en: "The cat has cut off the path to the mouse hole!" } },
      { at: plan.catchAt, line: { vi: "Bắt được rồi! Mèo đưa bạn chuột ra giữa phòng.", en: "Got one! The cat is bringing the mouse to the middle of the room." } },
    ],
  }),
  resultDialogue: { vi: "Mèo bắt được chú chuột của bạn nào nhỉ?", en: "Whose mouse did the cat catch?" },
  painter: catMousePainter,
}

export default function CatAndMouse() {
  return <CanvasSelectionGame game={game}/>
}

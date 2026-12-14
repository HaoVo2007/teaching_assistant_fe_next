"use client"

import { Fence } from "lucide-react"
import { CanvasSelectionGame, type SelectionGame } from "../canvas-selection-game"
import { lassoPainter } from "./art"
import { beats, planRound, tugBeats, type Escape, type Round, type Stunt } from "./round"

const misses: Record<Escape, { vi: string; en: string }> = {
  dodge: { vi: "Bò lách sang bên! Vòng dây rơi xuống đất.", en: "The cow dodged! The rope fell to the ground." },
  fence: { vi: "Ôi! Vòng dây mắc vào hàng rào.", en: "Oops! The loop snagged on the fence." },
  slip: { vi: "Bò giật mạnh, dây tuột ra rồi!", en: "The cow gave a tug, and the rope slipped off!" },
}

const stunts: Record<Stunt, { vi: string; en: string }> = {
  surge: { vi: "Bò tăng tốc, kéo cả ngựa chạy theo!", en: "The cow is sprinting and pulling the horse along!" },
  circle: { vi: "Bò chạy vòng tròn làm cao bồi xoay theo!", en: "The cow is running in circles, taking the cowboy with it!" },
  stumble: { vi: "Ngựa trượt chân! Cao bồi ghì dây giữ thăng bằng.", en: "The horse slipped! The cowboy is holding steady." },
  graze: { vi: "Bò giả vờ ăn cỏ rồi bất ngờ tăng tốc!", en: "The cow pretended to graze, then bolted!" },
  herd: { vi: "Bò chạy vào giữa đàn, cả đàn tản ra!", en: "The cow ran into the herd and sent it scattering!" },
  jump: { vi: "Bò nhảy qua hàng rào, vòng dây căng lên!", en: "The cow leapt over the fence, pulling the rope tight!" },
  drag: { vi: "Cao bồi trượt khỏi yên, ngựa chạy sát bên!", en: "The cowboy slid off the saddle, and the horse is keeping close!" },
}

const cowboy: SelectionGame<Round> = {
  game: "cowboy",
  icon: Fence,
  title: "cowboy",
  start: "cowboyStart",
  next: "cowboyNext",
  attempt: planRound,
  timeline: round => ({
    revealAt: round.reveal,
    cues: [
      [beats.whistle, "whistle"], [beats.ride, "neigh"], [4.03, "hooves"], [4.66, "hooves"],
      ...round.misses.flatMap(miss => [
        [miss.spin, "lasso"], [miss.toss, "throw"],
        [miss.land, miss.kind === "slip" ? "tension" : "bump"],
        [miss.release, "recoil"], [miss.release + .26, "moo"],
      ] as const),
      [round.spin, "lasso"], [round.toss, "throw"], [round.land, "tension"],
      [round.land + tugBeats.plant, "moo"], [round.land + tugBeats.skid, "skid"],
      [round.land + 2.24, "tension"], [round.land + 3.3, "bump"], [round.hold, "neigh"],
    ],
    dialogue: [
      { at: 0, line: { vi: "Đàn bò đang thong thả ăn cỏ.", en: "The herd is peacefully grazing." } },
      { at: beats.whistle, line: { vi: "Tiếng còi vang lên! Từng tốp bò chạy ra hai bên.", en: "There goes the whistle! Small groups are heading out." } },
      { at: beats.scan, line: { vi: "Cao bồi ghìm cương, nhắm một chú bò trong đàn.", en: "The cowboy reins in and picks a cow to aim at." } },
      ...round.misses.flatMap((miss, index) => [
        { at: miss.spin, line: index === 0
          ? { vi: "Cao bồi xoay dây lấy đà khi đàn bò đang tản ra!", en: "The cowboy winds up while the herd scatters!" }
          : { vi: "Cao bồi thu dây rồi tự đuổi theo chú bò tiếp theo!", en: "The cowboy reels in and rides after the next cow!" } },
        { at: miss.toss, line: { vi: "Tung dây!", en: "Here goes the lasso!" } },
        ...(miss.kind === "slip" ? [{ at: miss.land, line: { vi: "Vòng dây chạm bò rồi, nhưng bò vẫn vùng vẫy!", en: "The loop is on, but the cow is still wriggling!" } }] : []),
        { at: miss.getAway, line: {
          vi: `Lần ${index + 1}. ${misses[miss.kind].vi}`,
          en: `Attempt ${index + 1}. ${misses[miss.kind].en}`,
        } },
      ]),
      { at: round.spin, line: round.misses.length > 0
        ? { vi: "Cao bồi thu dây và lấy đà tung về phía chú bò khác!", en: "The cowboy reels in and winds up for another cow!" }
        : { vi: "Cao bồi đứng trên bàn đạp, xoay vòng dây lấy đà!", en: "The cowboy rises in the stirrups and winds up the lasso!" } },
      { at: round.toss, line: { vi: "Vòng dây bay qua đồng cỏ…", en: "The loop sails across the meadow…" } },
      { at: round.land, line: { vi: "Trúng rồi! Ngựa ghì chân, cao bồi kéo dây!", en: "Got the loop on! The horse braces as the cowboy pulls!" } },
      { at: round.land + tugBeats.skid, line: { vi: "Bò giật mạnh! Ngựa ghì chân nhưng vẫn trượt dài.", en: "The cow yanks hard! The horse braces but slides through the dust." } },
      { at: round.land + tugBeats.grip, line: stunts[round.stunt] },
      { at: round.hold, line: { vi: "Bò đã chậm lại. Cao bồi giơ tay ăn mừng!", en: "The cow has slowed down. The cowboy waves in celebration!" } },
    ],
  }),
  resultDialogue: { vi: "Cùng xem cao bồi bắt được chú bò của bạn nào!", en: "Let's see whose cow the cowboy caught!" },
  painter: lassoPainter,
}

export default function CowboyLasso() {
  return <CanvasSelectionGame game={cowboy}/>
}

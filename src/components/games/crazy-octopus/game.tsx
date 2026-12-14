"use client"

import { Waves } from "lucide-react"
import { CanvasSelectionGame, type SelectionGame } from "../canvas-selection-game"
import { octopusPainter } from "./art"
import { attempt, beats, type Attempt } from "./round"

const octopus: SelectionGame<Attempt> = {
  game: "octopus",
  icon: Waves,
  title: "octopus",
  start: "octopusStart",
  next: "octopusNext",
  attempt,
  timeline: ({ misses, holdouts, final }) => ({
    revealAt: final.reveal,
    cues: [
      [2, "approach"], [beats.arrival, "lift"], [beats.scatter, "splash"], [beats.pursuit, "lift"],
      ...misses.flatMap(({ lunge, grip, escape }) => [[lunge, "approach"], [grip, "bite"], [escape, "splash"]] as const),
      [final.lunge, "lift"], [final.grip, "bite"], [final.present, "approach"],
    ],
    dialogue: [
      { at: 0, line: { vi: "Các thợ lặn nhí đang khám phá rạn san hô!", en: "The young divers are exploring the reef!" } },
      { at: beats.arrival, line: { vi: "Ồ! Bạch tuộc trồi lên từ hang đá kìa!", en: "Look! The octopus is coming out of its cave!" } },
      { at: beats.scatter, line: { vi: "Bơi mau! Các thợ lặn tản ra tìm lối thoát.", en: "Swim! The divers are scattering." } },
      { at: beats.pursuit, line: { vi: "Xúc tu đang quét ngang để chặn đường!", en: "The tentacles are sweeping across the reef!" } },
      ...misses.flatMap(({ lunge, grip, escape }, index) => [
        { at: lunge, line: index === 0
          ? { vi: "Còn " + holdouts.length + " thợ lặn! Xúc tu đang lao tới!", en: holdouts.length + " divers remain! Here comes a tentacle!" }
          : { vi: "Bạch tuộc quay sang đuổi một bạn khác!", en: "The octopus is chasing another diver!" } },
        { at: grip, line: { vi: "Một bạn đang vùng vẫy để thoát!", en: "A diver is trying to wriggle free!" } },
        { at: escape, line: { vi: `Hụt lần ${index + 1}! Bạn ấy bơi thoát rồi!`, en: `Miss ${index + 1}! The diver swam away!` } },
      ]),
      { at: final.refocus, line: { vi: "Bạch tuộc đang chặn hai lối thoát!", en: "The octopus is blocking both ways out!" } },
      { at: final.grip, line: { vi: "Bắt được rồi! Xúc tu đang đưa bạn ấy lên.", en: "Got one! The tentacles are lifting the diver." } },
    ],
  }),
  resultDialogue: { vi: "Cùng xem bạch tuộc tìm được bạn nào nhé!", en: "Let's see who the octopus found!" },
  painter: octopusPainter,
}

export default function CrazyOctopus() {
  return <CanvasSelectionGame game={octopus}/>
}

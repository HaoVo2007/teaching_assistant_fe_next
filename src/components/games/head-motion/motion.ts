import type { NormalizedLandmark } from "@mediapipe/tasks-vision"

export type Direction = "left" | "right"
export type Pose = Direction | "center" | "between" | "missing"
export type Sample = { yaw: number | null; time: number }

export const centerHoldMs = 200
const centerSetupMs = 2000
const maxSampleGap = 280

// The preview is mirrored: turning toward its left increases depth on the raw image's right cheek.
export function faceYaw(faces: NormalizedLandmark[][], videoAspect: number): number | null {
  if (faces.length !== 1) return null
  const face = faces[0]
  const nose = face[1]
  const first = face[234]
  const second = face[454]
  if (!nose || !first || !second || Math.abs(nose.x - .5) > .29 || Math.abs(nose.y - .5) > .37) return null
  const [left, right] = first.x < second.x ? [first, second] : [second, first]
  const width = right.x - left.x
  if (width < .10 || left.x < .02 || right.x > .98) return null
  const yaw = Math.atan2(right.z - left.z, Math.hypot(width, (right.y - left.y) / videoAspect)) * 180 / Math.PI
  return Number.isFinite(yaw) ? yaw : null
}

type Orientation = { neutral: number; thresholds: Record<Direction, number> }
const setupThreshold = 6
const minTurn = 5.5
const maxTurn = 7.5
const neutralRadius = 4.5

export function classify(yaw: number | null, orientation: Orientation): Pose {
  if (yaw === null) return "missing"
  const turn = yaw - orientation.neutral
  if (Math.abs(turn) <= neutralRadius) return "center"
  const side = turn > 0 ? "left" : "right"
  return Math.abs(turn) >= orientation.thresholds[side] ? side : "between"
}

export type Hold = { pose: Pose; since: number; last: number }

export function updateHold(hold: Hold | undefined, pose: Pose, time: number): Hold {
  if (!hold || hold.pose !== pose || time - hold.last > maxSampleGap) return { pose, since: time, last: time }
  return { ...hold, last: time }
}

export function holdProgress(hold: Hold, duration: number) {
  return Math.min(1, (hold.last - hold.since) / duration)
}

export type Calibration = Orientation & {
  step: "center" | Direction | "ready"
  samples: number
  average: number
  hold?: Hold
  progress: number
  detected: Pose
}

export const initialCalibration: Calibration = {
  step: "center", neutral: 0, thresholds: { left: setupThreshold, right: setupThreshold }, samples: 0, average: 0, progress: 0, detected: "missing",
}

export function calibrate(state: Calibration, { yaw, time }: Sample): Calibration {
  const pose = state.step === "center" && yaw !== null
    ? Math.abs(yaw) <= 14 ? "center" : "between"
    : classify(yaw, state)
  if (state.step === "ready") return state.detected === pose ? state : { ...state, detected: pose }
  if (pose !== state.step) {
    return !state.hold && state.detected === pose ? state : { ...state, hold: undefined, samples: 0, progress: 0, detected: pose }
  }
  if (state.step !== "center") {
    const turn = Math.abs((yaw ?? state.neutral) - state.neutral)
    const threshold = Math.min(maxTurn, Math.max(minTurn, turn * .52))
    return {
      ...initialCalibration, step: state.step === "left" ? "right" : "ready", neutral: state.neutral,
      thresholds: { ...state.thresholds, [state.step]: threshold }, detected: pose,
    }
  }
  const stationary = !state.samples || Math.abs((yaw ?? 0) - state.average) <= neutralRadius
  const hold = updateHold(stationary ? state.hold : undefined, pose, time)
  const continuing = state.hold?.since === hold.since
  const samples = (continuing ? state.samples : 0) + 1
  const average = (continuing ? state.average : 0) + ((yaw ?? 0) - (continuing ? state.average : 0)) / samples
  const progress = holdProgress(hold, centerSetupMs)
  return progress < 1
    ? { ...state, hold, samples, average, progress, detected: pose }
    : { ...initialCalibration, step: "left", neutral: average, detected: pose }
}

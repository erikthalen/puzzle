import type { Point } from '../point.ts'
import type { PieceGroup } from './game-state.ts'

const SLIDE_DURATION_IN_MS = 180

export interface Slide {
  finishNow: () => void
}

export function slideGroup(
  group: PieceGroup,
  destination: Point,
  onMove: () => void,
  onFinish: () => void,
): Slide {
  const start = group.offset
  const startTime = performance.now()
  let animationFrame = requestAnimationFrame(moveOneStep)

  function moveOneStep() {
    const elapsedTime = performance.now() - startTime
    const progress = Math.min(elapsedTime / SLIDE_DURATION_IN_MS, 1)

    if (progress === 1) {
      finish()
      return
    }

    const easedProgress = slowDownAtTheEnd(progress)
    group.offset = {
      x: start.x + (destination.x - start.x) * easedProgress,
      y: start.y + (destination.y - start.y) * easedProgress,
    }
    onMove()

    animationFrame = requestAnimationFrame(moveOneStep)
  }

  function finish() {
    group.offset = destination
    onMove()
    onFinish()
  }

  function finishNow() {
    cancelAnimationFrame(animationFrame)
    finish()
  }

  return { finishNow }
}

function slowDownAtTheEnd(progress: number): number {
  return 1 - (1 - progress) ** 3
}

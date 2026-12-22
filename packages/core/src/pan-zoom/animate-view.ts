import { easeOut } from '../ease-out.ts'
import { interpolateView, type View } from './view.ts'

const ANIMATION_DURATION_IN_MS = 500

export interface ViewAnimation {
  stop: () => void
}

export function animateView(
  start: View,
  destination: View,
  onViewChange: (view: View) => void,
): ViewAnimation {
  const startTime = performance.now()
  let animationFrame = requestAnimationFrame(moveOneStep)

  function moveOneStep() {
    const elapsedTime = performance.now() - startTime
    const progress = Math.min(elapsedTime / ANIMATION_DURATION_IN_MS, 1)

    if (progress === 1) {
      onViewChange(destination)
      return
    }

    onViewChange(interpolateView(start, destination, easeOut(progress)))
    animationFrame = requestAnimationFrame(moveOneStep)
  }

  function stop() {
    cancelAnimationFrame(animationFrame)
  }

  return { stop }
}

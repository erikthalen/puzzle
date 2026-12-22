import type { Point } from '../point.ts'
import { animateView, type ViewAnimation } from './animate-view.ts'
import { enableDragToPan } from './drag-to-pan.ts'
import { enableTouch } from './touch.ts'
import { panBy, zoomAround, type View } from './view.ts'
import { enableWheel } from './wheel.ts'

interface PanZoomOptions {
  onViewChange: (view: View) => void
  canPanWithOneFingerFrom: (point: Point) => boolean
}

export interface PanZoom {
  resetView: () => void
  disable: () => void
}

const INITIAL_VIEW: View = { panX: 0, panY: 0, zoom: 1 }

export function enablePanZoom(
  element: HTMLElement,
  { onViewChange, canPanWithOneFingerFrom }: PanZoomOptions,
): PanZoom {
  const abortController = new AbortController()
  const { signal } = abortController

  let view = INITIAL_VIEW
  let animation: ViewAnimation | undefined

  function showView(newView: View) {
    view = newView
    onViewChange(view)
  }

  function stopAnimation() {
    animation?.stop()
  }

  function onPan(deltaX: number, deltaY: number) {
    stopAnimation()
    showView(panBy(view, deltaX, deltaY))
  }

  function onZoom(fixedPoint: Point, zoomFactor: number) {
    stopAnimation()
    showView(zoomAround(view, fixedPoint, zoomFactor))
  }

  // Otherwise a grabbed piece would move away from the pointer.
  element.addEventListener('pointerdown', stopAnimation, { signal })

  enableWheel(element, signal, { onPan, onZoom })
  enableDragToPan(element, signal, onPan)
  enableTouch(element, signal, { canPanWithOneFingerFrom, onPan, onZoom })

  function resetView() {
    stopAnimation()

    if (prefersReducedMotion()) {
      showView(INITIAL_VIEW)
    } else {
      animation = animateView(view, INITIAL_VIEW, showView)
    }
  }

  function disable() {
    stopAnimation()
    abortController.abort()
  }

  return { resetView, disable }
}

function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

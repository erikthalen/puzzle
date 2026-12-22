import type { Point } from '../point.ts'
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

  function onPan(deltaX: number, deltaY: number) {
    view = panBy(view, deltaX, deltaY)
    onViewChange(view)
  }

  function onZoom(fixedPoint: Point, zoomFactor: number) {
    view = zoomAround(view, fixedPoint, zoomFactor)
    onViewChange(view)
  }

  enableWheel(element, signal, { onPan, onZoom })
  enableDragToPan(element, signal, onPan)
  enableTouch(element, signal, { canPanWithOneFingerFrom, onPan, onZoom })

  function resetView() {
    view = INITIAL_VIEW
    onViewChange(view)
  }

  function disable() {
    abortController.abort()
  }

  return { resetView, disable }
}

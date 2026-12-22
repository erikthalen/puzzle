import type { Point } from '../point.ts'
import { readPointFromCenter } from '../read-point-from-center.ts'

const ZOOM_SPEED = 0.01
const MAX_ZOOM_DELTA = 25
const PIXELS_PER_LINE = 16

interface WheelHandlers {
  onPan: (deltaX: number, deltaY: number) => void
  onZoom: (cursor: Point, zoomFactor: number) => void
}

export function enableWheel(
  element: HTMLElement,
  signal: AbortSignal,
  { onPan, onZoom }: WheelHandlers,
): void {
  function handleWheel(event: WheelEvent) {
    event.preventDefault()

    const { deltaX, deltaY } = readDeltaInPixels(event)

    // Browsers report a trackpad pinch as a wheel event with the ctrl key pressed.
    const isZooming = event.ctrlKey || event.metaKey

    if (isZooming) {
      const zoomDelta = limitZoomDelta(deltaY)
      const zoomFactor = Math.exp(-zoomDelta * ZOOM_SPEED)
      onZoom(readPointFromCenter(element, event), zoomFactor)
    } else {
      onPan(-deltaX, -deltaY)
    }
  }

  element.addEventListener('wheel', handleWheel, { signal, passive: false })
}

function readDeltaInPixels(event: WheelEvent) {
  const isMeasuredInLines = event.deltaMode === WheelEvent.DOM_DELTA_LINE
  const pixelsPerUnit = isMeasuredInLines ? PIXELS_PER_LINE : 1

  return {
    deltaX: event.deltaX * pixelsPerUnit,
    deltaY: event.deltaY * pixelsPerUnit,
  }
}

function limitZoomDelta(delta: number): number {
  return Math.min(Math.max(delta, -MAX_ZOOM_DELTA), MAX_ZOOM_DELTA)
}

import type { Point } from '../point.ts'

const MIN_ZOOM = 0.1
const MAX_ZOOM = 40

// Pan is the distance in CSS pixels between the center of the element and the center of the content.
export interface View {
  panX: number
  panY: number
  zoom: number
}

export function panBy(view: View, deltaX: number, deltaY: number): View {
  return {
    panX: view.panX + deltaX,
    panY: view.panY + deltaY,
    zoom: view.zoom,
  }
}

export function zoomAround(
  view: View,
  fixedPoint: Point,
  zoomFactor: number,
): View {
  const newZoom = clamp(view.zoom * zoomFactor, MIN_ZOOM, MAX_ZOOM)
  const actualZoomFactor = newZoom / view.zoom

  const distanceX = view.panX - fixedPoint.x
  const distanceY = view.panY - fixedPoint.y

  return {
    panX: fixedPoint.x + distanceX * actualZoomFactor,
    panY: fixedPoint.y + distanceY * actualZoomFactor,
    zoom: newZoom,
  }
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max)
}

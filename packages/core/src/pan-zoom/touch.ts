import type { Point } from '../point.ts'
import { readPointFromCenter } from '../read-point-from-center.ts'

interface TouchHandlers {
  canPanWithOneFingerFrom: (point: Point) => boolean
  onPan: (deltaX: number, deltaY: number) => void
  onZoom: (fixedPoint: Point, zoomFactor: number) => void
}

export function enableTouch(
  element: HTMLElement,
  signal: AbortSignal,
  { canPanWithOneFingerFrom, onPan, onZoom }: TouchHandlers,
): void {
  const fingers = new Map<number, Point>()
  let isPanning = false

  function handlePointerDown(event: PointerEvent) {
    if (event.pointerType !== 'touch') {
      return
    }

    const finger = readPointFromCenter(element, event)
    const isFirstFinger = fingers.size === 0

    fingers.set(event.pointerId, finger)
    isPanning = isFirstFinger ? canPanWithOneFingerFrom(finger) : true
    element.setPointerCapture(event.pointerId)
  }

  function handlePointerMove(event: PointerEvent) {
    if (!fingers.has(event.pointerId)) {
      return
    }

    const [previousFirst, previousSecond] = fingers.values()
    fingers.set(event.pointerId, readPointFromCenter(element, event))
    const [first, second] = fingers.values()

    if (!isPanning) {
      return
    }

    if (!second) {
      onPan(first.x - previousFirst.x, first.y - previousFirst.y)
      return
    }

    const previousMiddle = findMiddle(previousFirst, previousSecond)
    const middle = findMiddle(first, second)
    onPan(middle.x - previousMiddle.x, middle.y - previousMiddle.y)

    const previousDistance = measureDistance(previousFirst, previousSecond)
    const distance = measureDistance(first, second)
    onZoom(middle, distance / previousDistance)
  }

  function handlePointerEnd(event: PointerEvent) {
    fingers.delete(event.pointerId)
  }

  // Stops the browser from scrolling and zooming the page itself.
  const originalTouchAction = element.style.touchAction
  element.style.touchAction = 'none'
  signal.addEventListener('abort', () => {
    element.style.touchAction = originalTouchAction
  })

  element.addEventListener('pointerdown', handlePointerDown, { signal })
  element.addEventListener('pointermove', handlePointerMove, { signal })
  element.addEventListener('lostpointercapture', handlePointerEnd, { signal })
}

function findMiddle(pointA: Point, pointB: Point): Point {
  return {
    x: (pointA.x + pointB.x) / 2,
    y: (pointA.y + pointB.y) / 2,
  }
}

function measureDistance(pointA: Point, pointB: Point): number {
  const distance = Math.hypot(pointA.x - pointB.x, pointA.y - pointB.y)

  return Math.max(distance, 1)
}

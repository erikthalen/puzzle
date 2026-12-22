import type { Point } from '../point.ts'
import { readPointFromCenter } from '../read-point-from-center.ts'

const LEFT_MOUSE_BUTTON = 0

interface DragHandlers {
  onGrab: (point: Point) => boolean
  onDrag: (point: Point) => void
  onDrop: () => void
}

export function enablePieceDragging(
  element: HTMLElement,
  { onGrab, onDrag, onDrop }: DragHandlers,
): void {
  let draggingPointerId: number | undefined

  function handlePointerDown(event: PointerEvent) {
    // A second finger means that the user wants to pan and zoom instead.
    if (draggingPointerId !== undefined) {
      stopDragging()
      return
    }

    // Panning prevents the default when it has already claimed the event.
    const isAvailable = !event.defaultPrevented && event.isPrimary
    if (!isAvailable || event.button !== LEFT_MOUSE_BUTTON) {
      return
    }

    const hasGrabbedPiece = onGrab(readPointFromCenter(element, event))
    if (hasGrabbedPiece) {
      draggingPointerId = event.pointerId
      element.setPointerCapture(event.pointerId)
      element.style.cursor = 'grabbing'
    }
  }

  function handlePointerMove(event: PointerEvent) {
    if (event.pointerId === draggingPointerId) {
      onDrag(readPointFromCenter(element, event))
    }
  }

  function handlePointerEnd(event: PointerEvent) {
    if (event.pointerId === draggingPointerId) {
      stopDragging()
    }
  }

  function stopDragging() {
    draggingPointerId = undefined
    element.style.cursor = ''
    onDrop()
  }

  element.addEventListener('pointerdown', handlePointerDown)
  element.addEventListener('pointermove', handlePointerMove)
  element.addEventListener('lostpointercapture', handlePointerEnd)
}

import type { Point } from './point.ts'

export function readPointFromCenter(
  element: HTMLElement,
  event: MouseEvent,
): Point {
  const bounds = element.getBoundingClientRect()
  const centerX = bounds.left + bounds.width / 2
  const centerY = bounds.top + bounds.height / 2

  return {
    x: event.clientX - centerX,
    y: event.clientY - centerY,
  }
}

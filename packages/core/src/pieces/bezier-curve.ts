import type { Point } from '../point.ts'

export function createBezierCurve(
  start: Point,
  startControl: Point,
  endControl: Point,
  end: Point,
  pointCount: number,
): Point[] {
  const points: Point[] = []

  for (let index = 1; index <= pointCount; index++) {
    const progress = index / pointCount
    const remaining = 1 - progress

    const startWeight = remaining ** 3
    const startControlWeight = 3 * remaining ** 2 * progress
    const endControlWeight = 3 * remaining * progress ** 2
    const endWeight = progress ** 3

    points.push({
      x:
        start.x * startWeight +
        startControl.x * startControlWeight +
        endControl.x * endControlWeight +
        end.x * endWeight,
      y:
        start.y * startWeight +
        startControl.y * startControlWeight +
        endControl.y * endControlWeight +
        end.y * endWeight,
    })
  }

  return points
}

import type { Point } from '../point.ts'

const MAX_CORNER_STRETCH = 2

// Finds the direction pointing straight out from the outline at each of its points.
export function findBorderDirections(outline: Point[]): Point[] {
  return outline.map((point, index) => {
    const previous = outline.at(index - 1)!
    const next = outline[(index + 1) % outline.length]

    const directionBefore = findPerpendicular(previous, point)
    const directionAfter = findPerpendicular(point, next)

    const sum = {
      x: directionBefore.x + directionAfter.x,
      y: directionBefore.y + directionAfter.y,
    }
    const sumLength = Math.hypot(sum.x, sum.y)

    // Corners must stretch further out for the border to be equally wide around them.
    const cornerStretch = Math.min(2 / sumLength, MAX_CORNER_STRETCH)

    return {
      x: (sum.x / sumLength) * cornerStretch,
      y: (sum.y / sumLength) * cornerStretch,
    }
  })
}

function findPerpendicular(start: Point, end: Point): Point {
  const length = Math.hypot(end.x - start.x, end.y - start.y)

  return {
    x: (end.y - start.y) / length,
    y: -(end.x - start.x) / length,
  }
}

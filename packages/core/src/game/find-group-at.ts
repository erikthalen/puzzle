import type { Point } from '../point.ts'
import type { GameState, PieceGroup } from './game-state.ts'

export function findGroupAt(
  state: GameState,
  point: Point,
): PieceGroup | undefined {
  return state.groups.findLast((group) => {
    const solvedPoint = {
      x: point.x - group.offset.x,
      y: point.y - group.offset.y,
    }

    return group.pieces.some((piece) =>
      isInsideOutline(solvedPoint, piece.outline),
    )
  })
}

// A point is inside a shape if a horizontal line from it crosses the outline an odd number of times.
function isInsideOutline(point: Point, outline: Point[]): boolean {
  let isInside = false
  let previous = outline[outline.length - 1]

  for (const current of outline) {
    const isBetweenVertically = current.y > point.y !== previous.y > point.y

    if (isBetweenVertically) {
      const progress = (point.y - current.y) / (previous.y - current.y)
      const crossingX = current.x + progress * (previous.x - current.x)

      if (point.x < crossingX) {
        isInside = !isInside
      }
    }

    previous = current
  }

  return isInside
}

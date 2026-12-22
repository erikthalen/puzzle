import type { Point } from '../point.ts'
import { findConnection } from './find-connection.ts'
import { findGroupAt } from './find-group-at.ts'
import {
  bringToFront,
  mergeGroups,
  type GameState,
  type PieceGroup,
} from './game-state.ts'
import { slideGroup, type Slide } from './slide-group.ts'

export interface Game {
  hasPieceAt: (point: Point) => boolean
  grabPieceAt: (point: Point) => boolean
  dragTo: (point: Point) => void
  drop: () => void
  finishSliding: () => void
}

interface GrabbedGroup {
  group: PieceGroup
  distanceToOffset: Point
}

interface GameEvents {
  onChange: () => void
  // Called when a move is complete, including any pieces sliding together.
  onMoveEnd: () => void
  // Called once, when the last two groups have been connected.
  onComplete: () => void
}

export function createGame(
  state: GameState,
  connectDistance: number,
  { onChange, onMoveEnd, onComplete }: GameEvents,
): Game {
  let grabbed: GrabbedGroup | undefined
  let currentSlide: Slide | undefined

  function hasPieceAt(point: Point): boolean {
    return findGroupAt(state, point) !== undefined
  }

  function grabPieceAt(point: Point): boolean {
    finishSliding()

    const group = findGroupAt(state, point)
    if (!group) {
      return false
    }

    grabbed = {
      group,
      distanceToOffset: {
        x: group.offset.x - point.x,
        y: group.offset.y - point.y,
      },
    }

    bringToFront(state, group)
    onChange()
    return true
  }

  function dragTo(point: Point) {
    if (!grabbed) {
      return
    }

    grabbed.group.offset = {
      x: point.x + grabbed.distanceToOffset.x,
      y: point.y + grabbed.distanceToOffset.y,
    }
    onChange()
  }

  function drop() {
    if (!grabbed) {
      return
    }

    const { group } = grabbed
    grabbed = undefined

    connectToNeighbours(group)
    onChange()
  }

  function connectToNeighbours(group: PieceGroup) {
    const neighbour = findConnection(state, group, connectDistance)
    if (!neighbour) {
      onMoveEnd()
      return
    }

    currentSlide = slideGroup(group, neighbour.offset, onChange, () => {
      currentSlide = undefined
      mergeGroups(state, neighbour, group)
      bringToFront(state, neighbour)
      onChange()

      // The larger group may now be close to even more neighbours.
      connectToNeighbours(neighbour)

      if (state.groups.length === 1) {
        onComplete()
      }
    })
  }

  function finishSliding() {
    while (currentSlide) {
      currentSlide.finishNow()
    }
  }

  return { hasPieceAt, grabPieceAt, dragTo, drop, finishSliding }
}

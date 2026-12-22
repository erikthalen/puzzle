import type { Piece } from '../pieces/create-pieces.ts'
import type { Point } from '../point.ts'

// Connected pieces form a group. The offset is how far the group is from its solved position,
// so two neighbouring pieces fit together exactly when their groups have the same offset.
export interface PieceGroup {
  pieces: Piece[]
  offset: Point
}

// Groups are ordered from bottom to top.
export interface GameState {
  groups: PieceGroup[]
}

export function createGameState(pieces: Piece[], offsets: Point[]): GameState {
  const groups = pieces.map((piece) => ({
    pieces: [piece],
    offset: offsets[piece.index],
  }))

  return { groups }
}

export function bringToFront(state: GameState, group: PieceGroup): void {
  const otherGroups = state.groups.filter((other) => other !== group)
  state.groups = [...otherGroups, group]
}

export function mergeGroups(
  state: GameState,
  target: PieceGroup,
  addition: PieceGroup,
): void {
  target.pieces.push(...addition.pieces)
  state.groups = state.groups.filter((group) => group !== addition)
}

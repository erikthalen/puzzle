import type { Piece } from '../pieces/create-pieces.ts'
import type { GameState, PieceGroup } from './game-state.ts'

export function findConnection(
  state: GameState,
  group: PieceGroup,
  connectDistance: number,
): PieceGroup | undefined {
  let closestGroup: PieceGroup | undefined
  let closestDistance = connectDistance

  for (const candidate of state.groups) {
    if (candidate === group) {
      continue
    }

    const distance = measureDistance(group, candidate)

    if (distance <= closestDistance && areNeighbours(group, candidate)) {
      closestGroup = candidate
      closestDistance = distance
    }
  }

  return closestGroup
}

function measureDistance(groupA: PieceGroup, groupB: PieceGroup): number {
  return Math.hypot(
    groupA.offset.x - groupB.offset.x,
    groupA.offset.y - groupB.offset.y,
  )
}

function areNeighbours(groupA: PieceGroup, groupB: PieceGroup): boolean {
  return groupA.pieces.some((pieceA) =>
    groupB.pieces.some((pieceB) => arePiecesNeighbours(pieceA, pieceB)),
  )
}

function arePiecesNeighbours(pieceA: Piece, pieceB: Piece): boolean {
  const columnDistance = Math.abs(pieceA.column - pieceB.column)
  const rowDistance = Math.abs(pieceA.row - pieceB.row)

  return columnDistance + rowDistance === 1
}

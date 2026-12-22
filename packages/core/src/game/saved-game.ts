import type { Piece } from '../pieces/create-pieces.ts'
import { checkGrid, type PuzzleGrid } from '../pieces/puzzle-grid.ts'
import type { Point } from '../point.ts'
import type { Size } from '../size.ts'
import type { GameState } from './game-state.ts'

const CURRENT_VERSION = 1

// Offsets are saved as fractions of the image size, so a game also fits a smaller or larger image.
export interface SavedGroup {
  pieceIndices: number[]
  offset: Point
}

export interface SavedGame {
  version: number
  grid: PuzzleGrid
  groups: SavedGroup[]
}

export function saveGame(
  state: GameState,
  grid: PuzzleGrid,
  imageSize: Size,
): SavedGame {
  const groups = state.groups.map((group) => ({
    pieceIndices: group.pieces.map((piece) => piece.index),
    offset: {
      x: group.offset.x / imageSize.width,
      y: group.offset.y / imageSize.height,
    },
  }))

  return { version: CURRENT_VERSION, grid: { ...grid }, groups }
}

export function restoreGameState(
  savedGame: SavedGame,
  pieces: Piece[],
  imageSize: Size,
): GameState {
  const groups = savedGame.groups.map((group) => ({
    pieces: group.pieceIndices.map((index) => pieces[index]),
    offset: {
      x: group.offset.x * imageSize.width,
      y: group.offset.y * imageSize.height,
    },
  }))

  return { groups }
}

export function checkSavedGame(value: unknown): SavedGame {
  const savedGame = value as SavedGame

  if (savedGame?.version !== CURRENT_VERSION) {
    throw new Error('This is not a saved game that can be opened')
  }

  if (!savedGame.grid || !Array.isArray(savedGame.groups)) {
    throw new Error('The saved game is incomplete')
  }

  checkGrid(savedGame.grid)

  if (!savedGame.groups.every(isValidGroup)) {
    throw new Error('The saved game has an invalid group of pieces')
  }

  if (!hasEveryPieceOnce(savedGame)) {
    throw new Error('The saved game has missing or duplicate pieces')
  }

  return savedGame
}

function isValidGroup(group: SavedGroup): boolean {
  return (
    Array.isArray(group?.pieceIndices) &&
    group.pieceIndices.length > 0 &&
    Number.isFinite(group.offset?.x) &&
    Number.isFinite(group.offset?.y)
  )
}

function hasEveryPieceOnce({ grid, groups }: SavedGame): boolean {
  const pieceCount = grid.columns * grid.rows
  const savedIndices = groups.flatMap((group) => group.pieceIndices)
  const uniqueIndices = new Set(savedIndices)

  const areAllValid = savedIndices.every(
    (index) => Number.isInteger(index) && index >= 0 && index < pieceCount,
  )

  return (
    areAllValid &&
    savedIndices.length === pieceCount &&
    uniqueIndices.size === pieceCount
  )
}

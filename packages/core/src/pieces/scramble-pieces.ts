import type { Point } from '../point.ts'
import type { Size } from '../size.ts'
import type { Piece } from './create-pieces.ts'
import type { PuzzleGrid } from './puzzle-grid.ts'
import { randomBetween } from './random.ts'

// How much larger the empty building area is than the finished puzzle.
const BUILDING_AREA_SCALE = 1.15

// These are compared to the shortest side of a piece. Tabs stick out by up to 0.3 on each side,
// so the spacing must be at least 0.6 plus twice the nudge to keep pieces from overlapping.
const SPACING = 0.7
const MAX_NUDGE = 0.04

export interface ScrambledPieces {
  offsets: Point[]
  size: Size
}

interface Ring {
  slots: Point[]
  outerSize: Size
}

export function scramblePieces(
  pieces: Piece[],
  imageSize: Size,
  { columns, rows }: PuzzleGrid,
): ScrambledPieces {
  const pieceWidth = imageSize.width / columns
  const pieceHeight = imageSize.height / rows
  const shortestSide = Math.min(pieceWidth, pieceHeight)
  const maxNudge = shortestSide * MAX_NUDGE

  const slotSize = {
    width: pieceWidth + shortestSide * SPACING,
    height: pieceHeight + shortestSide * SPACING,
  }
  const buildingArea = {
    width: imageSize.width * BUILDING_AREA_SCALE,
    height: imageSize.height * BUILDING_AREA_SCALE,
  }

  const { slots, size } = createSlots(pieces.length, slotSize, buildingArea)
  const shuffledSlots = shuffle(slots)

  const offsets = pieces.map(({ index, column, row }): Point => {
    const slot = shuffledSlots[index]
    const solvedX = (column + 0.5) * pieceWidth - imageSize.width / 2
    const solvedY = (row + 0.5) * pieceHeight - imageSize.height / 2

    return {
      x: slot.x - solvedX + randomBetween(Math.random, -maxNudge, maxNudge),
      y: slot.y - solvedY + randomBetween(Math.random, -maxNudge, maxNudge),
    }
  })

  return { offsets, size }
}

// Adds rings of slots around the building area until there is one slot for every piece.
function createSlots(slotCount: number, slotSize: Size, buildingArea: Size) {
  const slots: Point[] = []
  let size = buildingArea

  while (slots.length < slotCount) {
    const ring = createRing(size, slotSize)
    const missingSlotCount = slotCount - slots.length

    // The outermost ring is rarely full, so its pieces are spread out randomly.
    slots.push(...shuffle(ring.slots).slice(0, missingSlotCount))
    size = ring.outerSize
  }

  return { slots, size }
}

function createRing(innerSize: Size, slotSize: Size): Ring {
  const outerSize = {
    width: innerSize.width + 2 * slotSize.width,
    height: innerSize.height + 2 * slotSize.height,
  }

  const sideX = (innerSize.width + slotSize.width) / 2
  const topY = (innerSize.height + slotSize.height) / 2
  const slots: Point[] = []

  for (const x of spreadEvenly(outerSize.width, slotSize.width)) {
    slots.push({ x, y: -topY }, { x, y: topY })
  }

  for (const y of spreadEvenly(innerSize.height, slotSize.height)) {
    slots.push({ x: -sideX, y }, { x: sideX, y })
  }

  return { slots, outerSize }
}

// Fits as many items as possible along a line, and returns their distances from its middle.
function spreadEvenly(lineLength: number, itemLength: number): number[] {
  const itemCount = Math.floor(lineLength / itemLength)
  const distanceBetweenItems = lineLength / itemCount
  const positions: number[] = []

  for (let index = 0; index < itemCount; index++) {
    positions.push((index + 0.5) * distanceBetweenItems - lineLength / 2)
  }

  return positions
}

function shuffle<Item>(items: Item[]): Item[] {
  const shuffled = [...items]

  for (let index = shuffled.length - 1; index > 0; index--) {
    const otherIndex = Math.floor(Math.random() * (index + 1))
    const item = shuffled[index]
    shuffled[index] = shuffled[otherIndex]
    shuffled[otherIndex] = item
  }

  return shuffled
}

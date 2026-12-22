import { createStraightEdge, createTabEdge } from './create-edge.ts'
import type { Point } from '../point.ts'
import type { PuzzleGrid } from './puzzle-grid.ts'
import { createRandom } from './random.ts'

const RANDOM_SEED = 1

export interface Piece {
  index: number
  column: number
  row: number
  outline: Point[]
}

export function createPieces(
  imageWidth: number,
  imageHeight: number,
  { columns, rows }: PuzzleGrid,
): Piece[] {
  const pieceWidth = imageWidth / columns
  const pieceHeight = imageHeight / rows
  const shortestSide = Math.min(pieceWidth, pieceHeight)
  const random = createRandom(RANDOM_SEED)

  function cornerAt(column: number, row: number): Point {
    return { x: column * pieceWidth, y: row * pieceHeight }
  }

  function createEdge(start: Point, end: Point, isBorder: boolean): Point[] {
    return isBorder
      ? createStraightEdge(start, end)
      : createTabEdge(start, end, shortestSide, random)
  }

  const horizontalEdges = createGrid(columns, rows + 1, (column, row) => {
    const isBorder = row === 0 || row === rows
    const start = cornerAt(column, row)
    const end = cornerAt(column + 1, row)
    return createEdge(start, end, isBorder)
  })

  const verticalEdges = createGrid(columns + 1, rows, (column, row) => {
    const isBorder = column === 0 || column === columns
    const start = cornerAt(column, row)
    const end = cornerAt(column, row + 1)
    return createEdge(start, end, isBorder)
  })

  // Neighbouring pieces share the same edge, which is why they always fit together.
  const pieces = createGrid(columns, rows, (column, row): Piece => {
    const outline = joinEdges([
      horizontalEdges[row][column],
      verticalEdges[row][column + 1],
      horizontalEdges[row + 1][column].toReversed(),
      verticalEdges[row][column].toReversed(),
    ])

    return { index: row * columns + column, column, row, outline }
  })

  return pieces.flat()
}

function createGrid<Item>(
  columns: number,
  rows: number,
  createItem: (column: number, row: number) => Item,
): Item[][] {
  const grid: Item[][] = []

  for (let row = 0; row < rows; row++) {
    const items: Item[] = []

    for (let column = 0; column < columns; column++) {
      items.push(createItem(column, row))
    }

    grid.push(items)
  }

  return grid
}

function joinEdges(edges: Point[][]): Point[] {
  const edgesWithoutLastPoint = edges.map((edge) => edge.slice(0, -1))

  return edgesWithoutLastPoint.flat()
}

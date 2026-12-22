const MAX_PIECE_COUNT = 10_000

export interface PuzzleGrid {
  columns: number
  rows: number
}

export function checkGrid({ columns, rows }: PuzzleGrid): void {
  const isWholeGrid = Number.isInteger(columns) && Number.isInteger(rows)

  if (!isWholeGrid || columns < 1 || rows < 1) {
    throw new Error('Columns and rows must be whole numbers of at least 1')
  }

  if (columns * rows > MAX_PIECE_COUNT) {
    throw new Error(`A puzzle can have at most ${MAX_PIECE_COUNT} pieces`)
  }
}

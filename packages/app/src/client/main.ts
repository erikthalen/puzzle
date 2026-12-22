import { initPuzzle, type PuzzleGrid } from 'core'
import { enableAutoSave, restoreSavedGame } from './auto-save.ts'
import { enableControls } from './controls.ts'

const IMAGE_URL = 'public/map-large.avif'
const PUZZLE_GRID: PuzzleGrid = { columns: 10, rows: 8 }

const canvas = document.querySelector<HTMLCanvasElement>('#canvas')!
const errorMessage = document.querySelector<HTMLParagraphElement>('#message')!

try {
  const image = await loadImage(IMAGE_URL)
  const puzzle = await initPuzzle(canvas, image, PUZZLE_GRID)

  restoreSavedGame(puzzle)
  enableAutoSave(puzzle)
  enableControls(puzzle, canvas)
} catch (error) {
  console.error(error)
  errorMessage.textContent = String(error)
}

async function loadImage(url: string): Promise<ImageBitmap> {
  const imageElement = new Image()
  imageElement.src = url
  await imageElement.decode()

  return createImageBitmap(imageElement)
}

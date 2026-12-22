import { initPuzzle, type PuzzleGrid } from 'core'
import { enableAutoSave, restoreSavedGame } from './auto-save.ts'
import { enableControls } from './controls.ts'
import { showError } from './error-toast.ts'

const IMAGE_URL = 'public/map-large.avif'
const PUZZLE_GRID: PuzzleGrid = { columns: 10, rows: 8 }

const canvas = document.querySelector<HTMLCanvasElement>('#canvas')!
const loadingSpinner = document.querySelector<HTMLElement>('#loading')!

try {
  const image = await loadImage(IMAGE_URL)
  const puzzle = await initPuzzle(canvas, image, PUZZLE_GRID)

  restoreSavedGame(puzzle)
  enableAutoSave(puzzle)
  enableControls(puzzle)
} catch (error) {
  showError(error)
} finally {
  loadingSpinner.remove()
}

async function loadImage(url: string): Promise<ImageBitmap> {
  const imageElement = new Image()
  imageElement.src = url
  await imageElement.decode()

  return createImageBitmap(imageElement)
}

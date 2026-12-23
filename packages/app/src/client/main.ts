import { initPuzzle, type PuzzleGrid } from 'core'
import { enableAutoSave, restoreSavedGame } from './auto-save.ts'
import { enableControls } from './controls.ts'
import { showError } from './error-toast.ts'
import { loadImage } from './load-image.ts'
import { hideLoadingSpinner, stopLoading } from './loading.ts'
import { getSavedPicture } from './saved-picture.ts'

const PUZZLE_GRID: PuzzleGrid = { columns: 10, rows: 8 }

const canvas = document.querySelector<HTMLCanvasElement>('#canvas')!

try {
  const picture = getSavedPicture()
  const image = await loadImage(picture.url)
  const puzzle = await initPuzzle(canvas, image, PUZZLE_GRID)
  image.close()

  restoreSavedGame(puzzle)
  enableAutoSave(puzzle)
  enableControls(puzzle, picture)
  stopLoading()
} catch (error) {
  hideLoadingSpinner()
  showError(error)
}

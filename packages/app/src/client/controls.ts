import type { Puzzle, PuzzleGrid } from 'core'
import { findPicture, type Picture } from '../pictures.ts'
import { onDialogConfirm } from './confirm-dialog.ts'
import { hideError, showError } from './error-toast.ts'
import { loadImage } from './load-image.ts'
import { startLoading, stopLoading } from './loading.ts'
import { removeFocus } from './remove-focus.ts'
import { savePicture } from './saved-picture.ts'

export function enableControls(puzzle: Puzzle, initialPicture: Picture): void {
  const controls = document.querySelector<HTMLElement>('#controls')!
  const newPuzzleDialog =
    controls.querySelector<HTMLDialogElement>('#new-puzzle-dialog')!
  const newPuzzleForm =
    controls.querySelector<HTMLFormElement>('#new-puzzle-form')!

  const pictureSelect = findControl<HTMLSelectElement>(controls, 'picture')
  const columnsInput = findControl<HTMLInputElement>(controls, 'columns')
  const rowsInput = findControl<HTMLInputElement>(controls, 'rows')
  const pieceCount = findControl<HTMLOutputElement>(controls, 'pieceCount')
  const centerButton = findControl<HTMLButtonElement>(controls, 'centerCamera')
  const completedDialog =
    controls.querySelector<HTMLDialogElement>('#completed-dialog')!
  const completedPieceCount = findControl<HTMLOutputElement>(
    controls,
    'completedPieceCount',
  )

  let currentPicture = initialPicture

  function showPieceCount() {
    const count = columnsInput.valueAsNumber * rowsInput.valueAsNumber
    pieceCount.textContent = Number.isNaN(count) ? '' : `${count} pieces`
  }

  function showCurrentGame() {
    pictureSelect.value = currentPicture.id

    const { columns, rows } = puzzle.getGrid()
    columnsInput.valueAsNumber = columns
    rowsInput.valueAsNumber = rows
    showPieceCount()
  }

  async function runAction(action: () => void | Promise<void>) {
    hideError()

    try {
      await action()
    } catch (error) {
      showError(error)
    }

    // Otherwise pressing space to pan would press the focused button again.
    removeFocus()
  }

  async function startNewGame() {
    const picture = findPicture(pictureSelect.value)
    const grid = {
      columns: columnsInput.valueAsNumber,
      rows: rowsInput.valueAsNumber,
    }

    startLoading()

    try {
      if (picture === currentPicture) {
        await puzzle.startNewGame(grid)
      } else {
        await startNewGameWithPicture(picture, grid)
      }
    } finally {
      stopLoading()
      showCurrentGame()
    }
  }

  async function startNewGameWithPicture(picture: Picture, grid: PuzzleGrid) {
    const image = await loadImage(picture.url)
    await puzzle.startNewGame(grid, image)
    image.close()

    currentPicture = picture
    savePicture(picture)
  }

  function showCompletedDialog() {
    const { columns, rows } = puzzle.getGrid()
    completedPieceCount.textContent = String(columns * rows)
    completedDialog.showModal()
  }

  newPuzzleForm.addEventListener('input', showPieceCount)
  onDialogConfirm(newPuzzleDialog, () => runAction(startNewGame))
  newPuzzleDialog.addEventListener('close', showCurrentGame)
  centerButton.addEventListener('click', () => runAction(puzzle.centerCamera))
  onDialogConfirm(completedDialog, () => newPuzzleDialog.showModal())
  puzzle.onComplete(showCompletedDialog)

  showCurrentGame()
}

function findControl<Control extends HTMLElement>(
  controls: HTMLElement,
  name: string,
): Control {
  return controls.querySelector<Control>(`[name='${name}']`)!
}

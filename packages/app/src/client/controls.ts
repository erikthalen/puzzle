import type { Puzzle } from 'core'
import { onDialogConfirm } from './confirm-dialog.ts'
import { hideError, showError } from './error-toast.ts'
import { removeFocus } from './remove-focus.ts'

export function enableControls(puzzle: Puzzle): void {
  const controls = document.querySelector<HTMLElement>('#controls')!
  const toolbar = controls.querySelector<HTMLFieldSetElement>('#toolbar')!
  const newPuzzleDialog =
    controls.querySelector<HTMLDialogElement>('#new-puzzle-dialog')!
  const newPuzzleForm =
    controls.querySelector<HTMLFormElement>('#new-puzzle-form')!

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

  function showPieceCount() {
    const count = columnsInput.valueAsNumber * rowsInput.valueAsNumber
    pieceCount.textContent = Number.isNaN(count) ? '' : `${count} pieces`
  }

  function showCurrentGrid() {
    const { columns, rows } = puzzle.getGrid()
    columnsInput.valueAsNumber = columns
    rowsInput.valueAsNumber = rows
    showPieceCount()
  }

  function runAction(action: () => void) {
    hideError()

    try {
      action()
    } catch (error) {
      showError(error)
    }

    // Otherwise pressing space to pan would press the focused button again.
    removeFocus()
  }

  function startNewGame() {
    puzzle.startNewGame({
      columns: columnsInput.valueAsNumber,
      rows: rowsInput.valueAsNumber,
    })
  }

  function showCompletedDialog() {
    const { columns, rows } = puzzle.getGrid()
    completedPieceCount.textContent = String(columns * rows)
    completedDialog.showModal()
  }

  newPuzzleForm.addEventListener('input', showPieceCount)
  onDialogConfirm(newPuzzleDialog, () => runAction(startNewGame))
  newPuzzleDialog.addEventListener('close', showCurrentGrid)
  centerButton.addEventListener('click', () => runAction(puzzle.centerCamera))
  onDialogConfirm(completedDialog, () => newPuzzleDialog.showModal())
  puzzle.onComplete(showCompletedDialog)

  showCurrentGrid()
  toolbar.disabled = false
}

function findControl<Control extends HTMLElement>(
  controls: HTMLElement,
  name: string,
): Control {
  return controls.querySelector<Control>(`[name='${name}']`)!
}

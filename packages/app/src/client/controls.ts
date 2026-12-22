import type { Puzzle, SavedGame } from 'core'

const EXPORT_FILE_NAME = 'puzzle.json'

export function enableControls(
  puzzle: Puzzle,
  canvas: HTMLCanvasElement,
): void {
  const form = document.querySelector<HTMLFormElement>('#debug')!
  const errorMessage = document.querySelector<HTMLParagraphElement>('#message')!

  const columnsInput = findControl<HTMLInputElement>(form, 'columns')
  const rowsInput = findControl<HTMLInputElement>(form, 'rows')
  const pieceCount = findControl<HTMLOutputElement>(form, 'pieceCount')
  const newPuzzleButton = findControl<HTMLButtonElement>(form, 'newPuzzle')
  const exportButton = findControl<HTMLButtonElement>(form, 'exportGame')
  const importButton = findControl<HTMLButtonElement>(form, 'importGame')
  const fileInput = findControl<HTMLInputElement>(form, 'gameFile')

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

  async function runAction(action: () => void | Promise<void>) {
    errorMessage.textContent = ''

    try {
      await action()
    } catch (error) {
      console.error(error)
      errorMessage.textContent =
        error instanceof Error ? error.message : String(error)
    }

    // Otherwise pressing space to pan would press the focused button again.
    canvas.focus()
  }

  function startNewGame() {
    puzzle.startNewGame({
      columns: columnsInput.valueAsNumber,
      rows: rowsInput.valueAsNumber,
    })
  }

  function exportGame() {
    downloadGame(puzzle.exportGame())
  }

  async function importGame() {
    const [file] = fileInput.files ?? []
    if (!file) {
      return
    }

    // Clearing the input makes it possible to choose the same file again.
    fileInput.value = ''
    puzzle.importGame(await readGame(file))
    showCurrentGrid()
  }

  form.addEventListener('input', showPieceCount)
  form.addEventListener('submit', (event) => {
    event.preventDefault()
    runAction(startNewGame)
  })
  exportButton.addEventListener('click', () => runAction(exportGame))
  importButton.addEventListener('click', () => fileInput.click())
  fileInput.addEventListener('change', () => runAction(importGame))

  canvas.tabIndex = -1
  canvas.style.outline = 'none'

  const lockedControls = [
    columnsInput,
    rowsInput,
    newPuzzleButton,
    exportButton,
    importButton,
  ]
  for (const control of lockedControls) {
    control.disabled = false
  }

  showCurrentGrid()
}

function findControl<Control extends HTMLElement>(
  form: HTMLFormElement,
  name: string,
): Control {
  return form.querySelector<Control>(`[name='${name}']`)!
}

async function readGame(file: File): Promise<unknown> {
  const text = await file.text()

  try {
    return JSON.parse(text)
  } catch {
    throw new Error('This file is not a saved game')
  }
}

function downloadGame(savedGame: SavedGame): void {
  const file = new Blob([JSON.stringify(savedGame)], {
    type: 'application/json',
  })
  const link = document.createElement('a')

  link.href = URL.createObjectURL(file)
  link.download = EXPORT_FILE_NAME
  link.click()

  URL.revokeObjectURL(link.href)
}

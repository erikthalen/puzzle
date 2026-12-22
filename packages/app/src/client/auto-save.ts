import type { Puzzle } from 'core'

const STORAGE_KEY = 'puzzle:saved-game'

export function restoreSavedGame(puzzle: Puzzle): void {
  try {
    const savedGame = localStorage.getItem(STORAGE_KEY)

    if (savedGame) {
      puzzle.importGame(JSON.parse(savedGame))
    }
  } catch (error) {
    console.warn('Could not restore the saved game', error)
  }
}

export function enableAutoSave(puzzle: Puzzle): void {
  puzzle.onGameChange(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(puzzle.exportGame()))
    } catch (error) {
      console.warn('Could not save the game', error)
    }
  })
}

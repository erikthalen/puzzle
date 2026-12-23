import { calculateCamera, convertToImagePoint } from './camera.ts'
import { connectToGpu } from './connect-to-gpu.ts'
import { createEvent, type Listener } from './create-event.ts'
import { createRenderer } from './create-renderer.ts'
import { createGame, type Game } from './game/create-game.ts'
import { enablePieceDragging } from './game/enable-piece-dragging.ts'
import { createGameState, type GameState } from './game/game-state.ts'
import {
  checkSavedGame,
  restoreGameState,
  saveGame,
  type SavedGame,
} from './game/saved-game.ts'
import { observeSize } from './observe-size.ts'
import { enablePanZoom } from './pan-zoom/enable-pan-zoom.ts'
import type { View } from './pan-zoom/view.ts'
import { createPieceMesh } from './pieces/create-piece-mesh.ts'
import { createPieces } from './pieces/create-pieces.ts'
import { checkGrid, type PuzzleGrid } from './pieces/puzzle-grid.ts'
import { scramblePieces } from './pieces/scramble-pieces.ts'
import type { Point } from './point.ts'
import type { Size } from './size.ts'

// How close pieces must be to connect, compared to the shortest side of a piece.
const CONNECT_DISTANCE = 0.1

export interface Puzzle {
  // Keeps the current image when no new image is given.
  startNewGame: (grid: PuzzleGrid, newImage?: ImageBitmap) => Promise<void>
  exportGame: () => SavedGame
  importGame: (savedGame: unknown) => void
  getGrid: () => PuzzleGrid
  centerCamera: () => void
  onGameChange: (listener: Listener) => void
  onComplete: (listener: Listener) => void
}

interface CurrentGame {
  grid: PuzzleGrid
  layoutSize: Size
  state: GameState
  game: Game
}

export async function initPuzzle(
  canvas: HTMLCanvasElement,
  image: ImageBitmap,
  initialGrid: PuzzleGrid,
): Promise<Puzzle> {
  const gpu = await connectToGpu(canvas)
  const renderer = await createRenderer(gpu, image)

  const gameChange = createEvent()
  const completion = createEvent()

  let imageSize: Size = { width: image.width, height: image.height }
  let current = createCurrentGame(initialGrid)
  let currentView: View = { panX: 0, panY: 0, zoom: 1 }
  let isDrawScheduled = false

  function createCurrentGame(
    grid: PuzzleGrid,
    savedGame?: SavedGame,
  ): CurrentGame {
    checkGrid(grid)

    const pieces = createPieces(imageSize.width, imageSize.height, grid)
    const scrambled = scramblePieces(pieces, imageSize, grid)
    const state = savedGame
      ? restoreGameState(savedGame, pieces, imageSize)
      : createGameState(pieces, scrambled.offsets)

    const shortestSide = Math.min(
      imageSize.width / grid.columns,
      imageSize.height / grid.rows,
    )
    const connectDistance = shortestSide * CONNECT_DISTANCE
    const game = createGame(state, connectDistance, {
      onChange: drawOnNextFrame,
      onMoveEnd: gameChange.notify,
      onComplete: completion.notify,
    })

    renderer.setMesh(createPieceMesh(pieces))

    return { grid: { ...grid }, layoutSize: scrambled.size, state, game }
  }

  function draw() {
    const { layoutSize, state } = current
    const camera = calculateCamera(canvas, imageSize, layoutSize, currentView)
    renderer.draw(state, camera)
  }

  function drawOnNextFrame() {
    if (isDrawScheduled) {
      return
    }

    isDrawScheduled = true
    requestAnimationFrame(() => {
      isDrawScheduled = false
      draw()
    })
  }

  function toImagePoint(point: Point): Point {
    const { layoutSize } = current
    return convertToImagePoint(
      point,
      canvas,
      imageSize,
      layoutSize,
      currentView,
    )
  }

  observeSize(canvas, (width, height) => {
    canvas.width = width
    canvas.height = height
    renderer.resize(width, height)
    draw()
  })

  // Panning is enabled first, so that it can claim a drag before the pieces do.
  const panZoom = enablePanZoom(canvas, {
    canPanWithOneFingerFrom: (point) =>
      !current.game.hasPieceAt(toImagePoint(point)),
    onViewChange: (view) => {
      currentView = view
      drawOnNextFrame()
    },
  })

  enablePieceDragging(canvas, {
    onGrab: (point) => current.game.grabPieceAt(toImagePoint(point)),
    onDrag: (point) => current.game.dragTo(toImagePoint(point)),
    onDrop: () => current.game.drop(),
  })

  async function startNewGame(grid: PuzzleGrid, newImage?: ImageBitmap) {
    checkGrid(grid)

    if (newImage) {
      await renderer.setImage(newImage)
      imageSize = { width: newImage.width, height: newImage.height }
    }

    current = createCurrentGame(grid)
    panZoom.resetView()
    gameChange.notify()
  }

  function exportGame(): SavedGame {
    current.game.finishSliding()
    return saveGame(current.state, current.grid, imageSize)
  }

  function importGame(value: unknown) {
    const savedGame = checkSavedGame(value)
    current = createCurrentGame(savedGame.grid, savedGame)
    panZoom.resetView()
    gameChange.notify()
  }

  function getGrid(): PuzzleGrid {
    return { ...current.grid }
  }

  return {
    startNewGame,
    exportGame,
    importGame,
    getGrid,
    centerCamera: panZoom.resetView,
    onGameChange: gameChange.listen,
    onComplete: completion.listen,
  }
}

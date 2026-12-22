import earcut from 'earcut'
import type { Point } from '../point.ts'
import type { Piece } from './create-pieces.ts'
import { findBorderDirections } from './find-border-directions.ts'

const NO_DIRECTION: Point = { x: 0, y: 0 }

export interface TriangleRange {
  firstIndex: number
  indexCount: number
}

export interface PieceMesh {
  vertexPositions: Float32Array<ArrayBuffer>
  vertexBorderDirections: Float32Array<ArrayBuffer>
  vertexPieceIndices: Uint32Array<ArrayBuffer>
  triangleIndices: Uint32Array<ArrayBuffer>
  triangleRanges: TriangleRange[]
}

export function createPieceMesh(pieces: Piece[]): PieceMesh {
  const vertexPositions: number[] = []
  const vertexBorderDirections: number[] = []
  const vertexPieceIndices: number[] = []
  const triangleIndices: number[] = []
  const triangleRanges: TriangleRange[] = []

  function addVertex(piece: Piece, position: Point, borderDirection: Point) {
    vertexPositions.push(position.x, position.y)
    vertexBorderDirections.push(borderDirection.x, borderDirection.y)
    vertexPieceIndices.push(piece.index)
  }

  // The GPU can only draw triangles, so every outline is cut into triangles by earcut.
  function addSurface(piece: Piece) {
    const firstVertex = vertexPieceIndices.length

    for (const point of piece.outline) {
      addVertex(piece, point, NO_DIRECTION)
    }

    const outlineCoordinates = piece.outline.flatMap(({ x, y }) => [x, y])

    for (const outlineIndex of earcut(outlineCoordinates)) {
      triangleIndices.push(firstVertex + outlineIndex)
    }
  }

  // Every point gets two vertices in the same place. The shader pushes one out and one in.
  function addBorder(piece: Piece) {
    const firstVertex = vertexPieceIndices.length
    const borderVertexCount = piece.outline.length * 2
    const directions = findBorderDirections(piece.outline)

    piece.outline.forEach((point, index) => {
      const outwards = directions[index]
      const inwards = { x: -outwards.x, y: -outwards.y }

      addVertex(piece, point, outwards)
      addVertex(piece, point, inwards)
    })

    for (let index = 0; index < borderVertexCount; index += 2) {
      const outer = firstVertex + index
      const inner = outer + 1
      const nextOuter = firstVertex + ((index + 2) % borderVertexCount)
      const nextInner = nextOuter + 1

      triangleIndices.push(outer, inner, nextOuter)
      triangleIndices.push(nextOuter, inner, nextInner)
    }
  }

  for (const piece of pieces) {
    const firstIndex = triangleIndices.length

    addSurface(piece)
    addBorder(piece)

    triangleRanges.push({
      firstIndex,
      indexCount: triangleIndices.length - firstIndex,
    })
  }

  return {
    vertexPositions: new Float32Array(vertexPositions),
    vertexBorderDirections: new Float32Array(vertexBorderDirections),
    vertexPieceIndices: new Uint32Array(vertexPieceIndices),
    triangleIndices: new Uint32Array(triangleIndices),
    triangleRanges,
  }
}

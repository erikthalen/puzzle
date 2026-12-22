import { createBuffer } from '../create-buffer.ts'
import type { PieceMesh, TriangleRange } from './create-piece-mesh.ts'

export interface PieceBuffers {
  positions: GPUBuffer
  pieceIndices: GPUBuffer
  borderDirections: GPUBuffer
  triangles: GPUBuffer
  pieceOffsets: GPUBuffer
  triangleRanges: TriangleRange[]
  pieceCount: number
}

export function createPieceBuffers(
  device: GPUDevice,
  mesh: PieceMesh,
): PieceBuffers {
  const { VERTEX, INDEX, STORAGE } = GPUBufferUsage
  const pieceCount = mesh.triangleRanges.length
  const emptyOffsets = new Float32Array(pieceCount * 2)

  return {
    positions: createBuffer(device, mesh.vertexPositions, VERTEX),
    pieceIndices: createBuffer(device, mesh.vertexPieceIndices, VERTEX),
    borderDirections: createBuffer(device, mesh.vertexBorderDirections, VERTEX),
    triangles: createBuffer(device, mesh.triangleIndices, INDEX),
    pieceOffsets: createBuffer(device, emptyOffsets, STORAGE),
    triangleRanges: mesh.triangleRanges,
    pieceCount,
  }
}

export function destroyPieceBuffers(buffers: PieceBuffers): void {
  buffers.positions.destroy()
  buffers.pieceIndices.destroy()
  buffers.borderDirections.destroy()
  buffers.triangles.destroy()
  buffers.pieceOffsets.destroy()
}

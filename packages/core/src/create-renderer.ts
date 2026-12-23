import { CAMERA_BYTE_SIZE } from './camera.ts'
import type { GpuConnection } from './connect-to-gpu.ts'
import { createImageTexture } from './create-image-texture.ts'
import type { GameState } from './game/game-state.ts'
import {
  createPieceBuffers,
  destroyPieceBuffers,
  type PieceBuffers,
} from './pieces/create-piece-buffers.ts'
import type { PieceMesh } from './pieces/create-piece-mesh.ts'
import { createPiecePipeline } from './pieces/create-piece-pipeline.ts'

// Checking several samples in every pixel gives the pieces smooth edges.
const SAMPLES_PER_PIXEL = 4
const BACKGROUND_COLOR = { r: 1, g: 1, b: 1, a: 1 }

export interface Renderer {
  setImage: (image: ImageBitmap) => Promise<void>
  setMesh: (mesh: PieceMesh) => void
  resize: (width: number, height: number) => void
  draw: (state: GameState, camera: Float32Array<ArrayBuffer>) => void
}

export async function createRenderer(
  { device, canvasContext, canvasFormat }: GpuConnection,
  image: ImageBitmap,
): Promise<Renderer> {
  const cameraBuffer = device.createBuffer({
    size: CAMERA_BYTE_SIZE,
    usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
  })

  let imageTexture = await createImageTexture(device, image)
  const imageSampler = device.createSampler({
    magFilter: 'linear',
    minFilter: 'linear',
    mipmapFilter: 'linear',
  })

  const pipeline = await createPiecePipeline(
    device,
    canvasFormat,
    SAMPLES_PER_PIXEL,
  )

  let pieceBuffers: PieceBuffers | undefined
  let bindGroup: GPUBindGroup | undefined
  let multisampleTexture: GPUTexture | undefined

  function resize(width: number, height: number) {
    multisampleTexture?.destroy()
    multisampleTexture = device.createTexture({
      size: { width, height },
      format: canvasFormat,
      sampleCount: SAMPLES_PER_PIXEL,
      usage: GPUTextureUsage.RENDER_ATTACHMENT,
    })
  }

  async function setImage(newImage: ImageBitmap) {
    const newImageTexture = await createImageTexture(device, newImage)

    imageTexture.destroy()
    imageTexture = newImageTexture
    updateBindGroup()
  }

  function setMesh(mesh: PieceMesh) {
    if (pieceBuffers) {
      destroyPieceBuffers(pieceBuffers)
    }

    pieceBuffers = createPieceBuffers(device, mesh)
    updateBindGroup()
  }

  function updateBindGroup() {
    if (!pieceBuffers) {
      return
    }

    bindGroup = device.createBindGroup({
      layout: pipeline.getBindGroupLayout(0),
      entries: [
        { binding: 0, resource: { buffer: cameraBuffer } },
        { binding: 1, resource: { buffer: pieceBuffers.pieceOffsets } },
        { binding: 2, resource: imageTexture.createView() },
        { binding: 3, resource: imageSampler },
      ],
    })
  }

  function draw(state: GameState, camera: Float32Array<ArrayBuffer>) {
    if (!multisampleTexture || !pieceBuffers) {
      return
    }

    const pieceOffsets = collectPieceOffsets(state, pieceBuffers.pieceCount)
    device.queue.writeBuffer(pieceBuffers.pieceOffsets, 0, pieceOffsets)
    device.queue.writeBuffer(cameraBuffer, 0, camera)

    const commandEncoder = device.createCommandEncoder()
    const renderPass = commandEncoder.beginRenderPass({
      colorAttachments: [
        {
          view: multisampleTexture.createView(),
          resolveTarget: canvasContext.getCurrentTexture().createView(),
          clearValue: BACKGROUND_COLOR,
          loadOp: 'clear',
          storeOp: 'discard',
        },
      ],
    })

    renderPass.setPipeline(pipeline)
    renderPass.setBindGroup(0, bindGroup)
    renderPass.setVertexBuffer(0, pieceBuffers.positions)
    renderPass.setVertexBuffer(1, pieceBuffers.pieceIndices)
    renderPass.setVertexBuffer(2, pieceBuffers.borderDirections)
    renderPass.setIndexBuffer(pieceBuffers.triangles, 'uint32')

    // Later pieces are painted over earlier ones, so the groups are drawn from bottom to top.
    for (const group of state.groups) {
      for (const piece of group.pieces) {
        const { firstIndex, indexCount } =
          pieceBuffers.triangleRanges[piece.index]
        const instanceCount = 1
        renderPass.drawIndexed(indexCount, instanceCount, firstIndex)
      }
    }

    renderPass.end()

    const commandBuffer = commandEncoder.finish()
    device.queue.submit([commandBuffer])
  }

  return { setImage, setMesh, resize, draw }
}

function collectPieceOffsets(state: GameState, pieceCount: number) {
  const pieceOffsets = new Float32Array(pieceCount * 2)

  for (const group of state.groups) {
    for (const piece of group.pieces) {
      pieceOffsets[piece.index * 2] = group.offset.x
      pieceOffsets[piece.index * 2 + 1] = group.offset.y
    }
  }

  return pieceOffsets
}

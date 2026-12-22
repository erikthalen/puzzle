import { pieceShaderCode } from './piece-shader.ts'

const BYTES_PER_NUMBER = 4

export async function createPiecePipeline(
  device: GPUDevice,
  canvasFormat: GPUTextureFormat,
  samplesPerPixel: number,
): Promise<GPURenderPipeline> {
  const shaderModule = device.createShaderModule({ code: pieceShaderCode })

  const positionLayout: GPUVertexBufferLayout = {
    arrayStride: 2 * BYTES_PER_NUMBER,
    attributes: [{ shaderLocation: 0, offset: 0, format: 'float32x2' }],
  }

  const pieceIndexLayout: GPUVertexBufferLayout = {
    arrayStride: BYTES_PER_NUMBER,
    attributes: [{ shaderLocation: 1, offset: 0, format: 'uint32' }],
  }

  const borderDirectionLayout: GPUVertexBufferLayout = {
    arrayStride: 2 * BYTES_PER_NUMBER,
    attributes: [{ shaderLocation: 2, offset: 0, format: 'float32x2' }],
  }

  return device.createRenderPipelineAsync({
    layout: 'auto',
    vertex: {
      module: shaderModule,
      entryPoint: 'vertexMain',
      buffers: [positionLayout, pieceIndexLayout, borderDirectionLayout],
    },
    fragment: {
      module: shaderModule,
      entryPoint: 'fragmentMain',
      targets: [{ format: canvasFormat }],
    },
    primitive: {
      topology: 'triangle-list',
    },
    multisample: {
      count: samplesPerPixel,
    },
  })
}

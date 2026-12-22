export interface GpuConnection {
  device: GPUDevice
  canvasContext: GPUCanvasContext
  canvasFormat: GPUTextureFormat
}

export async function connectToGpu(
  canvas: HTMLCanvasElement,
): Promise<GpuConnection> {
  if (!navigator.gpu) {
    throw new Error('This browser does not support WebGPU')
  }

  const adapter = await navigator.gpu.requestAdapter()
  if (!adapter) {
    throw new Error('No suitable GPU was found')
  }

  const canvasContext = canvas.getContext('webgpu')
  if (!canvasContext) {
    throw new Error('Could not get a WebGPU context from the canvas')
  }

  const device = await adapter.requestDevice({
    requiredLimits: {
      maxTextureDimension2D: adapter.limits.maxTextureDimension2D,
    },
  })
  const canvasFormat = navigator.gpu.getPreferredCanvasFormat()

  canvasContext.configure({
    device: device,
    format: canvasFormat,
  })

  return { device, canvasContext, canvasFormat }
}

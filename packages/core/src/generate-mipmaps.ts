import { mipmapShaderCode } from './mipmap-shader.ts'

const RECTANGLE_VERTEX_COUNT = 4

export function countMipmapLevels(width: number, height: number): number {
  const longestSide = Math.max(width, height)
  const timesItCanBeHalved = Math.floor(Math.log2(longestSide))

  return timesItCanBeHalved + 1
}

// Mipmaps are smaller copies of a texture. They keep it smooth when it is drawn small.
export function generateMipmaps(device: GPUDevice, texture: GPUTexture): void {
  const shaderModule = device.createShaderModule({ code: mipmapShaderCode })

  const pipeline = device.createRenderPipeline({
    layout: 'auto',
    vertex: {
      module: shaderModule,
      entryPoint: 'vertexMain',
    },
    fragment: {
      module: shaderModule,
      entryPoint: 'fragmentMain',
      targets: [{ format: texture.format }],
    },
    primitive: {
      topology: 'triangle-strip',
    },
  })

  const smoothSampler = device.createSampler({ minFilter: 'linear' })
  const commandEncoder = device.createCommandEncoder()

  for (let level = 1; level < texture.mipLevelCount; level++) {
    const largerImage = texture.createView({
      baseMipLevel: level - 1,
      mipLevelCount: 1,
    })
    const smallerImage = texture.createView({
      baseMipLevel: level,
      mipLevelCount: 1,
    })

    const bindGroup = device.createBindGroup({
      layout: pipeline.getBindGroupLayout(0),
      entries: [
        { binding: 0, resource: largerImage },
        { binding: 1, resource: smoothSampler },
      ],
    })

    const renderPass = commandEncoder.beginRenderPass({
      colorAttachments: [
        {
          view: smallerImage,
          loadOp: 'clear',
          storeOp: 'store',
        },
      ],
    })

    renderPass.setPipeline(pipeline)
    renderPass.setBindGroup(0, bindGroup)
    renderPass.draw(RECTANGLE_VERTEX_COUNT)
    renderPass.end()
  }

  const commandBuffer = commandEncoder.finish()
  device.queue.submit([commandBuffer])
}

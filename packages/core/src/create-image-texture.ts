import { countMipmapLevels, generateMipmaps } from './generate-mipmaps.ts'

export async function createImageTexture(
  device: GPUDevice,
  originalImage: ImageBitmap,
): Promise<GPUTexture> {
  const image = await shrinkToFitGpu(device, originalImage)
  const imageSize = { width: image.width, height: image.height }

  const texture = device.createTexture({
    size: imageSize,
    format: 'rgba8unorm',
    mipLevelCount: countMipmapLevels(image.width, image.height),
    usage:
      GPUTextureUsage.TEXTURE_BINDING |
      GPUTextureUsage.COPY_DST |
      GPUTextureUsage.RENDER_ATTACHMENT,
  })

  device.queue.copyExternalImageToTexture(
    { source: image },
    { texture: texture },
    imageSize,
  )

  generateMipmaps(device, texture)

  return texture
}

async function shrinkToFitGpu(
  device: GPUDevice,
  image: ImageBitmap,
): Promise<ImageBitmap> {
  const longestSide = Math.max(image.width, image.height)
  const longestAllowedSide = device.limits.maxTextureDimension2D

  if (longestSide <= longestAllowedSide) {
    return image
  }

  const shrinkFactor = longestAllowedSide / longestSide

  return createImageBitmap(image, {
    resizeWidth: Math.floor(image.width * shrinkFactor),
    resizeHeight: Math.floor(image.height * shrinkFactor),
    resizeQuality: 'high',
  })
}

import type { View } from './pan-zoom/view.ts'
import type { Point } from './point.ts'
import type { Size } from './size.ts'

const BORDER_WIDTH_IN_CSS_PIXELS = 1

const NUMBERS_IN_CAMERA = 8

export const CAMERA_BYTE_SIZE =
  NUMBERS_IN_CAMERA * Float32Array.BYTES_PER_ELEMENT

// Clip space is the GPU's coordinate system. It goes from -1 to 1, so the canvas is 2 units wide.
const CLIP_SPACE_SIZE = 2

export function calculateCamera(
  canvas: HTMLCanvasElement,
  imageSize: Size,
  layoutSize: Size,
  view: View,
) {
  const canvasWidth = canvas.clientWidth
  const canvasHeight = canvas.clientHeight

  const cssPixelsPerImagePixel = calculateImageScale(canvas, layoutSize, view)

  const clipUnitsPerCssPixelX = CLIP_SPACE_SIZE / canvasWidth
  // Y points down on a web page, but up in clip space.
  const clipUnitsPerCssPixelY = -CLIP_SPACE_SIZE / canvasHeight

  const scaleX = cssPixelsPerImagePixel * clipUnitsPerCssPixelX
  const scaleY = cssPixelsPerImagePixel * clipUnitsPerCssPixelY
  const offsetX = view.panX * clipUnitsPerCssPixelX
  const offsetY = view.panY * clipUnitsPerCssPixelY

  const borderWidth = BORDER_WIDTH_IN_CSS_PIXELS / cssPixelsPerImagePixel
  // The GPU requires the size of the camera to be a multiple of two numbers.
  const padding = 0

  return new Float32Array([
    imageSize.width,
    imageSize.height,
    scaleX,
    scaleY,
    offsetX,
    offsetY,
    borderWidth,
    padding,
  ])
}

export function convertToImagePoint(
  pointFromCenter: Point,
  canvas: HTMLCanvasElement,
  imageSize: Size,
  layoutSize: Size,
  view: View,
): Point {
  const cssPixelsPerImagePixel = calculateImageScale(canvas, layoutSize, view)

  return {
    x:
      imageSize.width / 2 +
      (pointFromCenter.x - view.panX) / cssPixelsPerImagePixel,
    y:
      imageSize.height / 2 +
      (pointFromCenter.y - view.panY) / cssPixelsPerImagePixel,
  }
}

function calculateImageScale(
  canvas: HTMLCanvasElement,
  layoutSize: Size,
  view: View,
): number {
  const fittingScale = Math.min(
    canvas.clientWidth / layoutSize.width,
    canvas.clientHeight / layoutSize.height,
  )

  return fittingScale * view.zoom
}

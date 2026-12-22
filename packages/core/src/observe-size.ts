type ResizeHandler = (width: number, height: number) => void

export function observeSize(
  canvas: HTMLCanvasElement,
  onResize: ResizeHandler,
): void {
  // Safari can only report the size in CSS pixels.
  const canMeasureDevicePixels =
    'devicePixelContentBoxSize' in ResizeObserverEntry.prototype

  const resizeObserver = new ResizeObserver((entries) => {
    for (const entry of entries) {
      const { width, height } = canMeasureDevicePixels
        ? readDevicePixelSize(entry)
        : estimateDevicePixelSize(entry)

      const isVisible = width > 0 && height > 0
      if (isVisible) {
        onResize(width, height)
      }
    }
  })

  resizeObserver.observe(canvas, {
    box: canMeasureDevicePixels ? 'device-pixel-content-box' : 'content-box',
  })
}

function readDevicePixelSize(entry: ResizeObserverEntry) {
  const [size] = entry.devicePixelContentBoxSize

  return {
    width: size.inlineSize,
    height: size.blockSize,
  }
}

function estimateDevicePixelSize(entry: ResizeObserverEntry) {
  const cssSize = entry.contentRect

  return {
    width: Math.round(cssSize.width * window.devicePixelRatio),
    height: Math.round(cssSize.height * window.devicePixelRatio),
  }
}

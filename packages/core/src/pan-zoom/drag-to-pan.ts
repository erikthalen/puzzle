const LEFT_MOUSE_BUTTON = 0
const MIDDLE_MOUSE_BUTTON = 1

type DragHandler = (deltaX: number, deltaY: number) => void

export function enableDragToPan(
  element: HTMLElement,
  signal: AbortSignal,
  onDrag: DragHandler,
): void {
  const originalCursor = element.style.cursor

  let isSpacePressed = false
  let isDragging = false
  let previousX = 0
  let previousY = 0

  function updateCursor() {
    if (isDragging) {
      element.style.cursor = 'grabbing'
    } else if (isSpacePressed) {
      element.style.cursor = 'grab'
    } else {
      element.style.cursor = originalCursor
    }
  }

  function handleKeyDown(event: KeyboardEvent) {
    if (event.code !== 'Space' || isInteractive(event.target)) {
      return
    }

    event.preventDefault()
    isSpacePressed = true
    updateCursor()
  }

  function handleKeyUp(event: KeyboardEvent) {
    if (event.code === 'Space') {
      releaseSpace()
    }
  }

  function releaseSpace() {
    isSpacePressed = false
    updateCursor()
  }

  function startDragging(event: PointerEvent) {
    const isSpaceDrag = isSpacePressed && event.button === LEFT_MOUSE_BUTTON
    const isMiddleDrag = event.button === MIDDLE_MOUSE_BUTTON

    if (!isSpaceDrag && !isMiddleDrag) {
      return
    }

    event.preventDefault()
    element.setPointerCapture(event.pointerId)

    isDragging = true
    previousX = event.clientX
    previousY = event.clientY
    updateCursor()
  }

  function drag(event: PointerEvent) {
    if (!isDragging) {
      return
    }

    onDrag(event.clientX - previousX, event.clientY - previousY)
    previousX = event.clientX
    previousY = event.clientY
  }

  function stopDragging() {
    isDragging = false
    updateCursor()
  }

  window.addEventListener('keydown', handleKeyDown, { signal })
  window.addEventListener('keyup', handleKeyUp, { signal })
  window.addEventListener('blur', releaseSpace, { signal })

  element.addEventListener('pointerdown', startDragging, { signal })
  element.addEventListener('pointermove', drag, { signal })
  element.addEventListener('lostpointercapture', stopDragging, { signal })

  signal.addEventListener('abort', () => {
    element.style.cursor = originalCursor
  })
}

function isInteractive(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) {
    return false
  }

  return (
    target.isContentEditable ||
    target.matches('input, textarea, select, button, a')
  )
}

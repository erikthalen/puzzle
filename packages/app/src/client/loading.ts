const canvas = document.querySelector<HTMLCanvasElement>('#canvas')!
const loadingSpinner = document.querySelector<HTMLElement>('#loading')!
const toolbar = document.querySelector<HTMLFieldSetElement>('#toolbar')!

export function startLoading(): void {
  loadingSpinner.hidden = false
  toolbar.disabled = true

  // The current puzzle should not be moved while it is about to be replaced.
  canvas.inert = true
}

export function stopLoading(): void {
  hideLoadingSpinner()
  toolbar.disabled = false
  canvas.inert = false
}

export function hideLoadingSpinner(): void {
  loadingSpinner.hidden = true
}

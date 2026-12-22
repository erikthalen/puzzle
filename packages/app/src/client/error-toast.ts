const toast = document.querySelector<HTMLElement>('#error-toast')!
const message = document.querySelector<HTMLElement>('#error-message')!

export function showError(error: unknown): void {
  console.error(error)
  message.textContent = error instanceof Error ? error.message : String(error)
  toast.showPopover()
}

export function hideError(): void {
  toast.hidePopover()
}

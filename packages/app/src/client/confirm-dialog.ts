import { removeFocus } from './remove-focus.ts'

export function onDialogConfirm(
  dialog: HTMLDialogElement,
  action: () => void,
): void {
  dialog.addEventListener('close', () => {
    const isConfirmed = dialog.returnValue === 'confirm'

    // The dialog keeps its last answer, even when it is closed with escape.
    dialog.returnValue = ''

    // Otherwise pressing space to pan would open the dialog again.
    removeFocus()

    if (isConfirmed) {
      action()
    }
  })
}

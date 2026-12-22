export type Listener = () => void

export interface PuzzleEvent {
  listen: (listener: Listener) => void
  notify: () => void
}

export function createEvent(): PuzzleEvent {
  const listeners: Listener[] = []

  function listen(listener: Listener) {
    listeners.push(listener)
  }

  function notify() {
    for (const listener of listeners) {
      listener()
    }
  }

  return { listen, notify }
}

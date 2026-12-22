import { html } from 'hono/html'

export const loadingSpinner = html`<span
  id="loading"
  role="status"
  aria-label="Loading the puzzle"
  aria-busy="true"
  style="color: var(--ui-neutral-400);"
></span>`

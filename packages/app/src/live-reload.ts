import { watch } from 'node:fs'
import { Hono } from 'hono'
import { html } from 'hono/html'
import { streamSSE, type SSEStreamingApi } from 'hono/streaming'

const RECONNECT_DELAY_IN_MS = 200
const FILE_CHANGE_DELAY_IN_MS = 50

export function createLiveReload(directoriesToWatch: URL[]): Hono {
  const connectedBrowsers = new Set<SSEStreamingApi>()
  let reloadTimer: NodeJS.Timeout | undefined

  function reloadBrowsers() {
    for (const browser of connectedBrowsers) {
      browser.writeSSE({ event: 'reload', data: '' })
    }
  }

  function scheduleReload() {
    clearTimeout(reloadTimer)
    reloadTimer = setTimeout(reloadBrowsers, FILE_CHANGE_DELAY_IN_MS)
  }

  for (const directory of directoriesToWatch) {
    watch(directory, { recursive: true }, scheduleReload)
  }

  const liveReload = new Hono()

  liveReload.get('/live-reload', (context) => {
    return streamSSE(context, async (browser) => {
      const disconnected = new Promise<void>((resolve) => {
        browser.onAbort(resolve)
      })

      connectedBrowsers.add(browser)
      await browser.writeSSE({
        event: 'connected',
        data: '',
        retry: RECONNECT_DELAY_IN_MS,
      })

      await disconnected
      connectedBrowsers.delete(browser)
    })
  })

  return liveReload
}

// Reconnecting means that the server has restarted, so its code has changed.
export const liveReloadScript = html`<script type="module">
  const serverEvents = new EventSource('/live-reload')
  let hasConnectedBefore = false

  serverEvents.addEventListener('connected', () => {
    if (hasConnectedBefore) {
      location.reload()
    }
    hasConnectedBefore = true
  })

  serverEvents.addEventListener('reload', () => {
    location.reload()
  })
</script>`

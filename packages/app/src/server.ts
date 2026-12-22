import { fileURLToPath } from 'node:url'
import { serve } from '@hono/node-server'
import { serveStatic } from '@hono/node-server/serve-static'
import { Hono } from 'hono'
import { createClientBundler } from './client-bundle.ts'
import { createLiveReload } from './live-reload.ts'
import { page } from './page.ts'
import { uiStylesheetPath } from './ui-stylesheet.ts'

const DEFAULT_PORT = 3000

const isLiveReloadEnabled = process.argv.includes('--live-reload')

const bundleClient = await createClientBundler()

const app = new Hono()

app.get('/', (context) => {
  return context.html(page({ isLiveReloadEnabled }))
})

app.get('/client.js', async (context) => {
  const clientCode = await bundleClient()

  return context.body(clientCode, 200, {
    'Content-Type': 'text/javascript; charset=utf-8',
    'Cache-Control': 'no-cache',
  })
})

app.get('/ui.css', serveStatic({ path: uiStylesheetPath }))

const appDirectory = fileURLToPath(new URL('../', import.meta.url))

app.get('/public/*', serveStatic({ root: appDirectory }))

if (isLiveReloadEnabled) {
  const clientDirectory = new URL('./client/', import.meta.url)
  const coreDirectory = new URL('./', import.meta.resolve('core'))

  app.route('/', createLiveReload([clientDirectory, coreDirectory]))
}

const port = Number(process.env.PORT ?? DEFAULT_PORT)

serve({ fetch: app.fetch, port: port }, () => {
  console.log(`Listening on http://localhost:${port}`)
})

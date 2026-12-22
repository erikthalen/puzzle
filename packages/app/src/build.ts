import { cp, mkdir, rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { writeClientBundle } from './client-bundle.ts'
import { page } from './page.ts'
import { uiStylesheetPath } from './ui-stylesheet.ts'

const appDirectory = fileURLToPath(new URL('../', import.meta.url))
const publicDirectory = join(appDirectory, 'public')
const outputDirectory = join(appDirectory, 'dist')

await rm(outputDirectory, { recursive: true, force: true })
await mkdir(outputDirectory)

const pageHtml = await page({ isLiveReloadEnabled: false })

await writeFile(join(outputDirectory, 'index.html'), String(pageHtml))
await writeClientBundle(join(outputDirectory, 'client.js'))
await cp(uiStylesheetPath, join(outputDirectory, 'ui.css'))
await cp(publicDirectory, join(outputDirectory, 'public'), { recursive: true })

console.log(`Built the app in ${outputDirectory}`)

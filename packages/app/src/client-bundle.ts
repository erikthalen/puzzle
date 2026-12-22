import { fileURLToPath } from 'node:url'
import * as esbuild from 'esbuild'

const clientEntryUrl = new URL('./client/main.ts', import.meta.url)

const sharedOptions = {
  entryPoints: [fileURLToPath(clientEntryUrl)],
  bundle: true,
  format: 'esm',
  target: 'esnext',
} satisfies esbuild.BuildOptions

export async function createClientBundler() {
  const bundler = await esbuild.context({
    ...sharedOptions,
    sourcemap: 'inline',
    write: false,
  })

  return async function bundleClient(): Promise<string> {
    const buildResult = await bundler.rebuild()
    const [bundledFile] = buildResult.outputFiles

    return bundledFile.text
  }
}

export async function writeClientBundle(outputPath: string): Promise<void> {
  await esbuild.build({
    ...sharedOptions,
    minify: true,
    outfile: outputPath,
  })
}

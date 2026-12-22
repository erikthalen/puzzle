import { readFileSync } from 'node:fs'
import { raw } from 'hono/html'

export function icon(name: string) {
  const iconUrl = import.meta.resolve(`@tabler/icons/outline/${name}.svg`)

  return raw(readFileSync(new URL(iconUrl), 'utf8'))
}

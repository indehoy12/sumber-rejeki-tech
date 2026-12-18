import { build } from 'vite'
import react from '@vitejs/plugin-react'
import tailwind from '@tailwindcss/vite'
import legacy from 'tailwindcss3'
import autoprefixer from 'autoprefixer'
import { readdirSync, existsSync, rmSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { games } from '../src/data/library.js'
const lobbies = Object.fromEntries(games.map((g) => [g.slug, [g.name, g.time, g.desc, g.en]]))
writeFileSync('public/arcade/catalog.mjs', 'export const lobbies=' + JSON.stringify(lobbies))
for (const name of readdirSync('modules', { withFileTypes: true })
  .filter((x) => x.isDirectory())
  .map((x) => x.name)) {
  const root = resolve('modules', name),
    base = '/demo/event/' + name + '/',
    outDir = resolve('public/demo/event', name)
  const old = existsSync(root + '/theme.mjs')
  const plugins = []
  if (old) {
    const theme = (await import(pathToFileURL(root + '/theme.mjs'))).default
    theme.content = [root.replaceAll('\\', '/') + '/src/**/*.{ts,tsx}']
    plugins.push(legacy(theme), autoprefixer())
  }
  rmSync(outDir, { recursive: true, force: true })
  await build({
    root,
    configFile: false,
    envDir: false,
    base,
    logLevel: 'warn',
    plugins: [react(), ...(old ? [] : [tailwind()])],
    css: { postcss: { plugins } },
    build: { outDir, emptyOutDir: true, chunkSizeWarningLimit: 1300 },
  })
  console.log('Demo siap', name)
}

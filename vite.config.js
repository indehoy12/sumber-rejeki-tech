import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { inventory } from './src/data/library.js'

// Vite dev falls back to React for directory URLs. Serve the same independent
// demo entry points as the production static host, without rewriting their URLs.
const demos = new Map(
  inventory.filter((p) => p.original).map((p) => [p.demo, resolve('public', p.demo.slice(1), 'index.html')]),
)
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'srt-local-demos',
      configureServer(server) {
        server.middlewares.use((req, res, next) => {
          const path = req.url.split('?')[0]
          if (demos.has(path + '/')) {
            res.writeHead(302, { Location: req.url.replace(path, path + '/') })
            return res.end()
          }
          if (!demos.has(path)) return next()
          res.setHeader('Content-Type', 'text/html; charset=utf-8')
          res.end(readFileSync(demos.get(path)))
        })
      },
    },
  ],
})

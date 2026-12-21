import {bundles} from '../src/data/bundles.js'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { inventory, detail, modes, games, systems, websites } from '../src/data/library.js'
import { modes as runtime } from '../public/arcade/modes.mjs'
assert.deepEqual([websites.length, systems.length, games.length], [12, 11, 15])
assert.equal(systems.filter((p) => p.original).length, 5)
assert.equal(new Set(inventory.map((p) => p.demo)).size, 38)
assert.equal(new Set(inventory.map((p) => p.slug)).size, 38)
assert.deepEqual(modes, runtime)
assert.equal(inventory.filter(p=>!p.custom).length,34)
assert.equal(bundles.length,6)
assert.equal(new Set(bundles.map(b=>b.slug)).size,6)
for(const b of bundles) for(const slug of b.items) assert.ok(inventory.find(p=>p.slug===slug&&!p.custom))
assert.ok(existsSync('dist/paket/index.html'))
assert.doesNotMatch(readFileSync('dist/sitemap.xml','utf8'), /e-certificate/)
const expect = (path) => assert.ok(existsSync('dist' + path), 'File belum ada ' + path)
const html = (path) => readFileSync('dist' + path, 'utf8')
assert.match(html('/admin/index.html'), /noindex/)
assert.doesNotMatch(html('/sitemap.xml'), /\/admin/)
expect('/srt-firebase.json')
assert.equal(existsSync('dist/firestore.rules'), false)
assert.ok(html('/index.html').includes('class="boot"'))
for (const game of games) {
  assert.match(html(game.demo + 'index.html'), /arcade\/boot\.js/)
  assert.match(html(game.demo + 'audio.mjs'), /arcade\/device\.mjs/)
  assert.doesNotMatch(game.name, /\bHD\b/)
  assert.doesNotMatch(html(game.demo + 'index.html'), /\bHD\b/)
  assert.match(html(game.demo + 'game.mjs'), /data-srt-mark/)
  assert.match(html(game.demo + 'game.mjs'), /data-srt-words/)
}
for (const p of inventory) {
  const page = detail(p) + '/index.html'
  expect(page)
  expect(p.demo.replace(/\/$/, '') + '/index.html')
  expect('/previews/' + p.slug + '.jpg')
  if (p.original) expect('/previews/' + p.slug + '-2.jpg')
  if (p.time) expect('/previews/' + p.slug + '.mp4')
  assert.ok(!html(page).includes('netlify.app'))
  assert.ok(html('/sitemap.xml').includes(detail(p) + '</loc>'))
  assert.ok(p.desc && p.en)
  if (p.original) {
    const entry = html(p.demo + 'index.html')
    assert.match(entry, /noindex/)
    for (const resource of entry.matchAll(/(?:href|src)="(\/[^"]+)"/g)) {
      const path = resource[1].split('?')[0]
      if (/\.[a-z0-9]+$/.test(path)) expect(path)
    }
  }
}
for (const page of [
  '/index.html',
  '/brand/logo.webp',
  '/brand/tag.webp',
  '/_headers',
  '/_redirects',
  '/arcade/qr.mjs',
  '/arcade/boot.js',
  '/arcade/device.mjs',
  '/brand/tour.css',
  '/brand/tour.js',
])
  expect(page)
for (const name of [
  'arcade/lobby.mjs',
  'arcade/catalog.mjs',
  'arcade/inter.woff2',
  'licenses/photography.txt',
])
  expect('/' + name)
for (const photo of [
  'concert',
  'living',
  'arcade',
  'house',
  'course',
  'print',
  'study',
  'nature',
  'camera',
  'coffee',
  'building',
])
  expect('/studio/' + photo + '.webp')
assert.equal(existsSync('dist/mascot.webp'), false)
console.log('Pemeriksaan berhasil untuk 38 detail, 38 demo, 15 video, dan 9 mode.')

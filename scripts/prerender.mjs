import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { loadEnv } from 'vite'
import { inventory, groupInfo, detail } from '../src/data/library.js'
const env = loadEnv('production', process.cwd())
const host = (env.VITE_SITE_URL || 'https://sumberrejekitech.web.id').replace(/\/$/, '')
const tpl = readFileSync('dist/index.html', 'utf8')
const general =
  'Coba contoh website, sistem event dan wedding, serta 15 game interaktif dari Sumber Rejeki Tech.'
const pages = [
  ['/admin', 'Ruang kerja privat', 'Masuk untuk melanjutkan.', true],
  ['/', 'Jasa Website, Sistem Event & Wedding, Game Interaktif', general],
  ...Object.entries(groupInfo).map(([g, v]) => ['/' + g, v[1], v[2]]),
  ...inventory.map((p) => [detail(p), p.name, p.desc]),
  ...Object.entries({
    paket: 'Paket layanan',
    faq: 'Pertanyaan umum',
    about: 'Tentang kami',
    contact: 'Konsultasi',
    portfolio: 'Galeri demo',
    terms: 'Ketentuan layanan',
    privacy: 'Kebijakan privasi',
  }).map(([n, t]) => ['/' + n, t, general]),
  ...inventory.filter((x) => !x.original).map((p) => [p.demo, 'Demo ' + p.name, p.desc, true]),
]
const escape = (t) => t.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;')
for (const [path, n, d, hidden] of pages) {
  const url = escape(host + path),
    name = escape(n) + ' | Sumber Rejeki Tech',
    desc = escape(d)
  const tags =
    '<title data-srt>' +
    name +
    '</title><link data-srt rel="canonical" href="' +
    url +
    '"><meta data-srt name="description" content="' +
    desc +
    '"><meta data-srt property="og:title" content="' +
    name +
    '"><meta data-srt property="og:description" content="' +
    desc +
    '"><meta data-srt property="og:url" content="' +
    url +
    '"><meta data-srt property="og:image" content="' +
    escape(host) +
    '/og-image.png">' +
    (hidden ? '<meta data-srt name="robots" content="noindex">' : '')
  const dir = path === '/' ? 'dist' : 'dist' + path
  mkdirSync(dir, { recursive: true })
  writeFileSync(
    dir + '/index.html',
    tpl
      .replace('</head>', tags + '</head>')
      .replace(
        '<div id="root">',
        '<div id="root"><h1 hidden>' +
          name +
          '</h1><p hidden>' +
          desc +
          '</p><a hidden href="/portfolio">Galeri demo</a>',
      ),
  )
}
writeFileSync(
  'dist/sitemap.xml',
  '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    pages
      .filter((p) => !p[3])
      .map((p) => '<url><loc>' + escape(host + p[0]) + '</loc></url>')
      .join('') +
    '</urlset>',
)
writeFileSync('dist/robots.txt', 'User-agent: *\nAllow: /\nSitemap: ' + host + '/sitemap.xml\n')
console.log(pages.length, 'halaman HTML dan sitemap siap')

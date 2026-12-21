// Pratinjau privat. Hanya layani berkas yang memang ada di dist.
import { createServer } from 'node:http'
import { createReadStream, statSync, realpathSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { resolve, sep, extname } from 'node:path'

const base = fileURLToPath(new URL('../dist/', import.meta.url))
if (!statSync(resolve(base, 'index.html'), {throwIfNoEntry:false})?.isFile()) {
  console.error('Folder dist belum lengkap. Jalankan npm ci lalu npm run build.')
  process.exit(1)
}
const root = realpathSync(base)
const types = {'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8',
  '.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8',
  '.svg':'image/svg+xml','.jpg':'image/jpeg','.jpeg':'image/jpeg','.png':'image/png',
  '.webp':'image/webp','.ico':'image/x-icon','.webmanifest':'application/manifest+json',
  '.woff':'font/woff','.woff2':'font/woff2','.ttf':'font/ttf','.mp4':'video/mp4',
  '.mp3':'audio/mpeg','.txt':'text/plain; charset=utf-8','.xml':'application/xml','.json':'application/json'}
const aliases = {'/products/event-game':'/games','/products':'/event-wedding',
  '/website-development':'/website','/custom-software-development':'/website/custom-app',
  '/solutions':'/','/demo':'/portfolio'}
const safeFile = path => path.startsWith(root + sep)
const server = createServer((req,res) => {
  const end = (code,msg='') => { res.writeHead(code,{'Content-Type':'text/plain; charset=utf-8'}); res.end(msg) }
  if (!['GET','HEAD'].includes(req.method)) return end(405)
  if (!/^(127\.0\.0\.1|localhost)(:\d+)?$/i.test(req.headers.host || '')) return end(403)
  try {
    const u = new URL(req.url, 'http://127.0.0.1')
    const path = decodeURIComponent(u.pathname)
    if (/[\x00-\x1f\\:]/.test(path) || path.startsWith('//') || path.split('/').some(n => n.startsWith('.'))) return end(404)
    const key = path.replace(/\/$/, '')
    const redirect = Object.hasOwn(aliases,key) ? aliases[key] : (/^\/products\/[\w-]+$/.test(key) ? key.replace('/products/','/event-wedding/') : null)
    if (redirect) { res.writeHead(302,{Location:redirect+u.search});return res.end() }
    let file = resolve(root, '.' + path)
    if (file !== root && !safeFile(file)) return end(404)
    if (statSync(file,{throwIfNoEntry:false})?.isDirectory()) file = resolve(file,'index.html')
    if (!statSync(file,{throwIfNoEntry:false})?.isFile()) {
      if (extname(path) || path.startsWith('/_') || !req.headers.accept?.includes('text/html')) return end(404)
      file = resolve(root,'index.html')
    }
    file = realpathSync(file)
    if (!safeFile(file) || !types[extname(file)]) return end(404)
    const {size} = statSync(file)
    const headers = {'Content-Type':types[extname(file)],'X-Content-Type-Options':'nosniff',
      'Cache-Control':'no-store','Accept-Ranges':'bytes'}
    const m = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range || '')
    const start = m ? Number(m[1]) : 0
    const last = m?.[2] ? Math.min(Number(m[2]),size-1) : size-1
    if (m && start>last) {res.writeHead(416,{'Content-Range':'bytes */'+size});return res.end()}
    if (m) headers['Content-Range'] = 'bytes '+start+'-'+last+'/'+size
    res.writeHead(m?206:200, {...headers,'Content-Length':last-start+1})
    if (!size || req.method==='HEAD') return res.end()
    const stream = createReadStream(file,{start,end:last})
    stream.on('error',()=>res.destroy())
    res.on('close',()=>stream.destroy())
    stream.pipe(res)
  } catch { end(404,'Halaman tidak tersedia.') }
})
let port = 4173
server.on('error',err=>{
  if (err.code==='EADDRINUSE' && port<4183) return server.listen(++port,'127.0.0.1')
  console.error('Pratinjau tidak bisa berjalan.',err.message)
  process.exitCode=1
})
server.on('listening',()=>console.log('Buka http://127.0.0.1:'+server.address().port+'/ di browser. Tekan Ctrl+C untuk berhenti.'))
server.listen(port,'127.0.0.1')

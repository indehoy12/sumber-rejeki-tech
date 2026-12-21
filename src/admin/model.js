import { inventory } from '../data/library.js'
import { bundles } from '../data/bundles.js'
import { SOP, QA, PHASE } from './kitdata.js'
export const titleMap = {
  lead: 'Konsultasi',
  client: 'Klien',
  project: 'Proyek',
  product: 'Katalog',
  document: 'Dokumen',
  bill: 'Invoice',
  money: 'Transaksi',
  event: 'Jadwal',
  file: 'Berkas',
  support: 'Dukungan',
  partner: 'Calon mitra',
  profile: 'Profil',
  campaign: 'Promosi',
}
export const now = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Jakarta' })
export const shifted = (d, n) =>
  new Date(Date.parse(d + 'T00:00:00Z') + n * 86400000).toISOString().slice(0, 10)
export const display = (d) =>
  d
    ? new Date(d + 'T00:00:00Z').toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        timeZone: 'UTC',
      })
    : '—'
export const amount = (n) => 'Rp' + Number(n || 0).toLocaleString('id-ID')
export const id = () => crypto.randomUUID()
export const stampDate = (n) =>
  n ? new Date(n).toLocaleDateString('sv-SE', { timeZone: 'Asia/Jakarta' }) : now()
export const sum = (rows, k = 'amount') => rows.reduce((n, r) => n + Number(r[k] || 0), 0)
export const paid = (r) => sum((r.payments || []).filter((x) => !x.voided))
export const balance = (r) => Number(r.amount || 0) - paid(r)
export const billStatus = (r) =>
  balance(r) <= 0 ? 'Lunas' : r.due < now() ? 'Terlambat' : paid(r) ? 'Sebagian' : 'Belum dibayar'
export const channels = [
  'Website',
  'WhatsApp',
  'Instagram',
  'TikTok',
  'Mitra EO/WO',
  'Rujukan',
  'Riset lokal',
  'Lainnya',
]
export const catalog = [
  ...inventory.map((p) => ({
    slug: p.slug,
    name: p.name,
    desc: p.desc,
    category: p.category,
    group: p.group,
    image: p.image || '/previews/' + p.slug + '.jpg',
    demo: p.demo,
    featured: !!p.featured,
    disabled: !!p.disabled,
    highlights: p.highlights || '',
  })),
  ...bundles.map((b) => ({
    slug: 'paket-' + b.slug,
    name: b.name,
    desc: b.desc,
    category: 'Paket',
    items: b.items,
    prepare: b.prepare,
    disabled: !!b.disabled,
    group: 'paket',
    demo: '/paket#' + b.slug,
  })),
]
export const serviceOptions = [
  ['umum', 'Bantu pilih layanan'],
  ...catalog.map((p) => [p.slug, (p.items ? 'Paket ' : '') + p.name]),
]
export const service = (k) => serviceOptions.find((x) => x[0] === k)?.[1] || k || 'Umum'
export function publicEdits(products) {
  const edits = {}
  for (const p of products) {
    const base = catalog.find((x) => x.slug === p.slug)
    if (!base) continue
    const ok = base.items
      ? ['name', 'desc', 'items', 'prepare', 'disabled']
      : ['name', 'desc', 'category', 'image', 'featured', 'disabled', 'highlights']
    const data = Object.fromEntries(ok.map((k) => [k, p[k] ?? base[k]]))
    if (!base.items && !/^\/(?:previews|studio|brand)\/[a-zA-Z0-9_/-]+\.(?:jpg|webp|png)$/.test(data.image))
      throw Error('Gambar harus dari /previews/, /studio/ atau /brand/.')
    if (
      base.items &&
      (!data.items.length || data.items.some((s) => !inventory.some((x) => x.slug === s && !x.custom)))
    )
      throw Error('Periksa layanan dalam paket ' + base.name)
    edits[p.slug] = data
  }
  return edits
}
export function checklist(p) {
  const def = catalog.find((x) => x.slug === p.service)
  const groups = def
    ? (def.items || [def.slug]).map((k) => catalog.find((x) => x.slug === k)?.group)
    : ['website', 'games', 'event-wedding']
  const list = SOP.slice()
  list.splice(
    4,
    0,
    ...[...new Set(groups)].map((g) => {
      const key = g === 'website' ? 'Website' : g === 'games' ? 'Game' : 'Event'
      return ['Gladi khusus ' + key, 'Teknisi dan operator', 'Uji sesuai lingkup yang disepakati.', QA[key]]
    }),
  )
  return list
}
export const number = (prefix, key) =>
  prefix + '-' + now().replaceAll('-', '').slice(2) + '-' + key.slice(0, 6).toUpperCase()
export function convert(lead, clients) {
  if (lead.project) throw Error('Konsultasi sudah menjadi proyek.')
  const contact = lead.reach.toLowerCase().trim()
  const found = clients.find((c) => c.reach?.toLowerCase().trim() === contact)
  const client = found || {
    id: id(),
    kind: 'client',
    name: lead.org || lead.name,
    pic: lead.name,
    reach: lead.reach,
    source: lead.source,
    status: 'Aktif',
  }
  const key = id()
  const project = {
    id: key,
    kind: 'project',
    client: client.id,
    code: number('SRT', key),
    name: service(lead.service) + ' · ' + client.name,
    service: lead.service,
    source: lead.source,
    goal: lead.need + (lead.mode ? '\nMode ' + lead.mode : ''),
    status: 'Konsultasi',
    steps: [],
    progress: 0,
    start: now(),
    next: lead.next || now(),
    todo: 'Konfirmasi brief dan jadwal',
    history: [],
  }
  return [
    { ...lead, project: key, client: client.id, status: 'Jadi proyek' },
    project,
    ...(found ? [] : [client]),
  ]
}
export function ledger(rows) {
  const cash = rows.filter((r) => r.kind === 'money')
  for (const b of rows.filter((r) => r.kind === 'bill')) {
    for (const p of (b.payments || []).filter((p) => !p.voided))
      cash.push({
        ...p,
        kind: 'payment',
        name: b.code + ' · ' + p.method,
        direction: 'Masuk',
        category: 'Pembayaran invoice',
        project: b.project,
      })
  }
  return cash.sort((a, b) => b.date.localeCompare(a.date))
}
export function totals(lines) {
  const income = sum(lines.filter((r) => r.direction === 'Masuk'))
  const cost = sum(lines.filter((r) => r.direction === 'Keluar'))
  return { income, cost, profit: income - cost }
}
export function agenda(rows) {
  const events = []
  const add = (r, d, name, time = '', end = '') => {
    if (d) events.push({ r, date: d, name, time, end })
  }
  for (const r of rows) {
    if (r.kind === 'event' && r.status !== 'Batal') add(r, r.date, r.name, r.time, r.end)
    if (r.kind === 'project' && !['Selesai', 'Tidak lanjut'].includes(r.status)) {
      add(r, r.target, 'Target · ' + r.name)
      add(r, r.next, (r.todo || 'Tindak lanjut') + ' · ' + r.name)
    }
    if (['lead', 'partner'].includes(r.kind) && !['Jadi proyek', 'Ditutup', 'Menolak'].includes(r.status))
      add(r, r.next, 'Hubungi ' + r.name)
    if (r.kind === 'bill' && balance(r) > 0) add(r, r.due, 'Tagihan ' + r.code)
    if (r.kind === 'support' && r.status !== 'Ditutup') {
      add(r, r.due, 'Dukungan · ' + r.name)
      add(r, r.warranty, 'Akhir garansi · ' + r.name)
    }
  }
  return events.sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))
}
export const clashes = (items, x) =>
  items.filter(
    (y) => x.r.id !== y.r.id && x.date === y.date && x.time && y.time && x.time < y.end && x.end > y.time,
  )
export const safeLink = (s) => {
  try {
    const u = new URL(s)
    return u.protocol === 'https:' ? u.href : ''
  } catch {
    return ''
  }
}
export function wa(s, msg = '') {
  const digits = (s || '').replace(/[^\d]/g, '').replace(/^0/, '62')
  if (!/^\d{8,16}$/.test(digits) || s.includes('@')) return ''
  return 'https://wa.me/' + digits + '?text=' + encodeURIComponent(msg)
}
export function checkIncoming(r) {
  if (!r.name?.trim() || r.name.length > 100 || r.need?.trim().length < 10 || !r.need)
    throw Error('Periksa nama dan kebutuhan.')
  if (!(/^[^ @]+@[^ @]+[.][^ @]+$/.test(r.reach) || /^\+?[0-9]{8,16}$/.test(r.reach)))
    throw Error('Kontak tidak valid.')
}
export function validate(r, rows) {
  if (r.link && !safeLink(r.link)) throw Error('Tautan harus berawalan https://')
  if (r.kind === 'lead') checkIncoming(r)
  if (r.code && rows.some((x) => x.kind === r.kind && x.id !== r.id && x.code === r.code))
    throw Error('Nomor sudah digunakan.')
  if (r.kind === 'project') {
    if (r.start && r.target && r.target < r.start) throw Error('Target mendahului tanggal mulai.')
    if (r.status === 'Selesai') {
      if (!r.done || r.done > now() || (r.start && r.done < r.start))
        throw Error('Isi tanggal penyelesaian aktual yang valid.')
      r.progress = 100
    } else if (r.done) throw Error('Kosongkan tanggal selesai atau pilih status Selesai.')
  }
  if (r.kind === 'bill' && r.payments.length && rows.find((x) => x.id === r.id)?.project !== r.project)
    throw Error('Proyek tidak dapat diganti setelah pencatatan pembayaran.')
  if (r.kind === 'bill' && (r.due < r.date || balance(r) < 0))
    throw Error('Periksa jatuh tempo dan nilai yang sudah dibayar.')
  if (r.kind === 'event' && r.time >= r.end) throw Error('Jam selesai harus setelah jam mulai.')
  if (r.kind === 'support' && r.start && r.warranty && r.start > r.warranty)
    throw Error('Masa garansi terbalik.')
  if (r.kind === 'product') publicEdits([r])
  if (r.kind === 'document' && r.status === 'Final' && /\[[^\]]+\]/.test(r.body))
    throw Error('Lengkapi bagian dalam kurung siku sebelum finalisasi.')
  if (r.kind === 'money' && r.date > now()) throw Error('Catat transaksi setelah terjadi.')
  if (JSON.stringify(r).length > 210000) throw Error('Catatan terlalu besar.')
  return r
}
export function appendPayment(b, p) {
  const a = Number(p.amount)
  if (p.ref && b.payments.some((x) => !x.voided && x.ref === p.ref))
    throw Error('Referensi pembayaran ini sudah tercatat.')
  if (!Number.isSafeInteger(a) || a <= 0 || a > balance(b))
    throw Error('Pembayaran harus positif dan tidak melebihi sisa.')
  if (!p.date || p.date > now()) throw Error('Periksa tanggal pembayaran.')
  return { ...b, payments: [...(b.payments || []), { ...p, id: id(), amount: a }] }
}
export function restore(payload, existing) {
  const current = new Set(existing.map((r) => r.id))
  const out = []
  const add = (r) => {
    if (!current.has(r.id)) {
      out.push(r)
      current.add(r.id)
    }
  }
  if (payload.format === 'SRT-ADMIN-1') {
    for (const x of payload.rows) {
      if (
        !x ||
        typeof x !== 'object' ||
        !Object.hasOwn(titleMap, x.kind) ||
        !/^[-a-zA-Z0-9_]{1,110}$/.test(x.id) ||
        !x.id ||
        typeof x.id !== 'string' ||
        JSON.stringify(x).length > 230000
      )
        throw Error('Data tidak valid.')
      const copy = { ...x }
      delete copy.v
      delete copy._del
      delete copy.stamp
      if (copy.kind === 'bill' && (!Array.isArray(copy.payments) || balance(copy) < 0))
        throw Error('Tagihan rusak.')
      add(copy)
    }
  } else if (
    Array.isArray(payload.rows) &&
    Array.isArray(payload.schedule) &&
    Number.isInteger(payload.next)
  ) {
    for (const r of payload.rows) {
      if (!/^SRT-\d+$/.test(r.id) || !PHASE[r.phase] || !r.who || !Array.isArray(r.steps))
        throw Error('Cadangan lama tidak sesuai.')
      const client = 'lama-c-' + r.id
      add({
        id: client,
        kind: 'client',
        name: r.who,
        pic: r.pic || '',
        reach: r.contact || '',
        status: 'Aktif',
      })
      add({
        id: 'lama-p-' + r.id,
        kind: 'project',
        code: r.id,
        name: r.who,
        client,
        service:
          r.service === 'umum'
            ? 'umum'
            : r.service.startsWith('item-')
              ? r.service.slice(5)
              : 'paket-' + r.service,
        source:
          ['Rujukan', 'WhatsApp', 'Website', 'Instagram', 'TikTok', 'Mitra EO/WO', 'Riset lokal', 'Lainnya'][
            r.source
          ] || 'Lainnya',
        status: PHASE[r.phase],
        steps: r.steps,
        progress: r.phase === 6 ? 100 : 0,
        goal: r.goal || '',
        scope: r.scope || '',
        limit: r.limit || '',
        target: r.target || '',
        next: r.next || '',
        todo: r.todo || '',
        done: r.done || '',
        hours: r.hours || '',
        revisions: r.revisions || '',
        score: r.score || '',
        issue: r.issue || '',
        learn: r.learn || '',
      })
    }
    add({ id: 'campaign', kind: 'campaign', days: payload.schedule })
  } else throw Error('Pilih cadangan JSON SRT yang sesuai.')
  return out
}

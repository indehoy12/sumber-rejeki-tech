import test from 'node:test'
import assert from 'node:assert/strict'
import { T } from '../src/admin/documents.js'
import {
  convert,
  now,
  restore,
  agenda,
  checklist,
  appendPayment,
  ledger,
  totals,
  balance,
  clashes,
  publicEdits,
  catalog,
  checkIncoming,
  validate,
  safeLink,
  billStatus,
} from '../src/admin/model.js'
import { excel } from '../src/admin/output.js'
const sample = {
  kind: 'lead',
  name: 'Klien Contoh',
  service: 'paket-wedding',
  org: 'Uji',
  source: 'Website',
  mode: '',
  reach: '0850000000',
  need: 'Uji penerimaan digital.',
}
const bill = { kind: 'bill', due: now(), amount: 5000, payments: [] }
test('Validasi kontak', () => {
  checkIncoming(sample)
  assert.throws(() => checkIncoming({ ...sample, reach: 'abcd' }))
  assert.throws(() => checkIncoming({ ...sample, need: 'ok' }))
  assert.equal(safeLink('javascript:alert(1)'), '')
})
test('Konversi dengan klien baru atau yang sudah ada', () => {
  const [lead, p, c] = convert(sample, [])
  assert.equal(lead.project, p.id)
  assert.equal(c.id, p.client)
  assert.equal(convert(sample, [c]).length, 2)
  assert.throws(() => convert(lead, [c]))
  assert.equal(p.service, 'paket-wedding')
})
test('SOP tiap kelompok dan jumlah templat', () => {
  for (const [service, category] of [
    ['paket-wedding', 'Event'],
    ['paket-booth', 'Game'],
    ['company-profile', 'Website'],
  ])
    assert.ok(checklist({ service }).some((x) => x[0] === 'Gladi khusus ' + category))
  assert.equal(T.length, 11)
})
test('DP, sisa, pelunasan, koreksi dan laba tanpa duplikasi', () => {
  const dp = appendPayment(bill, { amount: 1200, date: now(), ref: 'satu' })
  assert.equal(balance(dp), 3800)
  assert.equal(billStatus(dp), 'Sebagian')
  assert.throws(() => appendPayment(dp, { amount: 1, date: now(), ref: 'satu' }))
  assert.throws(() => appendPayment(dp, { amount: 5000, date: now() }))
  assert.throws(() => appendPayment(dp, { amount: 0, date: now() }))
  const full = appendPayment(dp, { amount: 3800, date: now() })
  assert.equal(billStatus(full), 'Lunas')
  const cash = ledger([full, { kind: 'money', date: now(), direction: 'Keluar', amount: 400 }])
  assert.deepEqual(totals(cash), { income: 5000, cost: 400, profit: 4600 })
  full.payments[1].voided = true
  assert.equal(totals(ledger([full])).income, 1200)
})
test('Pembatasan tanggal proyek dan finalisasi dokumen', () => {
  assert.throws(() => validate({ kind: 'project', status: 'Selesai', done: '' }, []))
  assert.throws(() => validate({ kind: 'document', status: 'Final', body: 'Tes [nilai]' }, []))
})
test('Jadwal irisan dan jadwal berturutan', () => {
  const rows = ['08:45', '09:00', '10:00'].map((time, id) => ({
    id,
    kind: 'event',
    date: now(),
    time,
    end: ['09:00', '10:30', '11:00'][id],
  }))
  const a = agenda(rows)
  assert.equal(clashes(a, a[0]).length, 0)
  assert.equal(clashes(a, a[1]).length, 1)
})
test('Publikasi hanya memuat data katalog yang diizinkan', () => {
  assert.equal(catalog.length, 44)
  const edits = publicEdits(catalog.map((x) => ({ ...x, note: 'private', value: 900 })))
  assert.equal(Object.keys(edits).length, 44)
  assert(!JSON.stringify(edits).includes('private'))
  assert(!Object.hasOwn(edits.booking, 'value'))
  assert.throws(() => publicEdits([{ ...catalog[0], image: 'https://example.com' }]))
})
test('Impor data Operasional Privat lama dan cadangan baru tidak menimpa ID', () => {
  const old = {
    rows: [{ who: 'Uji', id: 'SRT-0004', service: 'wedding', phase: 4, steps: ['Uji'] }],
    schedule: [2],
    next: 5,
  }
  const x = restore(old, [])
  assert.equal(x[1].service, 'paket-wedding')
  assert.equal(x[1].client, x[0].id)
  assert.equal(restore(old, x).length, 0)
  assert.equal(restore({ format: 'SRT-ADMIN-1', rows: x }, x).length, 0)
  assert.throws(() => restore({ format: 'SRT-ADMIN-1', rows: [{ id: '../test', kind: 'client' }] }, []))
})
test('XLSX menyimpan teks pengguna sebagai nilai literal', async () => {
  const data = await excel([['=1+2', 5]]).text()
  assert.ok(data.includes('inlineStr') && !data.includes('<f>'))
})

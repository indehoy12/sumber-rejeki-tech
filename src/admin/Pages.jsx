import { catalog } from './model'
const serviceGroup = (k) =>
  ({ games: 'Game', website: 'Website', 'event-wedding': 'Event & Wedding' })[
    catalog.find((x) => x.slug === k)?.group
  ] || 'Umum'
import { useState } from 'react'
import { ChevronLeft, ChevronRight, CalendarPlus, Printer, Download } from 'lucide-react'
import { useDesk } from './desk'
import { Box, List, Lines, Empty, Badge } from './Lists'
import {
  now,
  shifted,
  display,
  amount,
  ledger,
  totals,
  balance,
  clashes,
  checklist,
  service,
  restore,
  stampDate,
} from './model'
import { download, excel } from './output'
import { practice } from '../cloud'

const ended = (p) => ['Selesai', 'Tidak lanjut'].includes(p.status)
const active = (p) => ['Disepakati', 'Dikerjakan', 'Uji klien'].includes(p.status)
const ratio = (n, d) => (d ? Math.round((n * 100) / d) + '%' : '—')
function Stats({ items }) {
  return (
    <div className="aStats">
      {items.map(([k, v]) => (
        <div key={k}>
          <small>{k}</small>
          <strong>{v}</strong>
        </div>
      ))}
    </div>
  )
}
function months(end = now(), length = 6) {
  const [y, m] = end.split('-').map(Number)
  return Array.from({ length }, (_, i) => new Date(Date.UTC(y, m - length + i, 1)).toISOString().slice(0, 7))
}
function Bars({ items }) {
  const max = Math.max(1, ...items.flatMap((x) => [x.income, x.cost]))
  return (
    <div>
      <div className="aBars">
        {items.map((x) => (
          <div
            key={x.month}
            title={x.month + ' · ' + amount(x.income) + ' masuk · ' + amount(x.cost) + ' keluar'}
          >
            <div>
              <i style={{ height: (x.income / max) * 100 + '%' }} />
              <i style={{ height: (x.cost / max) * 100 + '%' }} />
            </div>
            <small>{display(x.month + '-01').split(' ')[1]}</small>
          </div>
        ))}
      </div>
      <div className="aLegend">
        <span>Pemasukan</span>
        <span>Pengeluaran</span>
      </div>
    </div>
  )
}
function Todos({ items, all = false }) {
  const { edit, events } = useDesk()
  return (
    <Lines
      items={items}
      empty="Belum ada jadwal pada periode ini."
      render={(x) => (
        <>
          <div>
            <small>
              {display(x.date)} {x.time && x.time + ' – ' + x.end}
            </small>
            <h3>{x.name}</h3>
          </div>
          <Badge>
            {clashes(events, x).length
              ? 'Bentrok'
              : x.date < now() && !ended(x.r)
                ? 'Lewat waktu'
                : x.r.status || 'Agenda'}
          </Badge>
          {all && <button onClick={() => edit(x.r)}>Buka</button>}
        </>
      )}
    />
  )
}
export function Overview() {
  const { of, profile, events, go, rows, edit } = useDesk()
  const projects = of('project'),
    run = projects.filter(active),
    leads = of('lead').filter((r) => r.status === 'Baru')
  const lines = ledger(rows),
    month = now().slice(0, 7),
    data = totals(lines.filter((x) => x.date.startsWith(month)))
  const due = of('bill').reduce((s, x) => s + balance(x), 0),
    mask = profile.hideMoney
  const ahead = events.filter((x) => !ended(x.r) && x.date <= shifted(now(), Number(profile.remind ?? 7)))
  const period = months().map((m) => ({ month: m, ...totals(lines.filter((l) => l.date.startsWith(m))) }))
  return (
    <>
      <Stats
        items={[
          ['Konsultasi baru', leads.length],
          ['Klien aktif', of('client').filter((r) => r.status === 'Aktif').length],
          ['Proyek berjalan', run.length],
          ['Selesai', projects.filter((r) => r.status === 'Selesai').length],
        ]}
      />
      <div className="aCols">
        <Box title="Arus kas" action={<button onClick={() => go('money')}>Keuangan</button>}>
          {mask ? (
            <p>Nominal disembunyikan dari ringkasan.</p>
          ) : (
            <>
              <div className="aCash">
                <div>
                  <small>Masuk bulan ini</small>
                  <b>{amount(data.income)}</b>
                </div>
                <div>
                  <small>Keluar</small>
                  <b>{amount(data.cost)}</b>
                </div>
                <div>
                  <small>Selisih</small>
                  <b>{amount(data.profit)}</b>
                </div>
              </div>
              <Bars items={period} />
            </>
          )}
        </Box>
        <Box title="Perlu perhatian" action={<button onClick={() => go('event')}>Kalender</button>}>
          <button className="aFocus" onClick={() => go('bill')}>
            <small>{of('bill').filter((x) => balance(x) > 0).length} tagihan belum lunas</small>
            <strong>{mask ? 'Lihat invoice' : amount(due)}</strong>
          </button>
          <Todos items={ahead.slice(0, 4)} />
        </Box>
      </div>
      <Box title="Konsultasi terbaru" action={<button onClick={() => go('lead')}>Buka semua</button>}>
        <Lines
          items={of('lead').slice(0, 4)}
          empty="Formulir yang terkirim akan muncul di sini. Kamu juga bisa mencatat konsultasi WhatsApp."
          render={(x) => (
            <>
              <div>
                <h3>{x.name}</h3>
                <p>
                  {service(x.service)} · {x.source}
                </p>
              </div>
              <Badge>{x.status}</Badge>
              <button onClick={() => edit(x)}>Buka</button>
            </>
          )}
        />
      </Box>
      <Box title="Aktivitas terakhir" action={<button onClick={() => go('settings')}>Riwayat</button>}>
        <Journal limit={4} />
      </Box>
    </>
  )
}
function Journal({ limit }) {
  const { log } = useDesk()
  return (
    <Lines
      items={log.slice(0, limit)}
      empty="Belum ada perubahan oleh pemilik."
      render={(x) => (
        <>
          <div>
            <h3>{x.label}</h3>
            <small>{new Date(x.stamp).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' })} WIB</small>
          </div>
          <Badge>Pemilik</Badge>
        </>
      )}
    />
  )
}
function Actions({ data, title }) {
  return (
    <div className="aFlex">
      <button onClick={() => download(title + '.xlsx', excel(data))}>
        <Download size={15} />
        Excel
      </button>
      <button onClick={() => window.print()}>
        <Printer size={15} />
        Cetak / PDF
      </button>
    </div>
  )
}
function Period({ month, choose }) {
  return (
    <div className="aTools">
      <input type="month" aria-label="Pilih bulan" value={month} onChange={(e) => choose(e.target.value)} />
      <button onClick={() => choose(now().slice(0, 7))}>Bulan ini</button>
      <button onClick={() => choose('')}>Semua waktu</button>
    </div>
  )
}
export function Finance() {
  const { rows, get, edit, go, of } = useDesk()
  const [m, choose] = useState(now().slice(0, 7)),
    [job, set] = useState('')
  const all = ledger(rows).filter((l) => !job || job === l.project)
  const year = m.slice(0, 4) || now().slice(0, 4)
  const lines = all.filter((l) => l.date.startsWith(m)),
    cash = totals(lines)
  const monthly = months(year + '-12', 12).map((k) => ({
    month: k,
    ...totals(all.filter((l) => l.date.startsWith(k))),
  }))
  const annual = totals(all.filter((l) => l.date.startsWith(year)))
  const report = [
    ['Tanggal', 'Proyek', 'Keterangan', 'Kategori', 'Masuk', 'Keluar'],
    ...lines.map((x) => [
      x.date,
      get(x.project)?.name,
      x.name,
      x.category,
      x.direction === 'Masuk' ? x.amount : 0,
      x.direction === 'Keluar' ? x.amount : 0,
    ]),
    ['Total', m || 'Semua', '', '', cash.income, cash.cost],
    ['Hasil kas', cash.profit],
    [],
    ['Bulan', 'Masuk', 'Keluar', 'Hasil'],
    ...monthly.map((x) => [x.month, x.income, x.cost, x.profit]),
  ]
  return (
    <>
      <Box title="Rekap kas" action={<Actions data={report} title={'Arus-kas-' + (m || 'SRT')} />}>
        <Period month={m} choose={choose} />
        <select aria-label="Filter proyek" value={job} onChange={(e) => set(e.target.value)}>
          <option value="">Semua proyek</option>
          {of('project').map((x) => (
            <option value={x.id} key={x.id}>
              {x.code} · {x.name}
            </option>
          ))}
        </select>
        <Stats
          items={[
            ['Masuk', amount(cash.income)],
            ['Keluar', amount(cash.cost)],
            ['Laba kas', amount(cash.profit)],
            ['Laba kas ' + year, amount(annual.profit)],
          ]}
        />
        <Bars items={monthly} />
        <p>
          Pembayaran invoice dihitung sekali ketika diterima. Laba kas mengurangi pemasukan dengan biaya yang
          tercatat pada periode pilihan. Grafik mencakup tahun {year}.
        </p>
      </Box>
      <List
        title="Mutasi"
        items={lines}
        filter={(x) => x.direction}
        render={(x) => (
          <>
            <div>
              <small>
                {display(x.date)} · {get(x.project)?.name || 'Umum'}
              </small>
              <h3>{x.name}</h3>
              <p>{x.category}</p>
            </div>
            <strong>
              {x.direction === 'Masuk' ? '+' : '−'} {amount(x.amount)}
            </strong>
            {x.kind === 'payment' ? (
              <button onClick={() => go('bill')}>Invoice</button>
            ) : (
              <button onClick={() => edit(x)}>Buka</button>
            )}
          </>
        )}
      />
    </>
  )
}
export function Calendar() {
  const { events, add } = useDesk(),
    [sel, pick] = useState(now())
  const m = sel.slice(0, 7),
    first = m + '-01'
  const offset = (new Date(first).getUTCDay() + 6) % 7
  const move = (n) =>
    pick(new Date(Date.UTC(+m.slice(0, 4), +m.slice(5) - 1 + n, 1)).toISOString().slice(0, 10))
  const items = events.filter((e) => e.date.startsWith(m))
  const days = Array.from({ length: 42 }, (_, i) => shifted(first, i - offset))
  return (
    <>
      <Box
        title={new Date(first).toLocaleString('id-ID', { month: 'long', year: 'numeric', timeZone: 'UTC' })}
        action={
          <div className="aFlex">
            <button aria-label="Sebelumnya" onClick={() => move(-1)}>
              <ChevronLeft size={16} />
            </button>
            <button onClick={() => pick(now())}>Hari ini</button>
            <button aria-label="Berikutnya" onClick={() => move(1)}>
              <ChevronRight size={16} />
            </button>
          </div>
        }
      >
        <div className="aCalendar">
          {['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map((d) => (
            <small key={d}>{d}</small>
          ))}
          {days.map((d) => {
            const list = events.filter((x) => x.date === d),
              collision = list.some((x) => clashes(events, x).length)
            return (
              <button
                key={d}
                aria-label={display(d) + ' · ' + list.length + ' agenda'}
                onClick={() => pick(d)}
                className={d === sel ? 'chosen' : !d.startsWith(m) ? 'dim' : ''}
              >
                <b>{+d.slice(8)}</b>
                {list.length > 0 && (
                  <span className={collision ? 'warn' : ''}>
                    {list.length}
                    {collision ? ' !' : ''}
                  </span>
                )}
              </button>
            )
          })}
        </div>
      </Box>
      <Box
        title={display(sel)}
        action={
          <button onClick={() => add('event', { date: sel })}>
            <CalendarPlus size={16} />
            Agenda
          </button>
        }
      >
        <Todos items={events.filter((e) => e.date === sel)} all />
      </Box>
      <Box title="Seluruh agenda bulan ini">
        <Todos items={items} all />
      </Box>
    </>
  )
}
export function Procedures() {
  const { of, get, focus, write, busy } = useDesk()
  const list = of('project'),
    [key, pick] = useState(focus)
  const project = get(key) || list[0]
  if (!project)
    return (
      <Box title="Panduan pengerjaan">
        <Empty>Tambahkan proyek dahulu untuk mengaktifkan SOP sesuai layanan.</Empty>
      </Box>
    )
  const parts = checklist(project),
    done = project.steps || [],
    checks = parts.flatMap((s) => s[3])
  const count = checks.filter((s) => done.includes(s)).length
  return (
    <>
      <Box title="Checklist per proyek" action={<button onClick={() => window.print()}>Cetak SOP</button>}>
        <select aria-label="Proyek aktif" value={project.id} onChange={(e) => pick(e.target.value)}>
          {list.map((x) => (
            <option key={x.id} value={x.id}>
              {x.code} · {x.name}
            </option>
          ))}
        </select>
        <p>
          {project.name} · {service(project.service)} · {count} / {checks.length} selesai
        </p>
        <progress value={count} max={checks.length} />
      </Box>
      {parts.map(([name, who, note, steps], i) => (
        <Box key={name} title={i + 1 + '. ' + name}>
          <p>
            {who} · {note}
          </p>
          {steps.map((s) => (
            <label className="aCheck" key={s}>
              <input
                type="checkbox"
                checked={done.includes(s)}
                disabled={busy}
                onChange={(e) =>
                  write(
                    [{ ...project, steps: e.target.checked ? [...done, s] : done.filter((t) => t !== s) }],
                    'SOP ' + project.code + ' · ' + name,
                  )
                }
              />
              {s}
            </label>
          ))}
        </Box>
      ))}
    </>
  )
}
const countBy = (items, getter) => {
  const map = new Map()
  for (const x of items) {
    const k = getter(x) || 'Belum diisi'
    map.set(k, (map.get(k) || 0) + 1)
  }
  return [...map].sort((a, b) => b[1] - a[1])
}
function Group({ title, items }) {
  return (
    <Box title={title}>
      <Lines
        items={items}
        empty="Belum cukup data."
        render={([name, n]) => (
          <>
            <h3>{name}</h3>
            <b>{n}</b>
          </>
        )}
      />
    </Box>
  )
}
export function Reports() {
  const { of, rows } = useDesk(),
    [m, choose] = useState('')
  const projects = of('project'),
    all = projects.filter((p) => (p.start || stampDate(p.stamp)).startsWith(m))
  const finished = all.filter((r) => r.status === 'Selesai'),
    won = all.filter((x) => active(x) || x.status === 'Selesai'),
    lost = all.filter((r) => r.status === 'Tidak lanjut')
  const dated = finished.filter((p) => p.target && p.done)
  const leads = of('lead').filter((r) => stampDate(r.created || r.stamp).startsWith(m))
  const clients = of('client').filter((r) => stampDate(r.created || r.stamp).startsWith(m))
  const avg = (k) => {
    const values = finished.filter((r) => r[k] !== '' && r[k] != null && (!['score'].includes(k) || +r[k]))
    return values.length ? (values.reduce((s, x) => s + +x[k], 0) / values.length).toFixed(1) : '—'
  }
  const stats = [
    ['Pesanan', won.length],
    ['Klien baru', clients.length],
    ['Keputusan berhasil', ratio(won.length, won.length + lost.length)],
    ['Tepat waktu', ratio(dated.filter((x) => x.done <= x.target).length, dated.length)],
    ['Selesai', finished.length],
    ['Rerata jam', avg('hours')],
    ['Rerata revisi', avg('revisions')],
    ['Nilai klien / 5', avg('score')],
  ]
  const cash = ledger(rows)
  const times = months(m || now()).map((k) => [
    k,
    projects.filter(
      (p) =>
        (p.start || stampDate(p.stamp)).startsWith(k) &&
        !['Prospek', 'Konsultasi', 'Penawaran', 'Tidak lanjut'].includes(p.status),
    ).length,
    projects.filter((p) => p.done?.startsWith(k)).length,
    totals(cash.filter((x) => x.date.startsWith(k))).profit,
  ])
  const groups = [
    ['Minat layanan', countBy(leads, (x) => service(x.service))],
    ['Layanan dipesan', countBy(won, (x) => service(x.service))],
    ['Asal pesanan', countBy(won, (x) => x.source)],
    ['Alasan batal', countBy(lost, (x) => x.issue)],
    [
      'Kategori terlaris',
      countBy(won, (x) => (x.service?.startsWith('paket-') ? 'Paket' : serviceGroup(x.service))),
    ],
  ]
  const data = [
    ['Laporan SRT', m || 'Semua'],
    ...stats,
    ...groups.flatMap(([k, v]) => [[], [k, 'Jumlah'], ...v]),
    [],
    ['Bulan', 'Pesanan', 'Selesai', 'Laba kas'],
    ...times,
  ]
  return (
    <>
      <Box title="Kinerja" action={<Actions data={data} title={'Evaluasi-' + (m || 'SRT')} />}>
        <Period month={m} choose={choose} />
        <p>
          Proyek dikelompokkan menurut bulan mulai. Keberhasilan dihitung dari proyek disepakati atau lebih
          lanjut dibagi seluruh keputusan, termasuk yang batal. Ketepatan waktu memakai proyek selesai dengan
          kedua tanggal.
        </p>
        <Stats items={stats} />
      </Box>
      <div className="aCols">
        {groups.map(([k, v]) => (
          <Group key={k} title={k} items={v} />
        ))}
      </div>
      <Box title="Enam bulan terakhir">
        <Lines
          items={times}
          render={([k, n, f, v]) => (
            <>
              <h3>{k}</h3>
              <p>
                {n} pesanan · {f} selesai
              </p>
              <b>{amount(v)}</b>
            </>
          )}
        />
      </Box>
      <Box title="Perbaikan berikutnya">
        <Lines
          items={all.filter((x) => x.learn)}
          render={(x) => (
            <>
              <h3>{x.name}</h3>
              <p>{x.learn}</p>
            </>
          )}
        />
      </Box>
    </>
  )
}
export function Preferences() {
  const { profile, user, rows, edit, write, notify, busy } = useDesk()
  async function recover(e) {
    const file = e.target.files[0]
    e.target.value = ''
    if (!file) return
    try {
      if (file.size > 28 * 1024 * 1024) throw Error('Maksimal 28 MB per impor.')
      const add = restore(JSON.parse(await file.text()), rows)
      if (!add.length) return notify('Tidak ada catatan baru.')
      if (
        confirm(
          'Tambahkan ' +
            add.length +
            ' catatan? Data dengan ID yang sama dilewati. Gunakan hanya cadangan SRT tepercaya.',
        )
      )
        await write(add, 'Impor cadangan')
    } catch (err) {
      notify('Impor gagal. ' + err.message)
    }
  }
  return (
    <>
      <Box
        title="Profil dan kop surat"
        action={
          <button onClick={() => edit({ ...profile, id: 'profile', kind: 'profile' })}>Edit profil</button>
        }
      >
        <h3>{profile.name}</h3>
        <p>
          {profile.email} · {profile.phone}
        </p>
        <p>{profile.address}</p>
        <p>
          Awalan nomor {profile.prefix} · Pengingat {profile.remind ?? 7} hari
        </p>
      </Box>
      <Box title="Akses pemilik">
        <p>
          {user.email} · {practice ? 'Latihan lokal' : 'Email dan kata sandi'}
        </p>
        <code>{user.uid}</code>
        <p>
          Hak akses ditetapkan di Firestore Rules. Tidak ada pendaftaran staf. Gunakan menu keluar setelah
          selesai di perangkat bersama.
        </p>
      </Box>
      <Box title="Cadangan dan migrasi">
        <p>
          Cadangan JSON berisi data privat, dokumen dan nominal tanpa enkripsi. Simpan di tempat terlindungi.
          Berkas lokal dan jurnal aktivitas tidak termasuk. Impor menambahkan ID baru tanpa menimpa data,
          termasuk dari Operasional Privat lama.
        </p>
        <div className="aFlex">
          <button
            className="aPrimary"
            onClick={() =>
              download('SRT-Privat-' + now() + '.json', JSON.stringify({ format: 'SRT-ADMIN-1', rows }))
            }
          >
            <Download size={16} />
            Cadangkan JSON
          </button>
          <label className="aLink">
            Impor JSON
            <input
              aria-label="Impor JSON"
              type="file"
              accept=".json"
              hidden
              disabled={busy}
              onChange={recover}
            />
          </label>
        </div>
      </Box>
      <Box title="Aktivitas pemilik · 60 terbaru">
        <Journal limit={60} />
      </Box>
    </>
  )
}

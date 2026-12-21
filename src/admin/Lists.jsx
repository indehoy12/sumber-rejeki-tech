import { useState } from 'react'
import { Search, Download, Printer } from 'lucide-react'
import { useDesk } from './desk'
import {
  catalog,
  service,
  wa,
  safeLink,
  convert,
  display,
  stampDate,
  paid,
  balance,
  billStatus,
  amount,
  sum,
  publicEdits,
  number,
  id,
} from './model'
import { draft } from './fields'
import { download, localFile, excel } from './output'
import { WA, SCHEDULE } from './kitdata'
import marketing from './marketing.json'

export function Box({ title, action, children, extra = '' }) {
  return (
    <section className={'aBox ' + extra}>
      {title && (
        <header>
          <h2>{title}</h2>
          {action}
        </header>
      )}
      {children}
    </section>
  )
}
export function Empty({ children }) {
  return <div className="aEmpty">{children || 'Belum ada catatan. Gunakan tombol tambah untuk memulai.'}</div>
}
export function Badge({ children }) {
  const tone = ['Baru', 'Terlambat', 'Terbuka'].includes(children)
    ? 'alert'
    : ['Lunas', 'Final', 'Aktif', 'Selesai', 'Jadi proyek'].includes(children)
      ? 'good'
      : ''
  return <span className={'aTag ' + tone}>{children}</span>
}
export function Lines({ items, render, empty }) {
  return !items.length ? (
    <Empty>{empty}</Empty>
  ) : (
    <div className="aLines">
      {items.map((r, i) => (
        <div className="aLine" key={r.id || i}>
          {render(r, i)}
        </div>
      ))}
    </div>
  )
}
export function List({ items, title, render, filter = (x) => x.status, action, empty }) {
  const [q, search] = useState(''),
    [f, choose] = useState(''),
    [cap, more] = useState(20)
  const { get } = useDesk()
  const filtered = items.filter(
    (r) =>
      (!f || filter(r) === f) &&
      [
        r.name,
        r.org,
        r.code,
        r.pic,
        r.reach,
        r.category,
        r.service,
        service(r.service),
        get(r.client)?.name,
        get(r.project)?.name,
        r.source,
        r.need,
        r.mode,
      ]
        .join(' ')
        .toLowerCase()
        .includes(q.toLowerCase()),
  )
  const options = [...new Set(items.map(filter).filter(Boolean))]
  return (
    <Box title={title + ' · ' + filtered.length} action={action}>
      <div className="aTools">
        <label>
          <Search size={16} />
          <input
            aria-label="Cari"
            placeholder="Cari catatan…"
            value={q}
            onChange={(e) => search(e.target.value)}
          />
        </label>
        {!!options.length && (
          <select aria-label="Filter" value={f} onChange={(e) => choose(e.target.value)}>
            <option value="">Semua</option>
            {options.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        )}
      </div>
      <Lines
        items={filtered.slice(0, cap)}
        render={render}
        empty={items.length ? 'Tidak ada hasil yang cocok.' : empty}
      />
      {filtered.length > cap && <button onClick={() => more(cap + 20)}>Tampilkan lagi</button>}
    </Box>
  )
}
export function Copy({ text, label = 'Salin teks' }) {
  const { notify } = useDesk()
  return (
    <button
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text)
          notify('Teks disalin. Periksa sebelum dikirim.')
        } catch {
          prompt('Salin teks ini', text)
        }
      }}
    >
      {label}
    </button>
  )
}
export function LinkOut({ url, children }) {
  return safeLink(url) ? (
    <a className="aLink" href={safeLink(url)} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  ) : null
}
function Reply({ row }) {
  const url = wa(
    row.reach,
    'Halo ' +
      (row.pic || row.name) +
      ', kami dari Sumber Rejeki Tech. ' +
      (row.service ? 'Kami ingin menindaklanjuti kebutuhan ' + service(row.service) + '.' : ''),
  )
  return url ? (
    <LinkOut url={url}>WhatsApp</LinkOut>
  ) : row.reach?.includes('@') ? (
    <a className="aLink" href={'mailto:' + encodeURIComponent(row.reach)}>
      Email
    </a>
  ) : null
}
export function Registry() {
  const { current, of, edit, add, get, write, go, notify, busy } = useDesk()
  const rows = of(current),
    clients = of('client'),
    projects = of('project')
  async function make(r) {
    try {
      const changes = convert(r, clients)
      if (
        !confirm(
          'Jadikan proyek ' +
            changes[1].name +
            '? ' +
            (changes.length === 3
              ? 'Data klien baru akan dibuat.'
              : 'Klien dengan kontak sama akan digunakan.'),
        )
      )
        return
      if (await write(changes, 'Konversi · ' + changes[1].code)) go('project')
    } catch (e) {
      notify(e.message)
    }
  }
  const names = {
    client: 'Daftar klien',
    lead: 'Kotak masuk',
    project: 'Daftar pekerjaan',
    support: 'Tiket dukungan',
  }
  function render(r) {
    const owner = get(r.client),
      p = get(r.project)
    const myProjects = projects.filter((x) => x.client === r.id)
    const bills = of('bill').filter((x) => myProjects.some((y) => y.id === x.project))
    return (
      <>
        <div>
          <small>
            {r.code || r.category || r.source || 'SRT'} · {display(stampDate(r.stamp))}
          </small>
          <h3>
            {r.name} {r.org ? '· ' + r.org : ''}
          </h3>
          <p>
            {[owner?.name, p?.name, r.service ? service(r.service) : '', r.mode, r.pic, r.reach]
              .filter(Boolean)
              .join(' · ')}
          </p>
          {r.need && (
            <details>
              <summary>Lihat kebutuhan</summary>
              <p>{r.need}</p>
            </details>
          )}
          {current === 'project' && (
            <>
              <p>
                Target {display(r.target)} · {r.progress}% selesai
              </p>
              <progress value={r.progress || 0} max="100" />
              <p>{r.todo}</p>
            </>
          )}
          {r.next && <small>Tindak lanjut {display(r.next)}</small>}
          {current === 'client' && (
            <details>
              <summary>
                {myProjects.length} proyek · {amount(bills.reduce((n, x) => n + paid(x), 0))} diterima
              </summary>
              {myProjects.map((x) => (
                <button key={x.id} onClick={() => edit(x)}>
                  {x.code} · {x.name}
                </button>
              ))}
              {bills.map((x) => (
                <p key={x.id}>
                  {x.code} · {amount(paid(x))} · {billStatus(x)}
                </p>
              ))}
            </details>
          )}
          {current === 'support' && (
            <p>
              Tindak lanjut {display(r.due)} · Garansi sampai {display(r.warranty)}
            </p>
          )}
        </div>
        <Badge>{r.status}</Badge>
        <div className="aFlex">
          <button onClick={() => edit(r)}>Buka</button>
          <Reply row={r} />
          {current === 'lead' &&
            (!r.project ? (
              <button disabled={busy} className="aPrimary" onClick={() => make(r)}>
                Jadikan proyek
              </button>
            ) : (
              <button onClick={() => (p ? edit(p) : go('project'))}>Lihat proyek</button>
            ))}
          {current === 'client' && <button onClick={() => add('project', { client: r.id })}>+ Proyek</button>}
          {current === 'project' && (
            <>
              <button onClick={() => go('sop', r.id)}>SOP</button>
              <button onClick={() => add('document', { project: r.id })}>+ Dokumen</button>
              <button onClick={() => add('bill', { project: r.id, amount: r.value || '' })}>+ Invoice</button>
              <LinkOut url={r.link}>Hasil</LinkOut>
            </>
          )}
        </div>
      </>
    )
  }
  const exportRows = [
    [
      'Nama',
      'Proyek / kode',
      'Klien',
      'Kontak',
      'Layanan',
      'Asal',
      'Status',
      'Tindak lanjut',
      'Target',
      'Selesai',
      'Jam',
      'Revisi',
      'Skor',
      'Keterangan',
    ],
    ...rows.map((x) => [
      x.name,
      get(x.project)?.name || x.code,
      get(x.client)?.name || x.org,
      x.reach,
      service(x.service),
      x.source,
      x.status,
      x.next || x.due,
      x.target,
      x.done,
      x.hours,
      x.revisions,
      x.score,
      x.need || x.goal || x.note,
    ]),
  ]
  const exportData = () => download('SRT-' + current + '.xlsx', excel(exportRows))
  const exportCsv = () =>
    download(
      'SRT-' + current + '.csv',
      '\uFEFF' +
        exportRows
          .map((row) =>
            row
              .map(
                (v) =>
                  '"' +
                  String(v ?? '')
                    .replace(/^([=+@\-\t])/, "'$1")
                    .replaceAll('"', '""') +
                  '"',
              )
              .join(','),
          )
          .join('\r\n'),
      'text/csv;charset=utf-8',
    )
  return (
    <>
      <List
        title={names[current]}
        items={rows}
        render={render}
        action={
          <div className="aFlex">
            <button onClick={exportData}>Excel</button>
            <button onClick={exportCsv}>CSV</button>
          </div>
        }
      />
      {current === 'lead' && (
        <p className="aHint">
          Formulir website masuk otomatis. Tambahkan permintaan WhatsApp secara manual. Jangan buka tautan
          dari kontak yang belum diperiksa.
        </p>
      )}
    </>
  )
}
export function Catalogue() {
  const { of, edit, notify } = useDesk()
  const products = of('product')
  const items = catalog.map((x) => ({
    ...x,
    kind: 'product',
    id: 'item-' + x.slug,
    ...products.find((y) => y.slug === x.slug),
  }))
  function publish() {
    try {
      download('publik.json', JSON.stringify(publicEdits(products), null, 2))
    } catch (e) {
      notify(e.message)
    }
  }
  return (
    <>
      <p className="aHint">
        Perubahan adalah draf privat. Untuk menayangkan, ekspor publik.json, ganti src/data/publik.json, lalu
        bangun dan terbitkan kembali website. Periksa teks publik terlebih dahulu. Menyembunyikan produk juga
        menyembunyikan paket yang memuatnya.
      </p>
      <List
        items={items}
        title="Layanan dan paket"
        filter={(x) => x.group}
        action={
          <button onClick={publish}>
            <Download size={15} /> Ekspor publik
          </button>
        }
        render={(r) => (
          <>
            <div>
              <small>
                {r.category} {r.featured ? ' · Unggulan' : ''}
              </small>
              <h3>{r.name}</h3>
              <p>{r.desc}</p>
            </div>
            <Badge>{r.disabled ? 'Disembunyikan' : r.v ? 'Ada draf' : 'Aktif'}</Badge>
            <div className="aFlex">
              <a
                className="aLink"
                href={catalog.find((x) => x.slug === r.slug)?.demo || '/portfolio'}
                target="_blank"
                rel="noreferrer"
              >
                Pratinjau
              </a>
              <button onClick={() => edit(r)}>Edit</button>
            </div>
          </>
        )}
      />
    </>
  )
}
function Letter({ d }) {
  const { profile } = useDesk(),
    h = d.header || profile
  return (
    <article className="aLetter">
      <header>
        <img
          alt={h.name}
          src={/^data:image\/(png|jpeg|webp);base64,/.test(h.logo || '') ? h.logo : '/brand/tag.webp'}
        />
        <div>
          <b>{h.name}</b>
          <br />
          {h.site} · {h.phone}
          <br />
          {h.email}
          <br />
          {h.address}
        </div>
      </header>
      <h2>{d.name}</h2>
      <p>
        Nomor {d.code} · {display(d.date)}
        <br />
        Klien {d.recipient} · Revisi {d.revision} · {d.status}
      </p>
      <div className="aText">{d.body}</div>
      <div className="aSign">{d.sign}</div>
    </article>
  )
}
export function Documents() {
  const { of, edit } = useDesk()
  const [selected, pick] = useState('')
  const docs = of('document'),
    doc = docs.find((d) => d.id === selected) || docs[0]
  function revise(r) {
    const key = id(),
      root = r.parent || r.id
    const n =
      1 + Math.max(...docs.filter((x) => x.id === root || x.parent === root).map((x) => x.revision || 1))
    edit({
      ...r,
      id: key,
      v: 0,
      code: r.code.split('/R')[0] + '/R' + n,
      parent: root,
      revision: n,
      status: 'Draf',
    })
  }
  return (
    <>
      <List
        title="Arsip dan revisi"
        items={docs}
        render={(r) => (
          <>
            <div>
              <small>
                {r.code} · {display(r.date)}
              </small>
              <h3>{r.name}</h3>
              <p>
                {r.recipient} · Revisi {r.revision}
              </p>
            </div>
            <Badge>{r.status}</Badge>
            <div className="aFlex">
              <button onClick={() => pick(r.id)}>Pratinjau</button>
              <button onClick={() => edit(r)}>{r.status === 'Final' ? 'Lihat' : 'Edit'}</button>
              <button onClick={() => revise(r)}>Revisi</button>
            </div>
          </>
        )}
      />
      {doc && (
        <Box
          title={'Pratinjau · ' + doc.code}
          extra="aPrintable"
          action={
            <div className="aFlex">
              <button
                onClick={() =>
                  download(
                    'Dokumen-' + doc.id + '.txt',
                    [doc.name, doc.code, doc.date, doc.recipient, doc.body, doc.sign].join('\n\n'),
                    'text/plain',
                  )
                }
              >
                Teks
              </button>
              <Copy text={[doc.name, doc.code, doc.body, doc.sign].join('\n\n')} />
              <button onClick={() => window.print()} className="aPrimary">
                <Printer size={15} /> Cetak / PDF
              </button>
            </div>
          }
        >
          <Letter d={doc} />
        </Box>
      )}
    </>
  )
}
export function Billing() {
  const { of, get, edit, profile, add, write } = useDesk()
  async function voidPayment(b, p) {
    const reason = prompt(
      'Alasan koreksi pembayaran. Riwayat tetap tersimpan. Dokumen lama perlu direvisi terpisah.',
    )
    if (!reason?.trim()) return
    await write(
      [
        {
          ...b,
          payments: b.payments.map((x) =>
            x.id === p.id ? { ...x, voided: true, voidReason: reason.trim().slice(0, 300) } : x,
          ),
        },
      ],
      'Koreksi pembayaran ' + b.code,
    )
  }
  const all = of('bill')
  function create(b, p) {
    const receipt = !!p
    const body = receipt
      ? 'Telah diterima dari ' +
        get(get(b.project)?.client)?.name +
        ' sejumlah ' +
        amount(p.amount) +
        '.\n\nUntuk ' +
        b.name +
        ' sesuai tagihan ' +
        b.code +
        '.\nDiterima pada ' +
        display(p.date) +
        ' melalui ' +
        p.method +
        '.\nReferensi ' +
        (p.ref || '—') +
        '.\n\nSisa tagihan saat dokumen dibuat ' +
        amount(balance(b)) +
        '.'
      : b.name +
        '\n\nNilai tagihan     ' +
        amount(b.amount) +
        '\nDiterima           ' +
        amount(paid(b)) +
        '\nSisa tagihan     ' +
        amount(balance(b)) +
        '\nJatuh tempo    ' +
        display(b.due) +
        '\n\nTujuan pembayaran\n' +
        (profile.bank || '[Lengkapi tujuan pembayaran]') +
        '\n\nGunakan nomor tagihan ' +
        b.code +
        ' sebagai referensi.'
    const key = id()
    add('document', {
      id: key,
      code: number(receipt ? 'KWT' : 'INV', key),
      project: b.project,
      name: receipt ? 'Kuitansi' : 'Tagihan ' + b.code,
      template: receipt ? '5' : '4',
      body,
      sign: profile.name + '\n\n\n' + (profile.signature || '[Nama penanggung jawab]'),
    })
  }
  return (
    <>
      <div className="aStats">
        {[
          ['Ditagihkan', sum(all)],
          ['Diterima', all.reduce((s, b) => s + paid(b), 0)],
          ['Sisa', all.reduce((s, b) => s + balance(b), 0)],
          [
            'Lewat tempo',
            all.filter((b) => billStatus(b) === 'Terlambat').reduce((s, b) => s + balance(b), 0),
          ],
        ].map(([k, n]) => (
          <div key={k}>
            <small>{k}</small>
            <strong>{amount(n)}</strong>
          </div>
        ))}
      </div>
      <List
        items={all}
        filter={billStatus}
        title="Daftar tagihan"
        render={(r) => (
          <>
            <div>
              <small>
                {r.code} · {get(r.project)?.name} · Tempo {display(r.due)}
              </small>
              <h3>{r.name}</h3>
              <p>
                Tagihan {amount(r.amount)} · Sisa {amount(balance(r))}
              </p>
              {r.payments.map((p) => (
                <details key={p.id}>
                  <summary>
                    {display(p.date)} · {amount(p.amount)} · {p.method} {p.voided ? '· Dibatalkan' : ''}
                  </summary>
                  <p>
                    {p.ref} {p.note} {get(p.file)?.name}
                  </p>
                  {p.voided ? (
                    <p>Dibatalkan · {p.voidReason}</p>
                  ) : (
                    <div className="aFlex">
                      <button onClick={() => create(r, p)}>Buat kuitansi</button>
                      <button onClick={() => voidPayment(r, p)}>Koreksi</button>
                    </div>
                  )}
                </details>
              ))}
            </div>
            <Badge>{billStatus(r)}</Badge>
            <div className="aFlex">
              <button onClick={() => edit(r)}>Buka</button>
              {!!balance(r) && (
                <button
                  className="aPrimary"
                  onClick={() => edit(draft('payment', profile, { amount: balance(r) }), r)}
                >
                  Catat bayar
                </button>
              )}
              <button onClick={() => create(r)}>Buat dokumen</button>
              {balance(r) > 0 && (
                <Copy
                  label="Pengingat"
                  text={
                    'Halo, berikut pengingat tagihan ' +
                    r.code +
                    ' dengan sisa ' +
                    amount(balance(r)) +
                    ' dan jatuh tempo ' +
                    display(r.due) +
                    '. Mohon konfirmasi jika sudah ditransfer. Terima kasih.'
                  }
                />
              )}
            </div>
          </>
        )}
      />
    </>
  )
}
export function FileRoom() {
  const { of, get, edit, user, notify } = useDesk()
  async function open(r) {
    try {
      const file = await localFile(user.uid, 'get', r.storageId)
      if (!file) return notify('Lampiran hanya ada di perangkat dan browser asal.')
      download(r.filename, file)
    } catch {
      notify('Tidak dapat membuka penyimpanan browser.')
    }
  }
  return (
    <>
      <p className="aHint">
        Lampiran lokal tidak ikut sinkronisasi atau backup JSON. Simpan berkas asli di folder pribadi. Untuk
        akses lintas perangkat, gunakan tautan HTTPS dengan izin terbatas.
      </p>
      <List
        title="Arsip proyek"
        items={of('file')}
        filter={(r) => get(r.project)?.name || 'Umum'}
        render={(r) => (
          <>
            <div>
              <small>{get(r.project)?.name || 'Umum'}</small>
              <h3>{r.name}</h3>
              <p>
                {r.filename} {r.size ? Math.ceil(r.size / 1024) + ' KB' : ''}
              </p>
            </div>
            <Badge>{r.category}</Badge>
            <div className="aFlex">
              <LinkOut url={r.link}>Kunjungi</LinkOut>
              {r.storageId && (
                <button onClick={() => open(r)}>
                  <Download size={15} />
                  Lokal
                </button>
              )}
              <button onClick={() => edit(r)}>Edit</button>
            </div>
          </>
        )}
      />
    </>
  )
}
export function Marketing() {
  const { of, get, add, edit, write, busy, notify } = useDesk()
  const [leads, loadLeads] = useState([])
  async function readList(event) {
    const file = event.target.files[0]
    event.target.value = ''
    if (!file) return
    try {
      if (file.size > 60000) throw Error()
      const values = JSON.parse(await file.text())
      if (
        !Array.isArray(values) ||
        !values.every(
          (row) =>
            Array.isArray(row) &&
            row.length === 5 &&
            row.every((s) => typeof s === 'string') &&
            safeLink(row[4]),
        )
      )
        throw Error()
      loadLeads(values)
    } catch {
      notify('Pilih REFERENSI-MITRA.json dari ZIP sumber.')
    }
  }
  const plan = get('campaign') || { id: 'campaign', kind: 'campaign', days: [] }
  const members = of('partner'),
    projs = of('project')
  const [chosen, set] = useState('')
  const p = get(chosen),
    c = get(p?.client)
  const dict = {
    KLIEN: c?.name,
    PIC: c?.pic,
    LAYANAN: service(p?.service),
    ID: p?.code,
    LINK: location.origin + (catalog.find((x) => x.slug === p?.service)?.demo || '/portfolio'),
  }
  return (
    <>
      <List
        title="Daftar mitra"
        items={members}
        render={(r) => (
          <>
            <div>
              <h3>{r.name}</h3>
              <p>
                {r.segment} · {service(r.service)} · {display(r.next)}
              </p>
            </div>
            <Badge>{r.status}</Badge>
            <div className="aFlex">
              <LinkOut url={r.link}>Sumber</LinkOut>
              <Reply row={r} />
              <button onClick={() => edit(r)}>Buka</button>
              <button
                onClick={() =>
                  add('lead', {
                    name: r.pic || r.name,
                    reach: r.reach || '',
                    org: r.name,
                    service: r.service,
                    source: 'Mitra EO/WO',
                  })
                }
              >
                Konsultasi
              </button>
            </div>
          </>
        )}
      />
      <Box title="Referensi calon mitra · Pekalongan">
        <p>
          Hasil riset 21 Desember 2026. Verifikasi sumber sebelum menghubungi. Belum ada persetujuan kerja
          sama.
        </p>
        <label className="aLink">
          Buka REFERENSI-MITRA.json dari ZIP
          <input type="file" hidden aria-label="Buka referensi" accept=".json" onChange={readList} />
        </label>
        {!!leads.length && (
          <details>
            <summary>{leads.length} referensi</summary>
            {leads.map(([name, segment, slug, message, link]) => (
              <div className="aLine" key={name}>
                <div>
                  <h3>{name}</h3>
                  <p>{message}</p>
                </div>
                <LinkOut url={link}>Sumber</LinkOut>
                <button
                  disabled={members.some((x) => x.name === name)}
                  onClick={() => add('partner', { name, segment, message, link, service: 'paket-' + slug })}
                >
                  Tambahkan
                </button>
              </div>
            ))}
          </details>
        )}
      </Box>
      <Box title="Rencana promosi · 14 hari">
        {SCHEDULE.map((t, i) => (
          <label className="aCheck" key={i}>
            <input
              type="checkbox"
              disabled={busy}
              checked={plan.days.includes(i)}
              onChange={(e) =>
                write(
                  [
                    {
                      ...plan,
                      days: e.target.checked ? [...plan.days, i] : plan.days.filter((x) => x !== i),
                    },
                  ],
                  'Promosi hari ' + (i + 1),
                )
              }
            />
            Hari {i + 1} · {t}
          </label>
        ))}
      </Box>
      <Box title="Balasan WhatsApp dan email">
        <select value={chosen} onChange={(e) => set(e.target.value)}>
          <option value="">Pilih proyek untuk isi otomatis</option>
          {projs.map((x) => (
            <option value={x.id} key={x.id}>
              {x.name}
            </option>
          ))}
        </select>
        {WA.map(([k, t]) => {
          const content = t.replace(/\[([A-Z]+)\]/g, (s, key) => dict[key] || s)
          return (
            <details key={k}>
              <summary>{k}</summary>
              <p>{content}</p>
              <Copy text={content} />
              <Copy
                label="Salin email"
                text={
                  'Perihal · ' +
                  k +
                  ' — ' +
                  (p?.name || 'SRT') +
                  '\n\nYth. ' +
                  (c?.name || '[klien]') +
                  ',\n\n' +
                  content +
                  '\n\nSalam,\nSumber Rejeki Tech'
                }
              />
            </details>
          )
        })}
      </Box>
      <Box title="Materi publikasi">
        {marketing.map(([day, b, h, , cap, tags, slug, shot]) => (
          <details key={day}>
            <summary>
              Hari {day} · {b}
            </summary>
            <p>{cap}</p>
            <p>Video · {shot}</p>
            <Copy
              label="Salin caption"
              text={[
                h.replace('|', ' '),
                cap,
                tags,
                location.origin + (catalog.find((x) => x.slug === slug)?.demo || '/portfolio'),
              ].join('\n\n')}
            />
          </details>
        ))}
      </Box>
    </>
  )
}

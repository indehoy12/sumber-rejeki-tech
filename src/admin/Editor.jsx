import { useState, useRef, useEffect } from 'react'
import { Trash2, X, Save } from 'lucide-react'
import { schema, packageChoices } from './fields'
import { T } from './documents'
import {
  service,
  now,
  display,
  validate,
  number,
  titleMap,
  appendPayment,
  agenda,
  clashes,
  balance,
  amount,
  id,
} from './model'
import { localFile } from './output'
import { useDesk } from './desk'

function Field({ spec, r, change, locked }) {
  const [k, label, type = 'text', required = false, max = 200, min = 0, step = 1] = spec
  const props = {
    name: k,
    value: r[k] ?? '',
    onChange: (e) => change(k, e.target.value),
    required,
    disabled: locked,
  }
  if (type === 'check')
    return (
      <label className="aCheck">
        <input name={k} type="checkbox" checked={!!r[k]} onChange={(e) => change(k, e.target.checked)} />
        {label}
      </label>
    )
  if (type === 'multi')
    return (
      <details className="aWide">
        <summary>
          {label} · {r.items.length} terpilih
        </summary>
        {packageChoices.map((p) => (
          <label className="aCheck" key={p.slug}>
            <input
              type="checkbox"
              checked={r.items.includes(p.slug)}
              onChange={(e) =>
                change(k, e.target.checked ? [...r.items, p.slug] : r.items.filter((x) => x !== p.slug))
              }
            />
            {p.name}
          </label>
        ))}
      </details>
    )
  return (
    <label className={type === 'area' ? 'aWide' : ''}>
      {label}
      {required ? ' *' : ''}
      {Array.isArray(type) ? (
        <select {...props}>
          <option value="">Pilih…</option>
          {type.map((z) =>
            Array.isArray(z) ? (
              <option key={z[0]} value={z[0]}>
                {z[1]}
              </option>
            ) : (
              <option key={z}>{z}</option>
            ),
          )}
        </select>
      ) : type === 'area' ? (
        <textarea {...props} rows={k === 'body' ? 16 : 3} maxLength={spec[4] || 4000} />
      ) : (
        <input {...props} type={type} {...(type === 'number' ? { min, max, step } : { maxLength: max })} />
      )}
    </label>
  )
}
export default function Editor({ panel }) {
  const { rows, of, get, profile, write, close, notify, user, busy, toast } = useDesk()
  const { row, invoice } = panel
  function fill(r) {
    const p = get(r.project) || {},
      c = get(p.client) || {}
    const [name, tag, text] = T[+r.template]
    const map = {
      KLIEN: c.name,
      PIC: c.pic,
      ID: p.code,
      LAYANAN: service(p.service),
      TUJUAN: p.goal,
      RUANG: p.scope,
      BATAS: p.limit,
      TARGET: p.target ? display(p.target) : '',
    }
    const body = text.replace(/\[([A-Z]+)\]/g, (m, k) => map[k] || m)
    return {
      ...r,
      name,
      body,
      code: number(tag, r.id),
      sign:
        profile.name +
        '\n\n\n' +
        (profile.signature || '[Nama dan jabatan]') +
        (+r.template === 4 || +r.template === 5 ? '' : '                      Pihak klien [nama]'),
    }
  }
  const [r, set] = useState(() => (row.kind === 'document' && !row.body ? fill(row) : row))
  const [file, attach] = useState()
  const [error, warn] = useState('')
  const dirty = useRef(false)
  const dialog = useRef()
  const kind = r.kind,
    doc = kind === 'document',
    isPayment = kind === 'payment'
  const frozen = doc && row.status === 'Final' && row.v
  const fields = schema(r, of)
  useEffect(() => {
    const el = dialog.current
    el.showModal()
    const leave = (e) => {
      if (dirty.current) {
        e.preventDefault()
        e.returnValue = true
      }
    }
    window.addEventListener('beforeunload', leave)
    return () => {
      el.close()
      window.removeEventListener('beforeunload', leave)
    }
  }, [])
  function dismiss() {
    if (!busy && (!dirty.current || confirm('Tinggalkan perubahan yang belum disimpan?'))) close()
  }
  function change(k, v) {
    const next = { ...r, [k]: v }
    if (doc && ['template', 'project'].includes(k)) {
      if ((dirty.current || row.v) && !confirm('Ganti isi dokumen dengan templat baru?')) return
      set(fill(next))
    } else set(next)
    dirty.current = true
  }
  async function remove() {
    if (
      rows.some(
        (x) =>
          x.id !== r.id &&
          [x.project, x.client, x.parent, ...(x.payments || []).map((p) => p.file)].includes(r.id),
      )
    )
      return warn('Catatan masih dirujuk. Periksa dan pisahkan catatan terkait terlebih dahulu.')
    if (r.payments?.length) return warn('Invoice dengan riwayat pembayaran dipertahankan.')
    if (!confirm('Hapus catatan ini secara permanen?')) return
    if (await write([{ ...r, _del: true }], 'Hapus ' + titleMap[kind])) {
      if (r.storageId)
        await localFile(user.uid, 'delete', r.storageId).catch(() =>
          notify('Hapus lampiran lokal secara manual.'),
        )
      close()
    }
  }
  async function submit(e) {
    e.preventDefault()
    if (busy || frozen) return
    warn('')
    const data = { ...r }
    let storage
    try {
      for (const [k, label, t, req] of fields) {
        if (typeof data[k] === 'string') data[k] = data[k].trim()
        if (req && (data[k] === '' || data[k] == null)) throw Error('Lengkapi ' + label)
        if (t === 'number' && data[k] !== '' && data[k] != null) data[k] = Number(data[k])
      }
      if (isPayment) {
        if (await write([appendPayment(invoice, data)], 'Pembayaran ' + invoice.code)) close()
        return
      }
      if (data.service !== row.service && row.steps?.length) {
        if (!confirm('Perubahan layanan mengulang checklist SOP. Lanjutkan?')) return
        data.steps = []
      }
      const log = [data.status !== row.status ? data.status : '', data.log, data.revisionNote]
        .filter(Boolean)
        .join(' · ')
      if (log) data.history = [...(row.history || []), { day: now(), text: log }]
      delete data.log
      delete data.revisionNote
      if (doc) {
        data.header = {
          name: profile.name,
          email: profile.email,
          phone: profile.phone,
          site: profile.site,
          address: profile.address || '',
          logo: profile.logo || '',
        }
        const p = get(data.project)
        data.recipient = get(p?.client)?.name || ''
      }
      validate(data, rows)
      if (
        kind === 'event' &&
        data.status !== 'Batal' &&
        clashes(agenda(rows), { ...data, r: data }).length &&
        !confirm('Jadwal bertabrakan. Tetap simpan?')
      )
        return
      if (file) {
        if (kind === 'profile') {
          if (!['image/png', 'image/webp', 'image/jpeg'].includes(file.type) || file.size > 85000)
            throw Error('Gunakan logo PNG, JPG atau WebP maksimal 85 KB.')
          data.logo = await new Promise((resolve, reject) => {
            const f = new FileReader()
            f.onload = () => resolve(f.result)
            f.onerror = reject
            f.readAsDataURL(file)
          })
        } else {
          if (file.size > 25 * 1024 * 1024)
            throw Error('File maksimal 25 MB. Gunakan tautan privat untuk berkas besar.')
          storage = id()
          await localFile(user.uid, 'put', storage, file)
          data.storageId = storage
          data.filename = file.name
          data.size = file.size
        }
      }
      if (kind === 'file' && !data.storageId && !data.link)
        throw Error('Tambahkan berkas lokal atau tautan privat.')
      if (
        await write(
          [data],
          (data.v ? 'Perbarui ' : 'Tambah ') + titleMap[kind] + ' · ' + (data.code || data.id.slice(0, 7)),
        )
      ) {
        if (storage && row.storageId) await localFile(user.uid, 'delete', row.storageId).catch(() => {})
        close()
      } else if (storage) await localFile(user.uid, 'delete', storage)
    } catch (ex) {
      warn(ex.message || 'Tidak dapat menyimpan lampiran.')
    }
  }
  return (
    <dialog
      className="aDlg"
      ref={dialog}
      onCancel={(e) => {
        e.preventDefault()
        dismiss()
      }}
    >
      <form onSubmit={submit}>
        <header>
          <div>
            <span className="aOver">Sumber Rejeki Tech</span>
            <h2>
              {isPayment
                ? 'Catat pembayaran'
                : (frozen ? 'Lihat ' : r.v ? 'Edit ' : 'Tambah ') + titleMap[kind]}
            </h2>
          </div>
          <button type="button" aria-label="Tutup" onClick={dismiss}>
            <X size={20} />
          </button>
        </header>
        <section>
          {isPayment && (
            <p className="aHint">
              {invoice.code} · Sisa {amount(balance(invoice))}. Catat dana yang sudah diterima.
            </p>
          )}
          {kind === 'project' && !of('client').length && (
            <p className="aHint">Buat klien dahulu di menu Klien.</p>
          )}
          {doc && (
            <p className="aHint">
              Lengkapi bagian [kurung] sebelum final. Nomor revisi {r.revision}. Tinjau perjanjian bersama
              pihak terkait.
            </p>
          )}
          {kind === 'money' && (
            <p className="aHint">Pembayaran invoice masuk otomatis. Jangan dicatat dua kali di sini.</p>
          )}
          {kind === 'product' && (
            <p className="aHint">
              Hanya kolom publik yang diekspor. Jangan isi harga, data klien atau kunci akses. Tautan demo
              tetap mengikuti proyek sumber.
            </p>
          )}
          {kind === 'profile' && (
            <p className="aHint">
              Informasi ini dipakai untuk dokumen privat. Kontak website publik dikelola terpisah.
            </p>
          )}
          <div className="aGrid">
            {fields.map((f) => (
              <Field key={f[0]} spec={f} r={r} change={change} locked={!!frozen} />
            ))}
            {['profile', 'file'].includes(kind) && (
              <label className="aWide">
                {kind === 'profile' ? 'Logo kop surat (maks. 85 KB)' : 'Berkas lokal (maks. 25 MB)'}
                <input
                  type="file"
                  accept={kind === 'profile' ? 'image/jpeg,image/png,image/webp' : undefined}
                  onChange={(e) => {
                    attach(e.target.files[0])
                    dirty.current = true
                  }}
                />
                {kind === 'file' && (
                  <small>
                    Isi file disimpan hanya di browser ini. Nama dan tautan tersinkron. Simpan salinan
                    terpisah.
                  </small>
                )}
              </label>
            )}
            {r.logo && (
              <button type="button" onClick={() => change('logo', '')}>
                Kembalikan logo SRT
              </button>
            )}
          </div>
          {!!r.history?.length && (
            <details>
              <summary>Riwayat · {r.history.length}</summary>
              {r.history
                .slice()
                .reverse()
                .map((h, i) => (
                  <p key={i}>
                    {display(h.day)} · {h.text}
                  </p>
                ))}
            </details>
          )}
        </section>
        <footer>
          {toast && (
            <p className="aWide" role="status">
              {toast}
            </p>
          )}
          {error && (
            <p role="alert" className="aWide">
              {error}
            </p>
          )}
          {!!row.v && !['profile', 'product'].includes(kind) && !frozen && (
            <button disabled={busy} className="aDanger" type="button" onClick={remove}>
              <Trash2 size={15} /> Hapus
            </button>
          )}
          <button type="button" onClick={dismiss}>
            Tutup
          </button>
          {!frozen && (
            <button disabled={busy} className="aPrimary" type="submit">
              <Save size={15} /> {busy ? 'Menyimpan…' : 'Simpan'}
            </button>
          )}
        </footer>
      </form>
    </dialog>
  )
}

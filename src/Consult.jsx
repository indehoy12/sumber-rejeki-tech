import { useSearchParams, Link } from 'react-router-dom'
import { useState, useEffect, useRef } from 'react'
import { configuration, practice, sendLead, uid } from './cloud'
import { SITE, waLink } from './config/site'
import { modes, groupInfo, inventory } from './data/library'
import { useLanguage } from './hooks/useLanguage'
import { available as bundles } from './data/bundles'
import Seo from './components/Seo'
export default function Consult() {
  const [q] = useSearchParams(),
    list = inventory.filter((p) => !p.disabled),
    en = useLanguage().lang === 'en'
  const [ready, setReady] = useState(false)
  const [withAppCheck, setWithAppCheck] = useState(false)
  const [via, setVia] = useState('wa')
  const attempt = useRef(null)
  useEffect(() => {
    let alive = true
    configuration().then((cfg) => {
      if (alive && cfg) {
        setReady(true)
        setWithAppCheck(Boolean(cfg.appCheckSiteKey))
        setVia('form')
      }
    })
    return () => {
      alive = false
    }
  }, [])
  const startBundle = bundles.find((x) => x.slug === q.get('paket'))
  const [slug, select] = useState(
    startBundle ? 'paket-' + startBundle.slug : list.find((x) => x.slug === q.get('produk'))?.slug || '',
  )
  const bundle = bundles.find((x) => 'paket-' + x.slug === slug)
  const [mode, change] = useState(modes.find((x) => x[0] === q.get('mode'))?.[0] || '')
  const [msg, show] = useState(''),
    [busy, wait] = useState(false)
  const p = list.find((x) => x.slug === slug),
    product =
      (bundle
        ? en
          ? 'Bundle · ' + bundle.en
          : 'Paket ' + bundle.name
        : p?.name || (en ? 'General' : 'Umum')) +
      (p?.time && mode ? ' · ' + modes.find((m) => m[0] === mode)[1] : '')
  const intro =
    (en ? 'Hello SRT, I am interested in ' : 'Halo SRT, saya ingin berkonsultasi tentang ') + product + '.'
  async function submit(e) {
    e.preventDefault()
    const f = e.target,
      d = Object.fromEntries(new FormData(f))
    if (d.website || busy) return
    const text = [intro, d.nama, d.organization, d.reach, d.need].filter(Boolean).join('\n')
    if (d.via === 'wa') {
      window.open(waLink(text), '_blank', 'noopener,noreferrer')
      show(en ? 'Press Send in WhatsApp to finish.' : 'Lanjutkan dengan menekan Kirim di WhatsApp.')
      return
    }
    const reach = d.reach.trim().includes('@') ? d.reach.trim() : d.reach.replace(/[\s().-]/g, '')
    if (!(/^[^ @]+@[^ @]+[.][^ @]+$/.test(reach) || /^\+?[0-9]{8,16}$/.test(reach))) {
      show(en ? 'Use a valid email or WhatsApp number.' : 'Gunakan email atau nomor WhatsApp yang valid.')
      return
    }
    if (d.nama.trim().length < 2 || d.need.trim().length < 10) {
      show(
        en
          ? 'Enter a name and at least 10 characters of detail.'
          : 'Isi nama dan kebutuhan minimal 10 karakter.',
      )
      return
    }
    wait(true)
    show(en ? 'Sending…' : 'Mengirim…')
    let timer
    try {
      const data = {
        name: d.nama.trim(),
        org: d.organization.trim(),
        reach,
        need: d.need.trim(),
        service: slug || 'umum',
        mode: p?.time ? mode : '',
      }
      const key = JSON.stringify(data)
      if (attempt.current?.key !== key) attempt.current = { key, id: uid() }
      await Promise.race([
        sendLead(data, attempt.current.id),
        new Promise((_, reject) => {
          timer = setTimeout(() => reject(new Error('timeout')), 22000)
        }),
      ])
      attempt.current = null
      f.reset()
      show(
        practice
          ? 'Latihan tersimpan di browser ini.'
          : en
            ? 'Request received.'
            : 'Terima kasih. Permintaan konsultasi sudah diterima.',
      )
    } catch {
      show(
        en
          ? 'Not confirmed. Try WhatsApp.'
          : 'Pengiriman belum terkonfirmasi. Pilih WhatsApp untuk melanjutkan.',
      )
      setVia('wa')
    } finally {
      clearTimeout(timer)
      wait(false)
    }
  }
  return (
    <section className="wash">
      <Seo title={en ? 'Contact' : 'Konsultasi'} />
      <div className="wrap pair blockpad">
        <div>
          <span className="over">{en ? 'Contact us' : 'Hubungi kami'}</span>
          <h1>{en ? 'Tell us about your plans' : 'Ceritakan kebutuhan Anda'}</h1>
          <p>
            {en
              ? 'Include dates, audience size or desired features for a tailored quote.'
              : 'Sebutkan fitur yang dibutuhkan, target waktu, atau jumlah peserta agar kami bisa menyiapkan penawaran yang sesuai.'}
          </p>
          <div className="actions">
            <a href={waLink(intro)} className="textlink" target="_blank" rel="noreferrer">
              WhatsApp {SITE.phoneDisplay}
            </a>
          </div>
          <p>
            <a href={'mailto:' + SITE.email + '?subject=' + encodeURIComponent(product)}>{SITE.email}</a>
          </p>
          <Link className="textlink" to="/portfolio">
            {en ? 'Browse demos' : 'Lihat galeri demo'} →
          </Link>
        </div>
        <form className="sheet card" onSubmit={submit}>
          {practice && <p>Latihan lokal. Gunakan data fiktif.</p>}
          <input name="website" hidden tabIndex="-1" autoComplete="off" />
          <label>
            {en ? 'Service' : 'Layanan'}
            <select
              value={slug}
              onChange={(e) => {
                select(e.target.value)
                change('')
              }}
            >
              <option value="">{en ? 'Help me choose' : 'Bantu saya memilih'}</option>
              <optgroup label={en ? 'Bundles' : 'Paket layanan'}>
                {bundles.map((x) => (
                  <option key={x.slug} value={'paket-' + x.slug}>
                    {en ? 'Bundle · ' + x.en : 'Paket ' + x.name}
                  </option>
                ))}
              </optgroup>
              {Object.entries(groupInfo).map(([k, n]) => (
                <optgroup key={k} label={n[en ? 3 : 0]}>
                  {list
                    .filter((x) => x.group === k)
                    .map((a) => (
                      <option key={a.slug} value={a.slug}>
                        {a.name}
                        {a.custom ? (en ? ' · by request' : ' · sesuai kebutuhan') : ''}
                      </option>
                    ))}
                </optgroup>
              ))}
            </select>
          </label>
          {p?.time && (
            <label>
              Mode
              <select value={mode} onChange={(e) => change(e.target.value)}>
                <option value="">Pilih bersama SRT</option>
                {modes.map((m) => (
                  <option key={m[0]} value={m[0]}>
                    {m[en ? 3 : 1]}
                  </option>
                ))}
              </select>
            </label>
          )}
          <label>
            {en ? 'Name' : 'Nama'}
            <input name="nama" required maxLength="100" autoComplete="name" pattern=".*\S.*" />
          </label>
          <label>
            {en ? 'Company (optional)' : 'Instansi (opsional)'}
            <input name="organization" maxLength="140" />
          </label>
          <label>
            {en ? 'Email or WhatsApp' : 'Email atau WhatsApp'}
            <input name="reach" required maxLength="160" minLength="6" />
          </label>
          <label>
            {en ? 'Project details' : 'Kebutuhan'}
            <textarea
              name="need"
              rows="4"
              required
              maxLength="2200"
              placeholder={
                bundle
                  ? en
                    ? bundle.prepareEn
                    : bundle.prepare
                  : en
                    ? 'Tell us your preferred date, audience or features'
                    : 'Ceritakan target waktu, jumlah peserta atau fitur yang dibutuhkan'
              }
            />
          </label>
          <label>
            {en ? 'Send via' : 'Kirim melalui'}
            <select name="via" value={via} onChange={(e) => setVia(e.target.value)}>
              <option value="wa">WhatsApp</option>
              {ready && <option value="form">{en ? 'Contact form' : 'Formulir website'}</option>}
            </select>
          </label>
          {ready && withAppCheck && via === 'form' && (
            <small>
              {en ? 'Protected by Google reCAPTCHA.' : 'Dilindungi Google reCAPTCHA.'}{' '}
              <a
                className="underline"
                href="https://policies.google.com/privacy"
                target="_blank"
                rel="noreferrer"
              >
                {en ? 'Privacy' : 'Privasi'}
              </a>{' '}
              ·{' '}
              <a
                className="underline"
                href="https://policies.google.com/terms"
                target="_blank"
                rel="noreferrer"
              >
                {en ? 'Terms' : 'Ketentuan'}
              </a>
            </small>
          )}
          <small>
            {en
              ? 'Your details are used to respond to your enquiry.'
              : 'Kontak dan rincian proyek digunakan untuk menanggapi permintaan Anda.'}{' '}
            <Link to="/privacy" className="underline">
              {en ? 'Privacy' : 'Privasi'}
            </Link>
          </small>
          <button disabled={busy} className="btn">
            {busy
              ? '…'
              : via === 'form'
                ? en
                  ? 'Send request'
                  : 'Kirim konsultasi'
                : en
                  ? 'Continue'
                  : 'Lanjutkan'}
          </button>
          <div role="status">{msg}</div>
        </form>
      </div>
    </section>
  )
}

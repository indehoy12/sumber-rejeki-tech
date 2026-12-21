import { useState, useRef, useEffect } from 'react'
import {
  PanelsTopLeft,
  Inbox,
  Users,
  BriefcaseBusiness,
  Package,
  Files,
  ReceiptText,
  Wallet,
  CalendarDays,
  FolderOpen,
  ListChecks,
  LifeBuoy,
  Megaphone,
  ChartColumn,
  Settings,
  LogOut,
  Menu,
  X,
  Plus,
  Bell,
} from 'lucide-react'
import { Desk } from './desk'
import { defaults, draft } from './fields'
import { now, agenda, titleMap, display } from './model'
import { practice, describe } from '../cloud'
import Editor from './Editor'
import { Registry, Billing, Documents, Catalogue, FileRoom, Marketing } from './Lists'
import { Overview, Finance, Calendar, Procedures, Reports, Preferences } from './Pages'

const pages = [
  ['home', 'Ringkasan', PanelsTopLeft, Overview],
  ['lead', 'Konsultasi', Inbox, Registry],
  ['client', 'Klien', Users, Registry],
  ['project', 'Proyek', BriefcaseBusiness, Registry],
  ['product', 'Produk & paket', Package, Catalogue],
  ['document', 'Dokumen', Files, Documents],
  ['bill', 'Invoice & pembayaran', ReceiptText, Billing],
  ['money', 'Keuangan', Wallet, Finance],
  ['event', 'Kalender', CalendarDays, Calendar],
  ['file', 'Berkas', FolderOpen, FileRoom],
  ['sop', 'SOP', ListChecks, Procedures],
  ['support', 'Garansi & bantuan', LifeBuoy, Registry],
  ['partner', 'Promosi & mitra', Megaphone, Marketing],
  ['report', 'Laporan', ChartColumn, Reports],
  ['settings', 'Pengaturan', Settings, Preferences],
]
const pageHash = () => location.hash.slice(1).split('/')[0]
export default function Workspace({ api, user, rows, log, logout }) {
  const [page, select] = useState(pageHash)
  const [focus, setFocus] = useState('')
  const [panel, setPanel] = useState(null)
  const [toast, show] = useState('')
  const [busy, setBusy] = useState(false)
  const [drawer, open] = useState(false)
  const [offline, setOffline] = useState(!navigator.onLine)
  const timer = useRef()
  const lock = useRef(false)
  useEffect(() => {
    const nav = () => {
      select(pageHash())
      open(false)
      window.scrollTo(0, 0)
    }
    const net = () => setOffline(!navigator.onLine)
    addEventListener('hashchange', nav)
    addEventListener('online', net)
    addEventListener('offline', net)
    return () => {
      removeEventListener('hashchange', nav)
      removeEventListener('online', net)
      removeEventListener('offline', net)
      clearTimeout(timer.current)
    }
  }, [])
  const [current, title, Icon, Page] = pages.find((x) => x[0] === page) || pages[0]
  function go(p, k = '') {
    setFocus(k)
    location.assign('#' + p)
    open(false)
    select(p)
    window.scrollTo(0, 0)
  }
  const get = (k) => rows.find((r) => r.id === k)
  const of = (kind) => rows.filter((r) => r.kind === kind).sort((a, b) => b.stamp - a.stamp)
  const profile = { ...defaults, ...get('profile') }
  function notify(t) {
    show(t)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => show(''), 4600)
  }
  async function write(changes, label) {
    if (lock.current) return false
    lock.current = true
    setBusy(true)
    try {
      if (!changes.length) throw Error('Tidak ada perubahan.')
      for (let i = 0; i < changes.length; i += 70) await api.save(changes.slice(i, i + 70), label)
      notify('Tersimpan · ' + label)
      return true
    } catch (e) {
      notify(describe(e) + (changes.length > 70 ? ' Cek data yang masuk sebelum mengulangi.' : ''))
      return false
    } finally {
      lock.current = false
      setBusy(false)
    }
  }
  function edit(row, invoice) {
    show('')
    setPanel({ row, invoice })
  }
  function add(kind, preset = {}) {
    if (kind === 'project' && !of('client').length) {
      go('client')
      notify('Tambahkan klien sebelum membuat proyek.')
      return edit(draft('client'))
    }
    if (['bill', 'support', 'document'].includes(kind) && !of('project').length) {
      go('project')
      notify('Tambahkan proyek lebih dulu.')
      return
    }
    const r = draft(kind, profile, preset)
    if (kind === 'document' && !r.project) r.project = of('project')[0].id
    edit(r)
  }
  const events = agenda(rows),
    due = events.filter((x) => x.date <= now() && x.r.status !== 'Selesai').length
  const unread = of('lead').filter((x) => x.status === 'Baru').length
  const context = {
    current,
    user,
    rows,
    log,
    get,
    of,
    profile,
    write,
    edit,
    add,
    notify,
    focus,
    go,
    busy,
    events,
    close: () => setPanel(null),
    toast,
  }
  return (
    <Desk.Provider value={context}>
      <div className="adm admBody">
        {drawer && <button className="aShade" onClick={() => open(false)} aria-label="Tutup navigasi" />}
        <aside className={drawer ? 'aSide open' : 'aSide'}>
          <div className="aBrand">
            <a href="/" target="_blank" rel="noreferrer">
              <img src="/brand/tag.webp" alt="Sumber Rejeki Tech" />
            </a>
            <button className="aMobile" aria-label="Tutup" onClick={() => open(false)}>
              <X />
            </button>
          </div>
          <nav>
            {pages.map(([k, label, I], i) => (
              <div key={k}>
                {[0, 5, 12].includes(i) && (
                  <small>{i === 0 ? 'Bisnis' : i === 5 ? 'Operasional' : 'Pengelolaan'}</small>
                )}
                <button aria-current={current === k ? 'page' : undefined} onClick={() => go(k)}>
                  <I size={17} />
                  {label}
                  {k === 'lead' && unread > 0 && <b>{unread}</b>}
                </button>
              </div>
            ))}
          </nav>
          <div className="aMe">
            <span title={user.email}>{user.email}</span>
            <button aria-label="Keluar akun" title="Keluar" onClick={logout}>
              <LogOut size={17} />
            </button>
          </div>
        </aside>
        <main>
          <header className="aBar">
            <button className="aMobile" onClick={() => open(true)} aria-label="Buka menu">
              <Menu />
            </button>
            <div>
              <Icon size={17} /> Ruang kerja <span>/</span> {title}
            </div>
            <div>
              <span className="aStatus">
                {practice ? 'Latihan lokal' : offline ? 'Offline' : busy ? 'Menyimpan…' : 'Pemilik'}
              </span>
              <button aria-label="Agenda jatuh tempo" onClick={() => go('event')}>
                <Bell size={17} />
                {due || ''}
              </button>
            </div>
          </header>
          <div className="aContent">
            {(practice || offline) && (
              <p className="aHint">
                {practice
                  ? 'Mode latihan · data hanya di browser ini. Gunakan data fiktif.'
                  : 'Koneksi terputus. Tunggu internet tersambung sebelum menyimpan.'}
              </p>
            )}
            <div className="aTitle">
              <div>
                <span className="aOver">{display(now())} · WIB</span>
                <h1>{current === 'home' ? 'Ringkasan bisnis' : title}</h1>
              </div>
              {titleMap[current] && current !== 'product' && (
                <button className="aPrimary" onClick={() => add(current)}>
                  <Plus size={16} />
                  Tambah {titleMap[current].toLowerCase()}
                </button>
              )}
              {current === 'home' && (
                <button className="aPrimary" onClick={() => add('lead')}>
                  <Plus size={16} /> Catat konsultasi
                </button>
              )}
            </div>
            <Page key={current + focus} />
          </div>
        </main>
        {panel && <Editor panel={panel} />}
        {!panel && toast && (
          <div role="status" className="aToast">
            {toast}
          </div>
        )}
      </div>
    </Desk.Provider>
  )
}

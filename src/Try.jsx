import Picture from './components/Picture'
import { useEffect, useState, useRef } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  Monitor,
  Tablet,
  Smartphone,
  ArrowRight,
  Plus,
  Minus,
  Check,
  X,
  Download,
  Camera,
  RotateCcw,
} from 'lucide-react'
import { detail, inventory } from './data/library'
import NotFound from './pages/NotFound'
import Seo from './components/Seo'
import './try.css'
const rupiah = (n) => 'Rp' + Number(n).toLocaleString('id-ID')
const today = () => new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10)
function Modal({ name, close, children }) {
  const ref = useRef(null)
  useEffect(() => {
    ref.current.showModal()
  }, [])
  return (
    <dialog className="window" ref={ref} onCancel={close}>
      <div className="row">
        <h3>{name}</h3>
        <button aria-label="Tutup" onClick={close}>
          <X />
        </button>
      </div>
      {children}
    </dialog>
  )
}
export default function Try() {
  const { type, slug } = useParams(),
    p = inventory.find((x) => x.slug === slug)
  const [modal, show] = useState(''),
    [width, size] = useState(0),
    [id, reset] = useState(0)
  if (!p || p.original || p.disabled || type !== (p.brand ? 'website' : 'sistem')) return <NotFound />
  const View = flows[slug] ? Ledger : ['e-certificate', 'event-photobooth'].includes(slug) ? Studio : Sample
  return (
    <div className="testing">
      <Seo noindex title={'Demo ' + p.name} />
      <div className="tryNav row">
        <Link to={detail(p)}>
          <ArrowLeft /> Kembali
        </Link>
        <strong>
          {p.name} <span>DEMO</span>
        </strong>
        <button onClick={() => show('guide')}>Panduan</button>
        <button onClick={() => show('reset')}>Atur ulang</button>
        <Link className="btn compact" to={'/contact?produk=' + slug}>
          Konsultasi
        </Link>
      </div>
      <div className="sampletools row">
        <span>
          {p.brand || 'SRT Conference'} <small>· Data simulasi</small>
        </span>
        {p.brand && (
          <div>
            {[Monitor, Tablet, Smartphone].map((Icon, i) => (
              <button
                key={i}
                aria-label={['Desktop', 'Tablet', 'Ponsel'][i]}
                aria-pressed={width === i}
                onClick={() => size(i)}
              >
                <Icon />
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="wrap paper" style={{ maxWidth: ['73.75rem', '47.5rem', '24.375rem'][width] }}>
        <View key={p.slug + id} p={p} />
      </div>
      {modal && (
        <Modal name={modal === 'guide' ? p.name : 'Atur ulang demo?'} close={() => show('')}>
          {modal === 'guide' ? (
            <>
              <ol>
                {p.steps.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ol>
              <p>Gunakan data fiktif. Semua perubahan hanya berlaku selama halaman ini terbuka.</p>
            </>
          ) : (
            <p>Semua perubahan pada contoh ini akan dihapus.</p>
          )}
          <div className="actions">
            <button
              className="btn"
              onClick={() => {
                if (modal === 'reset') reset(id + 1)
                show('')
              }}
            >
              {modal === 'guide' ? 'Mengerti' : 'Atur ulang'}
            </button>
            <button onClick={() => show('')}>Tutup</button>
          </div>
        </Modal>
      )}
    </div>
  )
}
const flows = {
  'visitor-management': [
    'Nama pengunjung',
    'Asal instansi',
    'Masuk',
    'Keluar',
    'Catat keluar',
    'Hadir di lokasi',
    [
      ['Ayu', 'Aruna', 0],
      ['Niko', 'Langit', 0],
      ['Bima', 'Rona', 1],
    ],
  ],
  'crew-management': [
    'Tugas',
    'Penanggung jawab',
    'Belum mulai',
    'Selesai',
    'Selesaikan',
    'Tugas selesai',
    [
      ['Cek audio', 'Reza', 0],
      ['Siapkan meja tamu', 'Mira', 1],
      ['Gladi pembukaan', 'Tika', 0],
    ],
  ],
  'event-budget': [
    'Pos anggaran',
    'Rencana (Rp)',
    'Rencana',
    'Aktual',
    'Ubah biaya',
    'Sisa anggaran',
    [
      ['Panggung', 8500000, 8000000],
      ['Konsumsi', 5000000, 4700000],
      ['Cetak tiket', 800000, 900000],
    ],
  ],
  'vendor-management': [
    'Nama vendor',
    'Nilai kontrak (Rp)',
    'Belum lunas',
    'Lunas',
    'Tandai lunas',
    'Belum dibayar',
    [
      ['Rasa Katering', 8500000, 0],
      ['Lensa Foto', 4500000, 1],
      ['Panggung Kita', 12800000, 0],
    ],
  ],
  'equipment-inventory': [
    'Nama alat',
    'Jumlah stok',
    'Tersedia',
    'Dipinjam',
    'Pinjam',
    'Unit tersedia',
    [
      ['Mikrofon', 12, 4],
      ['Proyektor', 2, 1],
      ['Kursi', 150, 70],
    ],
  ],
  'custom-app': [
    'Permintaan',
    'Pengaju',
    'Diajukan',
    'Disetujui',
    'Setujui',
    'Disetujui',
    [
      ['Pengadaan laptop', 'Dimas', 0],
      ['Revisi brosur', 'Mira', 1],
    ],
  ],
  'management-system': [
    'Pekerjaan',
    'Penanggung jawab',
    'Dalam proses',
    'Selesai',
    'Selesaikan',
    'Selesai',
    [
      ['Laporan penjualan', 'Nana', 0],
      ['Cek barang masuk', 'Raka', 1],
      ['Audit stok', 'Dita', 0],
    ],
  ],
  maintenance: [
    'Kendala',
    'Halaman',
    'Terbuka',
    'Selesai',
    'Mulai perbaikan',
    'Terselesaikan',
    [
      ['Tombol pesan terpotong', 'Produk', 0],
      ['Perbaiki foto sampul', 'Beranda', 1],
    ],
  ],
}
function Ledger({ p }) {
  const [a, b, c, d, action, total, base] = flows[p.slug],
    inv = p.slug === 'equipment-inventory',
    budget = p.slug === 'event-budget',
    vendor = p.slug === 'vendor-management',
    visit = p.slug === 'visitor-management',
    support = p.slug === 'maintenance',
    numeric = budget || vendor || inv
  const [data, set] = useState(() =>
    base.map(([name, info, n], id) => ({
      name,
      info,
      n,
      id,
      stamp: visit ? '09.00' : '',
      end: visit && n ? '10.30' : '',
    })),
  )
  const [q, search] = useState(''),
    [edit, open] = useState(null)
  const sum = (fn) => data.reduce((a, r) => a + fn(r), 0),
    money = budget || vendor
  const metric = sum((r) =>
    budget || inv ? r.info - r.n : vendor ? (r.n ? 0 : r.info) : visit ? !r.n : r.n === 1,
  )
  const change = (r, n) =>
    set(data.map((x) => (x.id === r.id ? { ...r, n, end: visit && n ? clock() : '' } : x)))
  const clock = () => new Date().toLocaleTimeString('id-ID')
  function add(e) {
    e.preventDefault()
    const f = new FormData(e.currentTarget),
      name = f.get('a').trim(),
      val = f.get('b').trim()
    if (!name || !val) return
    set([
      {
        id: data.length,
        name,
        info: numeric ? Number(val) : val,
        n: Number(f.get('n') || 0),
        stamp: visit ? clock() : '',
      },
      ...data,
    ])
    e.currentTarget.reset()
    search('')
  }
  const filtered = data.filter((r) => (r.name + ' ' + r.info).toLowerCase().includes(q.toLowerCase()))
  return (
    <section className="dash">
      <span className="over">{p.brand || 'Operasional acara'}</span>
      <h1>{p.name}</h1>
      <div className="kpis">
        {[
          ['Total data', data.length],
          [total, money ? rupiah(metric) : metric],
          [
            money
              ? budget
                ? 'Pengeluaran'
                : 'Nilai kontrak'
              : inv
                ? 'Dipinjam'
                : visit
                  ? 'Sudah keluar'
                  : 'Perlu tindakan',
            money
              ? rupiah(sum((r) => (budget ? r.n : r.info)))
              : inv
                ? sum((r) => r.n)
                : data.length - metric,
          ],
        ].map(([k, v]) => (
          <div key={k}>
            {k}
            <strong>{v}</strong>
          </div>
        ))}
      </div>
      <form onSubmit={add} className="inlineform">
        <label>
          {a}
          <input name="a" required pattern=".*\S.*" placeholder={a} maxLength={70} />
        </label>
        <label>
          {b}
          <input
            name="b"
            required
            pattern=".*\S.*"
            type={numeric ? 'number' : 'text'}
            min="1"
            max="99999999999"
            maxLength={65}
            placeholder={b}
          />
        </label>
        {budget && (
          <label>
            Aktual (Rp)
            <input min="0" name="n" type="number" max="99999999999" required defaultValue="0" />
          </label>
        )}
        <button className="btn compact">
          <Plus />
          {visit ? 'Catat masuk' : 'Tambah'}
        </button>
      </form>
      <div className="row ledgerTitle">
        <h3>Daftar data</h3>
        <input
          type="search"
          aria-label="Cari data"
          value={q}
          onChange={(e) => search(e.target.value)}
          placeholder="Cari data…"
        />
      </div>
      {filtered.map((r) => (
        <div key={r.id} className="record">
          <div>
            <b>{r.name}</b>
            <small>
              {(budget ? 'Rencana ' : '') + (money ? rupiah(r.info) : inv ? r.info + ' unit' : r.info)}{' '}
              {visit && ' · ' + r.stamp + (r.end ? ' – ' + r.end : '')}
            </small>
          </div>
          <div className="recordStatus">
            {budget ? (
              <>
                Aktual {rupiah(r.n)}
                <small>
                  {r.info >= r.n ? 'Sisa ' : 'Melebihi '}
                  {rupiah(Math.abs(r.info - r.n))}
                </small>
              </>
            ) : inv ? (
              <>
                {r.info - r.n} tersedia<small>{r.n} dipinjam</small>
              </>
            ) : (
              <span className={r.n === 1 ? 'done' : ''}>{r.n === 2 ? 'Ditangani' : r.n ? d : c}</span>
            )}
          </div>
          <div>
            {inv ? (
              <>
                <button disabled={r.n === r.info} onClick={() => change(r, r.n + 1)}>
                  Pinjam
                </button>{' '}
                <button disabled={!r.n} onClick={() => change(r, r.n - 1)}>
                  Kembalikan
                </button>
              </>
            ) : budget ? (
              <button onClick={() => open(r)}>Ubah biaya</button>
            ) : (
              <button onClick={() => change(r, r.n === 1 ? 0 : support && !r.n ? 2 : 1)}>
                {r.n === 1 ? 'Batalkan' : r.n === 2 ? 'Selesaikan' : action}
              </button>
            )}
          </div>
        </div>
      ))}
      {!filtered.length && <p>Data tidak ditemukan.</p>}
      {edit && (
        <Modal name={edit.name} close={() => open(null)}>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              change(edit, Number(e.target.elements.actual.value))
              open(null)
            }}
          >
            <label>
              Pengeluaran aktual (Rp)
              <input name="actual" required type="number" min="0" max="99999999999" defaultValue={edit.n} />
            </label>
            <button className="btn">Simpan</button>
          </form>
        </Modal>
      )}
    </section>
  )
}
function Studio({ p }) {
  const cert = p.slug === 'e-certificate',
    canvas = useRef(null),
    video = useRef(null),
    stream = useRef(null)
  const [tone, color] = useState('#16386c'),
    [name, person] = useState(cert ? 'Rara Amelia' : 'SRT Conference'),
    [type, role] = useState('Peserta'),
    [image, img] = useState(null),
    [camera, setCam] = useState(false),
    [error, err] = useState('')
  const stop = () => {
    stream.current?.getTracks().forEach((t) => t.stop())
    stream.current = null
    setCam(false)
  }
  useEffect(
    () => () => {
      stream.current?.getTracks().forEach((t) => t.stop())
    },
    [],
  )
  async function start() {
    err('')
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: true })
      if (!video.current) {
        s.getTracks().forEach((t) => t.stop())
        return
      }
      stream.current = s
      video.current.srcObject = s
      setCam(true)
    } catch {
      err('Kamera tidak tersedia. Izinkan kamera melalui HTTPS atau pilih foto lokal.')
    }
  }
  function snap() {
    const v = video.current
    if (!v.videoWidth) return
    const el = document.createElement('canvas')
    el.width = v.videoWidth
    el.height = v.videoHeight
    el.getContext('2d').drawImage(v, 0, 0)
    img(el)
    stop()
  }
  function file(e) {
    const f = e.target.files?.[0]
    if (!f) return
    stop()
    err('')
    if (f.size > 10000000) {
      err('Ukuran foto maksimal 10 MB.')
      return
    }
    const a = new Image(),
      u = URL.createObjectURL(f)
    a.onload = () => {
      img(a)
      URL.revokeObjectURL(u)
    }
    a.onerror = () => {
      err('Foto tidak terbaca. Pilih JPG atau PNG.')
      URL.revokeObjectURL(u)
    }
    a.src = u
  }
  useEffect(() => {
    const c = canvas.current,
      g = c.getContext('2d'),
      w = 1200,
      h = cert ? 840 : 1000
    g.fillStyle = cert ? '#fffaf1' : tone
    g.fillRect(0, 0, w, h)
    g.lineWidth = 5
    g.strokeStyle = cert ? tone : '#ffffff55'
    g.strokeRect(30, 30, w - 60, h - 60)
    g.lineWidth = 2
    g.strokeStyle = '#eda743'
    g.strokeRect(46, 46, w - 92, h - 92)
    function text(t, y, size, col = tone, face = 'Arial') {
      g.fillStyle = col
      g.textAlign = 'center'
      g.font = 'bold ' + size + 'px ' + face
      g.fillText(t, w / 2, y, 980)
    }
    if (cert) {
      text('S U M B E R   R E J E K I   T E C H     /     D E M O', 150, 25)
      text('Sertifikat', 280, 96, tone, 'Georgia')
      text('Diberikan kepada', 356, 26)
      text(name || 'Nama penerima', 470, 70, tone, 'Georgia')
      text('atas kontribusinya sebagai ' + type, 545, 29)
      text('SRT Conference', 628, 37)
      text('CONTOH   •   TIDAK BERLAKU SEBAGAI DOKUMEN RESMI', 749, 19)
    } else {
      if (image) {
        const k = Math.max(1060 / image.width, 720 / image.height)
        g.save()
        g.beginPath()
        g.rect(70, 70, 1060, 720)
        g.clip()
        g.drawImage(
          image,
          600 - (image.width * k) / 2,
          430 - (image.height * k) / 2,
          image.width * k,
          image.height * k,
        )
        g.restore()
      } else {
        g.fillStyle = '#ffffff22'
        g.fillRect(70, 70, 1060, 720)
        text('Foto Anda', 437, 66, 'white', 'Georgia')
        text('Pilih foto atau gunakan kamera', 500, 28, 'white')
      }
      text(name || 'SRT Conference', 870, 51, 'white', 'Georgia')
      text('S U M B E R   R E J E K I   T E C H    /    D E M O', 924, 20, 'white')
    }
  }, [cert, name, type, tone, image])
  function save() {
    const a = document.createElement('a')
    a.href = canvas.current.toDataURL()
    a.download = 'SRT-Demo-' + p.slug + '.png'
    a.click()
  }
  return (
    <section className="dash">
      <span className="over">Studio demo</span>
      <h1>{p.name}</h1>
      <div className="maker">
        <div>
          {cert ? (
            <>
              <label>
                Nama penerima
                <input maxLength="50" value={name} onChange={(e) => person(e.target.value)} />
              </label>
              <label>
                Peran
                <select value={type} onChange={(e) => role(e.target.value)}>
                  <option>Peserta</option>
                  <option>Pembicara</option>
                  <option>Panitia</option>
                </select>
              </label>
            </>
          ) : (
            <>
              <label>
                Pilih foto lokal
                <input type="file" accept="image/png,image/jpeg,image/webp" onChange={file} />
              </label>
              <video hidden={!camera} autoPlay muted playsInline ref={video} />
              <div className="actions">
                <button className="btn ghost compact" onClick={camera ? snap : start}>
                  <Camera />
                  {camera ? 'Ambil foto' : 'Buka kamera'}
                </button>
                {camera && <button onClick={stop}>Tutup kamera</button>}
              </div>
              {error && <p role="alert">{error}</p>}
              <label>
                Keterangan foto
                <input value={name} maxLength="45" onChange={(e) => person(e.target.value)} />
              </label>
              <small>Foto diproses di perangkat ini.</small>
            </>
          )}
          <label>
            Warna bingkai
            <select value={tone} onChange={(e) => color(e.target.value)}>
              <option value="#16386c">Biru laut</option>
              <option value="#026958">Zamrud</option>
              <option value="#733061">Anggrek</option>
            </select>
          </label>
          <button className="btn" disabled={cert ? !name.trim() : !image} onClick={save}>
            <Download />
            Unduh PNG
          </button>
        </div>
        <canvas width="1200" height={cert ? 840 : 1000} ref={canvas} />
      </div>
    </section>
  )
}
const sites = {
  'company-profile': [
    'Ruang yang terasa seperti rumah.',
    'Desain interior dan arsitektur untuk hunian dan ruang usaha.',
    'Jelajahi proyek',
    'Konsultasi desain',
    '#1e4b42',
    '#e7eee7',
    ['Rumah Teras', 'Kedai Kayu', 'Studio Pasir'],
    [
      'Interior keluarga dengan pencahayaan alami dan ruang terbuka.',
      'Rancangan kafe dengan material lokal dan meja komunal.',
      'Ruang kerja dengan partisi fleksibel dan peredam suara.',
    ],
  ],
  'landing-page': [
    'Mulai berkarya dari ide pertama.',
    'Kelas praktis untuk merancang, menguji, dan meluncurkan produk digital.',
    'Pilih jadwal',
    'Daftar kelas',
    '#4832a8',
    '#eee9ff',
    ['Sabtu · 09.00', 'Sabtu · 13.00', 'Minggu · 10.00'],
    ['Riset kebutuhan pengguna', 'Prototipe antarmuka', 'Uji coba produk'],
  ],
  'e-commerce': [
    'Sudut nyaman untuk bersantai.',
    'Koleksi furnitur berbahan alami untuk ruang favorit Anda.',
    'Lihat koleksi',
    'Ke keranjang',
    '#9e4325',
    '#f6e8da',
    ['Kursi Rona', 'Meja Sela', 'Lampu Sore'],
    [650000, 875000, 335000],
  ],
  portfolio: [
    'Halo, saya Nara.',
    'Desainer grafis independen di bidang identitas visual dan kemasan.',
    'Karya terpilih',
    'Ajukan proyek',
    '#8d3e67',
    '#ffebef',
    ['Kala', 'Temu', 'Laras'],
    [
      'Identitas visual untuk studio seni lokal.',
      'Desain kemasan untuk teh melati.',
      'Poster untuk pertunjukan musik.',
    ],
  ],
  'product-catalog': [
    'Kenali rasa kopi Nusantara.',
    'Biji kopi pilihan, disangrai segar setiap minggu. Kemasan 250 gram.',
    'Telusuri kopi',
    'Minta penawaran',
    '#674333',
    '#f0e4d3',
    ['Gayo', 'Kintamani', 'Toraja'],
    ['Arabika · cokelat dan rempah', 'Arabika · jeruk dan melati', 'Arabika · karamel dan kacang'],
  ],
  school: [
    'Tumbuh bersama, raih cita-cita.',
    'Penerimaan siswa baru dibuka untuk tiga program keahlian.',
    'Lihat program',
    'Daftar siswa',
    '#16498f',
    '#e4edff',
    ['Rekayasa Perangkat Lunak', 'Akuntansi', 'Desain Komunikasi Visual'],
    [
      'Belajar membuat aplikasi dan menguji perangkat lunak.',
      'Pelaporan keuangan dan komputer akuntansi.',
      'Ilustrasi, desain visual dan produksi video.',
    ],
  ],
  organization: [
    'Satu langkah untuk bumi.',
    'Komunitas relawan yang merawat lingkungan di sekitar kita.',
    'Pilih kegiatan',
    'Daftar relawan',
    '#186253',
    '#ddf4de',
    ['Tanam mangrove', 'Bersih pantai', 'Bank sampah'],
    [
      'Sabtu di pesisir utara. Bawa botol minum sendiri.',
      'Minggu pagi di area pantai. Peralatan disediakan.',
      'Pendampingan memilah sampah di lingkungan warga.',
    ],
  ],
  booking: [
    'Abadikan momen terbaik.',
    'Pilih paket foto, tentukan tanggal dan jam kunjungan studio.',
    'Lihat paket',
    'Pilih waktu',
    '#274872',
    '#e6eeff',
    ['Potret', 'Keluarga', 'Wisuda'],
    ['30 menit · 1 orang', '60 menit · hingga 6 orang', '45 menit · hingga 4 orang'],
  ],
}
sites.redesign = sites['company-profile']
const sitePhotos = {
  'company-profile': 'house',
  'landing-page': 'course',
  'e-commerce': 'living',
  portfolio: 'print',
  'product-catalog': 'coffee',
  school: 'study',
  organization: 'nature',
  booking: 'camera',
  redesign: 'building',
}
function Sample({ p }) {
  const [headline, subtitle, browse, cta, tone, tint, choices, info] = sites[p.slug]
  const [idx, select] = useState(null),
    [query, filter] = useState(''),
    [cart, fill] = useState([0, 0, 0]),
    [phase, move] = useState('list'),
    [old, style] = useState(false),
    [order, save] = useState(null)
  const shop = p.slug === 'e-commerce',
    catalog = p.slug === 'product-catalog',
    booking = p.slug === 'booking'
  const count = cart.reduce((a, b) => a + b, 0)
  const add = (i, n) => fill(cart.map((v, j) => (i === j ? Math.min(99, Math.max(0, v + n)) : v)))
  const more = useRef(null)
  const scroll = () => more.current.scrollIntoView({ block: 'start' })
  return (
    <div className={'sample ' + p.slug + ' ' + (old ? 'retro' : '')} style={{ '--tone': tone, '--bg': tint }}>
      <div className="brandline row">
        <b>{p.brand}</b>
        {p.slug === 'redesign' ? (
          <button onClick={() => style(!old)}>
            <RotateCcw />
            {old ? 'Lihat desain baru' : 'Lihat desain awal'}
          </button>
        ) : shop || catalog ? (
          <button onClick={() => move('cart')}>
            {shop ? 'Keranjang' : 'Permintaan'} ({count})
          </button>
        ) : (
          <button onClick={scroll}>
            {browse} <ArrowRight />
          </button>
        )}
      </div>
      <div className="sampleHero">
        <div>
          <h1>{headline}</h1>
          <p>{subtitle}</p>
          <button className="btn" onClick={scroll}>
            {browse}
            <ArrowRight />
          </button>
        </div>
        <Picture className="artwork" alt="" src={'/studio/' + sitePhotos[p.slug] + '.webp'} />
      </div>
      <div className="picks" ref={more}>
        <div className="row">
          <h3>{browse}</h3>
          {catalog && (
            <input
              type="search"
              aria-label="Cari kopi"
              placeholder="Cari kopi"
              value={query}
              onChange={(e) => filter(e.target.value)}
            />
          )}
        </div>
        <div className="samples">
          {choices.map(
            (n, i) =>
              n.toLowerCase().includes(query.toLowerCase()) && (
                <button
                  key={n}
                  onClick={() => {
                    select(i)
                    move('detail')
                  }}
                >
                  <small>0{i + 1}</small>
                  <h3>{n}</h3>
                  <p>{shop ? rupiah(info[i]) : info[i]}</p>
                  <strong>
                    Lihat detail <ArrowRight aria-hidden="true" />
                  </strong>
                </button>
              ),
          )}
        </div>
        {!choices.some((t) => t.toLowerCase().includes(query.toLowerCase())) && <p>Kopi tidak ditemukan.</p>}
      </div>
      {phase !== 'list' && (
        <Modal
          name={
            phase === 'detail'
              ? choices[idx]
              : phase === 'end'
                ? 'Simulasi selesai'
                : phase === 'cart'
                  ? shop
                    ? 'Keranjang'
                    : 'Daftar permintaan'
                  : cta
          }
          close={() => {
            if (phase === 'end') fill([0, 0, 0])
            move('list')
          }}
        >
          {phase === 'detail' && (
            <>
              <p>{shop ? rupiah(info[idx]) : info[idx]}</p>
              {p.slug === 'school' && (
                <p>
                  Siapkan rapor dan pasfoto untuk pendaftaran resmi. Dalam simulasi cukup gunakan nama fiktif.
                </p>
              )}
              <button
                className="btn"
                onClick={() => {
                  if (shop || catalog) {
                    add(idx, 1)
                    move('cart')
                  } else move('form')
                }}
              >
                {shop || catalog ? 'Tambahkan' : cta} <ArrowRight />
              </button>
            </>
          )}
          {phase === 'cart' && (
            <>
              {!count && <p>Daftar masih kosong. Pilih produk terlebih dahulu.</p>}
              {cart.map(
                (v, i) =>
                  !!v && (
                    <div key={i} className="row quantity">
                      <span>{choices[i]}</span>
                      <button aria-label="Kurangi" onClick={() => add(i, -1)}>
                        <Minus />
                      </button>
                      {v}
                      <button aria-label="Tambah" onClick={() => add(i, 1)}>
                        <Plus />
                      </button>
                    </div>
                  ),
              )}
              {shop && (
                <p>
                  Total <b>{rupiah(cart.reduce((s, v, i) => s + v * info[i], 0))}</b>
                </p>
              )}
              <div className="actions">
                {!!count && (
                  <button className="btn" onClick={() => move('form')}>
                    {shop ? 'Checkout' : cta}
                  </button>
                )}
                <button
                  onClick={() => {
                    move('list')
                    scroll()
                  }}
                >
                  Pilih produk
                </button>
              </div>
            </>
          )}
          {phase === 'form' && (
            <form
              onSubmit={(e) => {
                e.preventDefault()
                save(Object.fromEntries(new FormData(e.target)))
                move('end')
              }}
            >
              <p>{shop || catalog ? count + ' barang' : choices[idx]} · Gunakan data fiktif.</p>
              <label>
                Nama contoh
                <input name="nama" required maxLength={50} pattern=".*\S.*" placeholder="Nara" />
              </label>
              {booking ? (
                <>
                  <label>
                    Tanggal
                    <input name="date" type="date" min={today()} required defaultValue={today()} />
                  </label>
                  <label>
                    Jam
                    <select name="jam">
                      <option>09.00</option>
                      <option disabled>11.00 · Penuh</option>
                      <option>14.00</option>
                      <option>16.00</option>
                    </select>
                  </label>
                </>
              ) : (
                <label>
                  Catatan
                  <input name="notes" maxLength="150" placeholder="Tulis kebutuhan Anda" />
                </label>
              )}
              <button className="btn">Konfirmasi simulasi</button>
            </form>
          )}
          {phase === 'end' && (
            <>
              <p>
                {order.nama} ·{' '}
                {shop || catalog
                  ? choices
                      .map((n, i) => (cart[i] ? n + ' × ' + cart[i] : ''))
                      .filter(Boolean)
                      .join(', ')
                  : choices[idx]}{' '}
                {order.date} {order.jam}
              </p>
              <p>Contoh ini tidak mengirim data atau membuat transaksi sungguhan.</p>
              <button
                className="btn"
                onClick={() => {
                  fill([0, 0, 0])
                  move('list')
                }}
              >
                <Check /> Selesai
              </button>
            </>
          )}
        </Modal>
      )}
    </div>
  )
}

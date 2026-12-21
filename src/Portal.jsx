import { demoFeatures } from './data/demoFeatures'
import useReveal from './hooks/useReveal'
import useShowcase from './hooks/useShowcase'
import Picture from './components/Picture'
import { useEffect, useState } from 'react'
import { NavLink, Link, Outlet, useParams, useLocation, useSearchParams } from 'react-router-dom'
import {
  Pause,
  Play,
  ArrowRight,
  ChevronRight,
  Menu,
  X,
  Search,
  ArrowLeft,
  ArrowDown,
  LayoutGrid,
  List,
  Clock3,
  Check,
  MessageCircle,
} from 'lucide-react'
import BrandLogo from './components/BrandLogo'
import Seo from './components/Seo'
import NotFound from './pages/NotFound'
import { useLanguage } from './hooks/useLanguage'
import { SITE, waLink } from './config/site'
import { groupInfo, detail, modes, inventory, siteCopy as s } from './data/library'
import { FAQ_PAGE, FAQ_PAGE_EN } from './data/content'
const sections = {
  register: 'Formulir',
  participants: 'Peserta',
  scan: 'Check-in',
  isi: 'Isi buku tamu',
  pad: 'Tanda tangan',
  'app/laporan': 'Laporan',
  dashboard: 'Dashboard',
  rundown: 'Susunan acara',
  reports: 'Laporan',
  editor: 'Editor',
  guests: 'Tamu',
  rsvp: 'RSVP',
  buyer: 'Pembeli',
  organizer: 'Penyelenggara',
  checkin: 'Check-in',
}
const groups = Object.keys(groupInfo)
const label = (g, en) => groupInfo[g][en ? 3 : 0]
const title = (p, en) => (en && p.english) || p.name
const cover = (p, alt = false) => (!alt && p.image) || '/previews/' + p.slug + (alt ? '-2' : '') + '.jpg'
function useWords() {
  const { lang } = useLanguage()
  return lang === 'en'
}
export function Shell() {
  const { lang, toggleLanguage } = useLanguage(),
    en = lang === 'en'
  const { pathname, hash, search } = useLocation()
  useReveal(pathname, search)
  const [open, setOpen] = useState(false)
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView()
    else window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname, hash])
  const links = [
    ...groups.map((g) => ['/' + g, label(g, en)]),
    ['/portfolio', en ? 'Demos' : 'Galeri Demo'],
    ['/paket', en ? 'Bundles' : 'Paket'],
    ['/about', en ? 'About' : 'Tentang'],
  ]
  return (
    <>
      <a className="skipper" href="#main">
        Ke isi utama
      </a>
      <header
        className="topnav"
        onKeyDown={(e) => {
          if (e.key === 'Escape') setOpen(false)
        }}
      >
        <div
          className="wrap row"
          onClick={(e) => {
            if (e.target.closest('a')) setOpen(false)
          }}
        >
          <BrandLogo heightClass="h-8" />
          <nav className={open ? 'shown' : ''} aria-label="Menu">
            {links.map(([to, n]) => (
              <NavLink key={to} to={to}>
                {n}
              </NavLink>
            ))}
            <Link className="touchOnly" to="/contact">
              {en ? 'Contact' : 'Konsultasi'}
            </Link>
          </nav>
          <div className="row navactions">
            <button
              className="lang row"
              aria-label={en ? 'Ganti ke Bahasa Indonesia' : 'Switch to English'}
              onClick={toggleLanguage}
            >
              <span className={!en ? 'current' : ''}>ID</span>
              <span className={en ? 'current' : ''}>EN</span>
            </button>
            <Link className="btn compact navcta" to="/contact">
              {en ? 'Get in touch' : 'Konsultasi'}
            </Link>
            <button
              className="touchOnly"
              aria-label="Menu"
              aria-expanded={open}
              onClick={() => setOpen(!open)}
            >
              {open ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </header>
      <main id="main" key={pathname} onClick={() => setOpen(false)}>
        <Outlet />
      </main>
      <footer className="base">
        <div className="wrap footgrid">
          <div>
            <BrandLogo heightClass="h-8" />
            <p>
              {en
                ? 'Digital services for businesses and live events.'
                : 'Website, sistem acara, dan game interaktif untuk bisnis Anda.'}
            </p>
            <a href={'mailto:' + SITE.email}>{SITE.email}</a>
          </div>
          <div>
            <b>{en ? 'Services' : 'Layanan'}</b>
            {links.slice(0, 5).map(([to, n]) => (
              <Link key={to} to={to}>
                {n}
              </Link>
            ))}
          </div>
          <div>
            <b>{en ? 'Company' : 'Perusahaan'}</b>
            <Link to="/about">{en ? 'About us' : 'Tentang kami'}</Link>
            <Link to="/faq">FAQ</Link>
            <Link to="/contact">{en ? 'Contact us' : 'Hubungi kami'}</Link>
            <a href={waLink()} target="_blank" rel="noopener noreferrer">
              WhatsApp
            </a>
          </div>
          <div>
            <b>{en ? 'Social' : 'Media sosial'}</b>
            {Object.entries(SITE.social).map(([n, u]) => (
              <a key={u} href={u} target="_blank" rel="noopener noreferrer">
                {n === 'tiktok' ? 'TikTok' : n[0].toUpperCase() + n.slice(1)}{' '}
              </a>
            ))}
          </div>
        </div>
        <div className="wrap row footline">
          <span>© {new Date().getFullYear()} Sumber Rejeki Tech</span>
          <Link to="/privacy">{en ? 'Privacy' : 'Privasi'}</Link>
          <Link to="/terms">{en ? 'Terms' : 'Ketentuan'}</Link>
        </div>
      </footer>
    </>
  )
}
const showcase = [
  [
    'ticketing-system',
    'concert',
    'Tiket digital & check-in',
    'Ticketing & check-in',
    'Uji alur pemesanan tiket sampai pemeriksaan di pintu masuk.',
    'Try the full journey from checkout to entry.',
  ],
  [
    'e-commerce',
    'living',
    'Toko furnitur Rona Living',
    'Rona Living furniture shop',
    'Pilih produk, atur isi keranjang, dan coba proses pemesanan.',
    'Pick a product, edit your cart and place a sample order.',
  ],
  [
    'stack-tower',
    'arcade',
    'Stack Tower',
    'Stack Tower',
    'Uji ketepatan waktu dengan menyusun menara di booth interaktif.',
    'Time your taps to build a tower at an interactive booth.',
  ],
]
const num = (n) => String(n).padStart(2, '0')
function Showcase({ list }) {
  const en = useWords()
  const [start, swipe] = useState(null)
  const custom = list.filter(p=>p.featured)
  const slides = custom.length?custom.map(p=>({item:p,photo:p.slug,image:cover(p),title:title(p,en),sub:en?p.en:p.desc})):showcase
    .map(([slug, photo, idTitle, enTitle, idSub, enSub]) => ({
      item: list.find((p) => p.slug === slug),
      photo,
      title: en ? enTitle : idTitle,
      sub: en ? enSub : idSub,
    }))
    .filter((slide) => slide.item && !slide.item.disabled)
  const count = slides.length
  const { panel, index, direction, move, paused, toggle, hold } = useShowcase(count)
  if (!count) return null
  const i = index % count
  const { item, title, sub } = slides[i]
  return (
    <section
      ref={panel}
      className="project"
      style={{ '--entry': direction * 100 + '%' }}
      onTouchCancel={() => {
        swipe(null)
        hold(false)
      }}
      aria-label={en ? 'Featured demos' : 'Demo pilihan'}
      aria-roledescription="carousel"
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft') move(-1)
        if (e.key === 'ArrowRight') move(1)
      }}
      onTouchStart={(e) => {
        hold(true)
        swipe([e.touches[0].clientX, e.touches[0].clientY])
      }}
      onTouchEnd={(e) => {
        hold(false)
        if (!start) return
        const dx = e.changedTouches[0].clientX - start[0],
          dy = e.changedTouches[0].clientY - start[1]
        if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.5) move(dx < 0 ? 1 : -1)
        swipe(null)
      }}
    >
      {slides.map(({ photo, image }, position) => (
        <Picture
          key={photo}
          className={'spotImg ' + photo + (position === i ? ' current' : '')}
          fetchPriority={position === 0 ? 'high' : 'low'}
          src={image||'/studio/' + photo + '.webp'}
          alt=""
        />
      ))}
      <div
        className="projectText"
        aria-live={paused ? 'polite' : 'off'}
        onFocus={() => hold(true)}
        onBlur={() => hold(false)}
        onMouseEnter={() => hold(true)}
        onMouseLeave={(e) => hold(e.currentTarget.contains(document.activeElement))}
      >
        <div key={item.slug}>
          <span className="caption">{label(item.group, en)}</span>
          <h2>
            <Link to={detail(item)}>{title}</Link>
          </h2>
          <p>{sub}</p>
          <DemoLink p={item} className="featuredBtn" />
        </div>
      </div>
      {count > 1 && (
        <div className="controller">
          <span>
            {num(i + 1)}
            <i>/</i>
            {num(count)}
          </span>
          <button
            className="playback"
            onClick={toggle}
            aria-label={
              paused ? (en ? 'Play slideshow' : 'Putar otomatis') : en ? 'Pause slideshow' : 'Jeda otomatis'
            }
          >
            {paused ? <Play /> : <Pause />}
          </button>
          <button onClick={() => move(-1)} aria-label={en ? 'Previous demo' : 'Demo sebelumnya'}>
            <ArrowLeft />
          </button>
          <button onClick={() => move(1)} aria-label={en ? 'Next demo' : 'Demo berikutnya'}>
            <ArrowRight />
          </button>
        </div>
      )}
    </section>
  )
}
function Callout() {
  const en = useWords()
  return (
    <div className="wrap">
      <aside className="callout row">
        <div>
          <h2>{en ? 'Tell us about your project.' : 'Ceritakan rencana Anda.'}</h2>
          <p>
            {en
              ? 'We can help you choose the features and agree on a timeline.'
              : 'Kami bantu menentukan fitur, biaya, dan waktu pengerjaan.'}
          </p>
        </div>
        <Link className="btn" to="/contact">
          {en ? 'Get in touch' : 'Mulai konsultasi'}
        </Link>
      </aside>
    </div>
  )
}
export function Home() {
  const en = useWords(),
    list = inventory.filter(p=>!p.disabled)
  const blurbs = en
    ? [
        'Company profiles, online shops, booking tools and custom software.',
        'Guest invitations, RSVP, check-in, ticketing and event operations.',
        'Games for booths, stage competitions and prize redemption.',
      ]
    : [
        'Profil perusahaan, toko online, reservasi, hingga aplikasi operasional bisnis.',
        'Undangan, RSVP, registrasi QR, penjualan tiket, dan pengelolaan acara.',
        'Permainan untuk booth pameran, kompetisi panggung, dan penukaran hadiah.',
      ]
  return (
    <>
      <Seo
        title={
          en ? 'Websites, event systems and games' : 'Jasa Website, Sistem Event & Wedding, Game Interaktif'
        }
        description={
          en
            ? 'Explore website examples, event software and interactive games.'
            : 'Coba contoh website, sistem registrasi, RSVP, dan 15 game interaktif dari Sumber Rejeki Tech.'
        }
      />
      <section className="wrap opening">
        <div className="intro">
          <h1>
            {en ? (
              <>
                Websites, events
                <br />
                and interactive games
              </>
            ) : (
              <>
                Website, sistem acara,
                <br />
                dan game interaktif
              </>
            )}
            <span>.</span>
          </h1>
          <div>
            <p>
              {en
                ? 'We design websites for businesses and build tools for event and wedding organisers. Try our demos before you choose.'
                : s.intro ||
                  'Sumber Rejeki Tech membantu Anda berjualan online, mengelola tamu, dan mengajak pengunjung bermain di booth.'}
            </p>
            <Link className="jump" to="/#layanan">
              {en ? 'Our services' : 'Lihat layanan'}
            </Link>
          </div>
          <Link
            to="/#demo-pilihan"
            className="nextScreen"
            aria-label={en ? 'Featured demos' : 'Demo pilihan'}
          >
            <ArrowDown />
          </Link>
        </div>
        <div className="heroStage" id="demo-pilihan">
          <Showcase list={list} />
        </div>
      </section>
      <section className="wrap blockpad services" id="layanan">
        <div className="heading row">
          <h2>{en ? 'Services' : 'Layanan kami'}</h2>
          <Link className="textlink" to="/portfolio">
            {en ? 'Browse demos' : 'Lihat semua demo'}
          </Link>
        </div>
        {groups.map((g, i) => (
          <Link key={g} to={'/' + g} className="service">
            <div>
              <h3>
                {label(g, en)}
                <sup>{list.filter((p) => p.group === g).length}</sup>
              </h3>
            </div>
            <p>{blurbs[i]}</p>
          </Link>
        ))}
      </section>
      <section className="wrap offerBand">
        <div><span className="over">{en ? 'Service bundles' : 'Paket layanan'}</span>
        <h2>{en ? 'What are you planning?' : 'Sedang menyiapkan acara atau mengembangkan usaha?'}</h2></div>
        <Link className="btn" to="/paket">{en ? 'Explore bundles' : 'Lihat paket'}</Link>
      </section>
      <div className="wash">
        <FAQ short />
      </div>
      <Callout />
    </>
  )
}
function DemoLink({ p, mode = '', className = 'btn' }) {
  const en = useWords()
  if (p.disabled) return <span className="mutetext">{en ? 'Demo paused' : 'Demo nonaktif'}</span>
  const props = {
    className,
    children: (
      <>
        {p.time ? (en ? 'Play now' : 'Mainkan') : en ? 'Try demo' : 'Coba demo'}
      </>
    ),
  }
  return p.original ? (
    <a href={p.demo + (mode ? '?mode=' + mode : '')} {...props} />
  ) : (
    <Link to={p.demo} {...props} />
  )
}
function Card({ p }) {
  const en = useWords()
  return (
    <article className={'card ' + p.group}>
      <Link to={detail(p)} className="photo" aria-label={title(p, en)}>
        <Picture loading="lazy" src={cover(p, !!p.time && !p.image)} alt={title(p, en)} />
      </Link>
      <div className="cardin">
        <div className="row categoryline">
          <span>{p.category}</span>
          {p.time ? (
            <small>
              <Clock3 />
              {p.time} {en ? 's' : 'dtk'}
            </small>
          ) : (
            <small>
              {p.custom ? en ? 'By request' : 'Sesuai kebutuhan' : p.brand
                ? en
                  ? 'Sample site'
                  : 'Contoh web'
                : p.original
                  ? en
                    ? 'Interactive demo'
                    : 'Demo interaktif'
                  : en
                    ? 'Simulation'
                    : 'Simulasi'}
            </small>
          )}
        </div>
        <h3>
          <Link to={detail(p)}>{title(p, en)}</Link>
        </h3>
        <p>{en ? p.en : p.desc}</p>
        <div className="row bottom">
          <Link to={detail(p)} className="textlink">
            {en ? 'Details' : 'Lihat detail'}
          </Link>
          <DemoLink p={p} className="btn compact" />
        </div>
      </div>
    </article>
  )
}
export function Catalog({ group }) {
  const en = useWords(),
    list = inventory.filter((x) => x.group === group && !x.disabled)
  return (
    <>
      <Seo title={label(group, en)} description={groupInfo[group][en ? 5 : 2]} />
      <section className={'pageband ' + group}>
        <div className="wrap">
          <h1>
            {groupInfo[group][en ? 4 : 1]}
            <span>.</span>
          </h1>
          <p>{groupInfo[group][en ? 5 : 2]}</p>
        </div>
      </section>
      {group==='website'&&list.length===12&&<p className="wrap srtHint">{en?'Eight core options and four tailored services.':'Delapan pilihan utama dan empat layanan sesuai kebutuhan.'} <Link to="/paket">{en?'Explore bundles':'Lihat paket layanan'}</Link></p>}
      <Collection list={list} group={group} />
      {group === 'games' && <ModeList />}
      <Callout />
    </>
  )
}
export function Gallery() {
  const en = useWords(),
    list = inventory.filter((x) => !x.disabled)
  return (
    <>
      <Seo title={en ? 'Demo gallery' : 'Galeri Demo'} />
      <section className="pageband">
        <div className="wrap">
          <h1>
            {en ? 'Demo gallery' : 'Galeri demo'}
            <span>.</span>
          </h1>
          <p>
            {en
              ? 'Sample content only. Please use fictional data. Many demos are in Indonesian.'
              : list.filter(p=>!p.custom).length+' produk utama dan '+list.filter(p=>p.custom).length+' layanan sesuai kebutuhan. Pakai data fiktif. Transaksi, hadiah, dan angka pada demo hanya simulasi.'}
          </p>
        </div>
      </section>
      <Collection list={list} />
      {s.projects?.length > 0 && (
        <section className="wrap blockpad">
          <h2>{en ? 'Portfolio' : 'Portofolio klien'}</h2>
          <div className="cards">
            {s.projects.map(([name, text, img], i) => (
              <article key={i} className="card">
                {img && <Picture src={img} alt="" />}
                <div className="cardin">
                  <h3>{name}</h3>
                  <p>{text}</p>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
      <Callout />
    </>
  )
}
function Collection({ list, group }) {
  const [layout, view] = useState(() => {
    try {
      return sessionStorage.getItem('srt-view') === 'list' ? 'list' : 'grid'
    } catch {
      return 'grid'
    }
  })
  function switchView(type) {
    view(type)
    try {
      sessionStorage.setItem('srt-view', type)
    } catch {
      /* optional */
    }
  }

  const en = useWords(),
    [qs, set] = useSearchParams()
  const edit = (k, v) => {
    const next = new URLSearchParams(qs)
    if (v) next.set(k, v)
    else next.delete(k)
    set(next, { replace: true, preventScrollReset: true })
  }
  const sel = qs.get('jenis') || '',
    q = qs.get('q') || '',
    goal = qs.get('tujuan'),
    d = qs.get('waktu')
  const kind = (p) => (group ? p.category : p.group)
  const choices = [...new Set(list.map(kind))]
  const results = list.filter(
    (p) =>
      (!sel || sel === kind(p)) &&
      (!goal || [p.goal, p.secondary].includes(goal)) &&
      (!d || (d === 'fast' ? parseInt(p.time) <= 30 : parseInt(p.time) > 30)) &&
      [p.name, p.desc, p.en, p.category, p.brand, p.goal, p.secondary, label(p.group, en), p.slug]
        .join(' ')
        .toLowerCase()
        .includes(q.trim().toLowerCase()),
  )
  return (
    <section className="wrap results">
      <div className="filters">
        <label className="search">
          <Search />
          <input
            type="search"
            placeholder={en ? 'Search demos…' : 'Cari nama atau kebutuhan…'}
            aria-label="Cari"
            value={q}
            onChange={(e) => edit('q', e.target.value)}
          />
        </label>
        {group === 'games' && (
          <>
            <select aria-label="Tujuan" value={goal || ''} onChange={(e) => edit('tujuan', e.target.value)}>
              <option value="">{en ? 'Any goal' : 'Semua tujuan'}</option>
              {[...new Set(list.flatMap((p) => [p.goal, p.secondary]))].map((g) => (
                <option key={g}>{g}</option>
              ))}
            </select>
            <select aria-label="Durasi" value={d || ''} onChange={(e) => edit('waktu', e.target.value)}>
              <option value="">{en ? 'Any duration' : 'Semua durasi'}</option>
              <option value="fast">{en ? 'Starts at ≤30s' : 'Mulai ≤30 detik'}</option>
              <option value="long">{en ? 'Starts at >30s' : 'Mulai >30 detik'}</option>
            </select>
          </>
        )}
        <span className="mutetext" role="status">
          {results.length} {en ? 'results' : 'hasil'}
        </span>
        <div className="switcher">
          <button
            aria-label={en ? 'Grid' : 'Tampilan gambar'}
            aria-pressed={layout === 'grid'}
            onClick={() => switchView('grid')}
          >
            <LayoutGrid />
          </button>
          <button
            aria-label={en ? 'List' : 'Tampilan daftar'}
            aria-pressed={layout === 'list'}
            onClick={() => switchView('list')}
          >
            <List />
          </button>
        </div>
      </div>
      <div className="chips">
        {['', ...choices].map((c) => (
          <button key={c} aria-pressed={c === sel} onClick={() => edit('jenis', c)}>
            {!c ? (en ? 'All' : 'Semua') : group ? c : label(c, en)}
          </button>
        ))}
      </div>
      {results.length ? (
        <div className={layout === 'list' ? 'cards listview' : 'cards'}>
          {results.map((p) => (
            <Card p={p} key={p.slug} />
          ))}
        </div>
      ) : (
        <div className="empty">
          <h3>{en ? 'No match' : 'Belum ada hasil yang cocok'}</h3>
          <button className="btn" onClick={() => set({})}>
            {en ? 'Clear filters' : 'Hapus filter'}
          </button>
        </div>
      )}
    </section>
  )
}
function ModeList({ p, mode, choose }) {
  const en = useWords()
  return (
    <section id="mode" className="wrap blockpad">
      <div className="heading">
        <span className="over">{en ? 'Event formats' : 'Format acara'}</span>
        <h2>{en ? 'Nine ways to play' : '9 mode permainan'}</h2>
        <p>
          {p
            ? en
              ? 'Select a mode, then launch the game.'
              : 'Pilih mode lalu tekan Mainkan. Anda juga dapat mengubah level lewat tombol pengaturan di arena.'
            : en
              ? 'Choose a game to try each format.'
              : 'Pilih game dan buka detailnya untuk mencoba mode yang sesuai.'}
        </p>
      </div>
      <div className="cards modestack">
        {modes.map(([k, n, d, e]) =>
          p ? (
            <button key={k} aria-pressed={mode === k} onClick={() => choose(k)}>
              <b>
                {en ? e : n}
                {mode === k && <Check />}
              </b>
              <p>{d}</p>
            </button>
          ) : (
            <article key={k}>
              <b>{en ? e : n}</b>
              <p>{d}</p>
            </article>
          ),
        )}
      </div>
      {p && (
        <div className="actions">
          <DemoLink p={p} mode={mode} />
          <strong>{modes.find((m) => m[0] === mode)[en ? 3 : 1]}</strong>
        </div>
      )}
    </section>
  )
}
export function Product({ group }) {
  const { slug } = useParams(),
    en = useWords(),
    list = inventory.filter(p=>!p.disabled)
  const [media, pick] = useState(group === 'games' ? 1 : 0),
    [mode, choose] = useState('free')
  const p = list.find((x) => x.slug === slug && x.group === group)
  if (!p) return <NotFound />
  const game = !!p.time,
    more = list
      .filter((q) => q.group === group && q.slug !== p.slug && !q.disabled)
      .sort((a, b) => Number(b.category === p.category) - Number(a.category === p.category))
      .slice(0, 3)
  const guide = game
    ? [
        p.desc,
        'Pilih mode, buka arena, lalu pilih tingkat kesulitan. Aktifkan suara jika diinginkan.',
        'Tekan Mulai Main. Setelah ronde berakhir, lihat hasil dan coba lagi.',
      ]
    : p.steps
  const ex = game
    ? p.use
    : p.product
      ? p.product.desc[en ? 'en' : 'id']
      : en
        ? 'Explore this working sample in different viewport widths.'
        : 'Jelajahi contoh ' +
          p.brand +
          ' dan bandingkan tata letaknya pada layar desktop, tablet, serta ponsel.'
  return (
    <div className={group}>
      <Seo title={title(p, en)} description={en ? p.en : p.desc} />
      <div className="wrap crumbs">
        <Link to="/">{en ? 'Home' : 'Beranda'}</Link>
        <ChevronRight />
        <Link to={'/' + group}>{label(group, en)}</Link>
        <ChevronRight />
        {title(p, en)}
      </div>
      <section className="wrap feature">
        <div>
          <span className="over">
            {p.category}{' '}
            {game
              ? ' · ' + p.time + (en ? ' seconds' : ' detik')
              : p.brand
                ? ' · ' + p.brand
                : p.original
                  ? ' · Demo interaktif'
                  : ' · Simulasi fitur'}
          </span>
          <h1>{title(p, en)}</h1>
          {!en && p.highlights && <p style={{whiteSpace:'pre-line'}}>{p.highlights}</p>}
          {p.custom && <p className="srtCustom">{en ? 'By request. This demo illustrates a possible project. We confirm feasibility, features and timing during consultation.' : 'Sesuai kebutuhan. Demo ini menunjukkan contoh alur. Ketersediaan, fitur dan waktu pengerjaan dikonfirmasi saat konsultasi.'}</p>}
          <p>{en ? p.en : p.desc}</p>
          {game && (
            <label className="modefield">
              {en ? 'Event mode' : 'Mode acara'}
              <select value={mode} onChange={(e) => choose(e.target.value)}>
                {modes.map((m) => (
                  <option key={m[0]} value={m[0]}>
                    {m[en ? 3 : 1]}
                  </option>
                ))}
              </select>
            </label>
          )}
          <div className="actions">
            <DemoLink p={p} mode={game ? mode : ''} />
            <Link className="btn ghost" to={'/contact?produk=' + p.slug + (game ? '&mode=' + mode : '')}>
              <MessageCircle />
              {en ? 'Discuss' : 'Konsultasi'}
            </Link>
          </div>
          <small>
            {game
              ? 'Skor dan hadiah hanya untuk simulasi.'
              : en
                ? 'Use sample data in the demo.'
                : 'Gunakan data fiktif untuk mencoba demo.'}
          </small>
        </div>
        <div className="viewer">
          {media === 2 ? (
            <video
              controls
              autoPlay
              muted
              playsInline
              poster={cover(p)}
              src={'/previews/' + p.slug + '.mp4'}
            />
          ) : (
            <Picture src={cover(p, media === 1)} alt={title(p, en)} />
          )}
          {p.original && (
            <div className="chips">
              {(game ? ['Menu', 'Arena', 'Video'] : ['Beranda', 'Dashboard']).map((t, i) => (
                <button key={i} aria-pressed={i === media} onClick={() => pick(i)}>
                  {t}
                </button>
              ))}
            </div>
          )}
        </div>
      </section>
      <section className="wash">
        <div className="wrap pair blockpad">
          <div>
            <h2>{en ? 'How to try it' : 'Cara mencoba'}</h2>
            {guide.map((line, i) => (
              <div className="step" key={i}>
                <span>{i + 1}</span>
                {line}
              </div>
            ))}
            {p.paths?.length > 0 && !p.disabled && (
              <div className="chips">
                {p.paths.map((path) => (
                  <a key={path} href={p.demo + '#' + (slug === 'event-dashboard' ? '' : '/') + path}>
                    {sections[path]}
                  </a>
                ))}
              </div>
            )}
          </div>
          <div>
            <h2>
              {game ? (en ? 'Event idea' : 'Contoh di acara') : en ? 'About the service' : 'Tentang layanan'}
            </h2>
            <p>{ex}</p>
            <p>
              {game
                ? 'Untuk mode hadiah, peserta menunjukkan foto kode kemenangan kepada panitia. Panitia memeriksa dan menandai kode saat menyerahkan hadiah. Kode demo tidak berlaku di acara.'
                : p.product
                  ? p.product.targets.join(' · ')
                  : 'Nama, produk, dan data pada contoh bersifat fiktif. Tampilan, konten, dan proses bisnis dapat disesuaikan.'}
            </p>
            <Link className="textlink" to={'/contact?produk=' + slug + (game ? '&mode=' + mode : '')}>
              {en ? 'Request a quote' : 'Minta penawaran'}
            </Link>
          </div>
        </div>
      </section>
      {game && (
        <>
          <ModeList p={p} mode={mode} choose={choose} />
          <div className="wrap">
            <aside className="brief">
              <h3>{en ? 'Plan your game station' : 'Persiapan booth permainan'}</h3>
              <p>
                {en
                  ? 'Choose controls for your phone, tablet or computer. For a large screen, connect the computer to the TV. Use the demo settings to try levels and formats.'
                  : 'Untuk layar besar, sambungkan laptop ke TV dan siapkan mouse atau layar sentuh. Di HP, coba kontrol sentuh. Gunakan tombol pengaturan pada menu game untuk menguji mode dan level.'}
              </p>
              <p>
                {en
                  ? 'Discuss custom artwork, sound, duration, score thresholds, prize inventory and staff access before the event.'
                  : 'Sebelum acara, sepakati gambar dan musik, durasi, target skor, stok hadiah, serta akses panitia. Panel dan penyimpanan data acara disiapkan terpisah dari demo publik.'}
              </p>
            </aside>
          </div>
        </>
      )}
      {p.brand && (
        <div className="wrap">
          <aside className="brief">
            {!en && demoFeatures[slug]&&<div className="includedWeb">
              <h3>Fitur yang bisa dicoba</h3>
              {demoFeatures[slug].map(item=><div className="step" key={item}><Check/>{item}</div>)}
            </div>}
            <h3>{en ? 'Planning a project' : 'Yang perlu disiapkan'}</h3>
            <p>
              {en
                ? 'Share your brand assets, target audience, sample content and which parts of the demo you would like to adapt.'
                : 'Siapkan logo, contoh konten, target pengguna, dan bagian demo yang ingin diadaptasi. Saat konsultasi, tentukan halaman, kebutuhan pengelolaan data, integrasi, domain, serta dukungan setelah peluncuran.'}
            </p>
          </aside>
        </div>
      )}
      {p.product && (
        <section className="wrap pair blockpad">
          <div>
            <h2>Fitur yang dapat dipesan</h2>
            <p>Lingkup akhir disepakati saat konsultasi. Demo memperlihatkan sebagian alur.</p>
            {p.product.features.map((f) => (
              <div className="step" key={f}>
                <Check />
                {f}
              </div>
            ))}
          </div>
          <div>
            <h2>Alur di acara</h2>
            {p.product.howItWorks.map((f, i) => (
              <div className="step" key={f}>
                <span>{i + 1}</span>
                {f}
              </div>
            ))}
          </div>
        </section>
      )}
      <section className="wrap blockpad">
        <div className="heading">
          <h2>{en ? 'Explore more' : 'Lihat juga'}</h2>
        </div>
        <div className="cards">
          {more.map((a) => (
            <Card key={a.slug} p={a} />
          ))}
        </div>
      </section>
      <Callout />
    </div>
  )
}
export function FAQ({ short = false }) {
  const en = useWords()
  const items = [
    ...(s.faq || []),
    ...(en
      ? [
          [
            'Can I try a demo without signing up?',
            'Yes. Please use fictional details. Demo transactions and rewards have no real value.',
          ],
          [
            'Can a game run without prizes?',
            'Yes. Try free play, a score competition, team play or a booth mission.',
          ],
        ]
      : [
          [
            'Apakah demo bisa dicoba tanpa akun?',
            'Ya. Buka galeri demo dan pilih layanan. Gunakan data fiktif karena semua pemesanan, tiket, dan hadiah di sini bersifat simulasi.',
          ],
          [
            'Apakah game harus menggunakan hadiah?',
            'Tidak. Anda bisa memilih main bebas, kompetisi skor, tantangan tim, atau misi antarbeberapa booth.',
          ],
        ]),
    ...(en ? FAQ_PAGE_EN : FAQ_PAGE).items.slice(2),
  ]
  return (
    <section className="wrap pair blockpad faqarea">
      {!short && <Seo title="FAQ" />}
      <div>
        <h2>{en ? 'Common questions' : 'Pertanyaan umum'}</h2>
        {short && (
          <Link to="/faq" className="textlink">
            {en ? 'View all' : 'Lihat seluruh FAQ'}
            <ArrowRight />
          </Link>
        )}
      </div>
      <div>
        {items.slice(0, short ? 5 : undefined).map(([q, a], i) => (
          <details key={i}>
            <summary>{q}</summary>
            <p>{a}</p>
          </details>
        ))}
      </div>
    </section>
  )
}

import { demoFeatures } from './data/demoFeatures'
import Website from './Website'
import Operations from './Operations'
import { flows } from './data/workflows'
import { useEffect, useState, useRef } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  Monitor,
  Tablet,
  Smartphone,
  X,
  Download,
  Camera,
  RotateCcw,
} from 'lucide-react'
import { detail, inventory } from './data/library'
import NotFound from './pages/NotFound'
import Seo from './components/Seo'
import './try.css'
import './showroom.css'
function Modal({ name, close, children }) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    el.showModal()
    const before = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { el.close(); document.body.style.overflow = before }
  }, [])
  return (
    <dialog aria-label={name} className="window" ref={ref} onCancel={close}>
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
  const View = flows[slug] ? Operations : slug === 'event-photobooth' ? Studio : Website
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
          {p.brand || p.name} <small>· Demo SRT</small>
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
        <View key={p.slug + id} p={p} Dialog={Modal} />
      </div>
      {modal && (
        <Modal name={modal === 'guide' ? p.name : 'Atur ulang demo?'} close={() => show('')}>
          {modal === 'guide' ? (
            <>
              <h4>Langkah mencoba</h4>
              <ol>
                {p.steps.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ol>
              {demoFeatures[slug]&&<div className="included"><h4>Yang bisa dicoba</h4><ul>{demoFeatures[slug].map(item=><li key={item}>{item}</li>)}</ul></div>}
              {p.product && <details className="included"><summary>Fitur dalam paket layanan</summary><ul>{p.product.features.map(line=><li key={line}>{line}</li>)}</ul><p>Integrasi dan pengiriman ke penerima asli hanya aktif pada versi klien.</p></details>}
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
function Studio({ p }) {
  const
    canvas = useRef(null),
    video = useRef(null),
    stream = useRef(null)
  const [tone, color] = useState('#16386c'),
    [name, person] = useState('SRT Conference'),
    [image, img] = useState(null),
    [camera, setCam] = useState(false),
    [error, err] = useState(''),
    [shots, setShots] = useState([]),
    [layout, setLayout] = useState('Tunggal'),
    [count, countdown] = useState(0),
    [theme, setTheme] = useState('Klasik'),
    [message, say] = useState(''),
    [pending, request] = useState(false)
  const timer = useRef()
  const [sampleBusy,loadingPhoto]=useState(false)
  function example(){
    stop();err('');loadingPhoto(true)
    const sample=new Image()
    sample.onload=()=>{addPhoto(sample);loadingPhoto(false)}
    sample.onerror=()=>{err('Foto contoh belum termuat. Pilih foto lokal.');loadingPhoto(false)}
    sample.src='/studio/concert.webp'
  }
  function addPhoto(photo){
    setShots(old=>[photo,...old].slice(0,6))
    img(photo); say('Foto masuk galeri sesi. Pilih bingkai atau ambil foto lagi.')
  }
  function shoot(){
    if(!video.current?.videoWidth || count) return
    let remaining=3
    countdown(remaining)
    timer.current=setInterval(()=>{
      remaining--
      countdown(remaining)
      if(!remaining) {clearInterval(timer.current);snap()}
    },1000)
  }
  const stop = () => {
    clearInterval(timer.current);countdown(0)
    stream.current?.getTracks().forEach((t) => t.stop())
    stream.current = null
    setCam(false)
  }
  useEffect(
    () => () => {
      clearInterval(timer.current)
      stream.current?.getTracks().forEach((t) => t.stop())
    },
    [],
  )
  async function start() {
    if (pending) return
    request(true)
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
    } finally {request(false)}
  }
  function snap() {
    const v = video.current
    if (!v?.videoWidth) {err('Kamera belum siap. Coba kembali.');return}
    const el = document.createElement('canvas')
    el.width = v.videoWidth
    el.height = v.videoHeight
    el.getContext('2d').drawImage(v, 0, 0)
    addPhoto(el)
    stop()
  }
  function file(e) {
    const f = e.target.files?.[0]
    if (!f) return
    e.target.value=''
    stop()
    err('')
    if (f.size > 10000000) {
      err('Ukuran foto maksimal 10 MB.')
      return
    }
    const a = new Image(),
      u = URL.createObjectURL(f)
    a.onload = () => {
      addPhoto(a)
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
      h = 1000
    g.fillStyle = tone
    g.fillRect(0, 0, w, h)
    g.lineWidth = 5
    g.strokeStyle = '#ffffff55'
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
      if (image) {
        const photos=layout==='Triptych'?[image,...shots.filter(x=>x!==image)].slice(0,3):[image]
        const width=(1060-(photos.length-1)*12)/photos.length
        photos.forEach((photo,i)=>{
          const k=Math.max(width/photo.width,720/photo.height)
          const x=70+i*(width+12)
          g.save()
          g.beginPath();g.rect(x,70,width,720);g.clip()
          if(theme==='Monokrom')g.filter='grayscale(100%)'
          if(theme==='Hangat')g.filter='sepia(35%)'
          g.drawImage(photo,x+(width-photo.width*k)/2,430-photo.height*k/2,photo.width*k,photo.height*k)
          g.restore()
        })
      } else {
        g.fillStyle = '#ffffff22'
        g.fillRect(70, 70, 1060, 720)
        text('Foto Anda', 437, 66, 'white', 'Georgia')
        text('Pilih foto atau gunakan kamera', 500, 28, 'white')
      }
      text(name || 'SRT Conference', 870, 51, 'white', 'Georgia')
      text('S U M B E R   R E J E K I   T E C H    /    D E M O', 924, 20, 'white')
  }, [name, tone, image, shots, layout, theme])
  function save() {
    const a = document.createElement('a')
    a.href = canvas.current.toDataURL()
    a.download = 'SRT-Demo-' + p.slug + '.png'
    a.click()
    say('Unduhan PNG disiapkan untuk '+name+'.')
  }
  return (
    <section className="dash">
      <span className="over">Studio demo</span>
      <h1>{p.name}</h1>
      <p className="studioHelp">Ambil foto atau pilih dari perangkat. Galeri menyimpan enam foto terakhir selama sesi ini.</p>
      <div className="maker">
        <div>
              <label>
                Pilih foto lokal
                <input type="file" accept="image/png,image/jpeg,image/webp" onChange={file} />
              </label>
              <button type="button" className="under" disabled={sampleBusy||pending} onClick={example}>{sampleBusy?'Memuat…':'Gunakan foto contoh'}</button>
              <video hidden={!camera} autoPlay muted playsInline ref={video} />
              <div className="actions">
                <button className="btn ghost compact" disabled={pending||sampleBusy||count>0} onClick={camera ? shoot : start}>
                  <Camera />
                  {count?'Siap dalam '+count:camera ? 'Ambil foto · 3 dtk' : 'Buka kamera'}
                </button>
                {camera && <button onClick={stop}>Tutup kamera</button>}
              </div>
              {shots.length>0&&<><div className="studioTools">{shots.map((x,i)=><button aria-pressed={x===image} key={i} onClick={()=>img(x)}>Foto {shots.length-i}</button>)}</div>
              <button className="under" onClick={()=>{setShots([]);img(null);say('Galeri dikosongkan.')}}><RotateCcw/>Hapus galeri</button></>}
              <label>Susunan foto<select value={layout} onChange={e=>setLayout(e.target.value)}><option>Tunggal</option><option value="Triptych">Kolase · hingga tiga foto</option></select></label>
              <label>
                Keterangan foto
                <input value={name} maxLength="45" onChange={(e) => person(e.target.value)} />
              </label>
              <small>Foto diproses di perangkat ini.</small>
          <label>
            Efek foto
            <select value={theme} onChange={e=>setTheme(e.target.value)}>{(['Klasik','Monokrom','Hangat']).map(x=><option key={x}>{x}</option>)}</select>
          </label>
          <label>
            Warna bingkai
            <select value={tone} onChange={(e) => color(e.target.value)}>
              <option value="#16386c">Biru laut</option>
              <option value="#026958">Zamrud</option>
              <option value="#733061">Anggrek</option>
            </select>
          </label>
          <button className="btn" disabled={!image} onClick={save}>
            <Download />
            Unduh PNG
          </button>
          {error&&<p role="alert">{error}</p>}
          <p role="status">{message}</p>
        </div>
        <div className="previewFrame"><canvas aria-label="Pratinjau hasil" width="1200" height={1000} ref={canvas} />
        <p>Pratinjau · Foto tetap di perangkat Anda.</p></div>
      </div>
    </section>
  )
}

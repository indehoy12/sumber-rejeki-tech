import {useState, useRef} from 'react'
import {ShoppingBag, Search, Plus, Minus, Check, Trash2} from 'lucide-react'
import Picture from './components/Picture'
const rupiah = (n) => 'Rp' + Number(n).toLocaleString('id-ID')
const today = () => new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10)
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

const stories = {
  'company-profile': {
    intro:'Arsitektur & interior', title:'Proyek pilihan', section:'Layanan',
    note:'Dari survei tapak sampai pengawasan di lapangan, satu tim mendampingi setiap tahap pembangunan.',
    services:['Rancang bangun','Desain interior','Renovasi'],
    tags:['Hunian · 140 m²','Komersial · 85 m²','Kantor · 96 m²'],
    details:['Teras selebar dua meter menghubungkan ruang makan dengan kebun. Pintu geser membuka seluruh sisi rumah pada pagi hari.','Alur barista dan pelanggan dipisahkan dengan meja panjang dari kayu jati. Kursi dekat jendela mendapat cahaya tanpa terkena silau sore.','Panel akustik bergerak membagi studio menjadi dua ruang rekaman. Saat panel dilipat, seluruh tim dapat berkumpul di satu meja.'],
    ask:'Apa yang perlu dibawa saat konsultasi?',answer:'Siapkan denah atau ukuran perkiraan, beberapa foto lokasi, dan kisaran anggaran. Pertemuan pertama berlangsung sekitar 30 menit.',
    field:'Lokasi dan luas bangunan',placeholder:'Pekalongan, 120 m²',result:'Permintaan konsultasi',next:'Tim desain akan meninjau lokasi dan menyusun agenda pertemuan.'
  },
  'landing-page': {
    intro:'Lokakarya daring',title:'Kelas akhir pekan',section:'Program',
    note:'Bawa satu ide produk. Dalam dua jam, mentor akan memandu latihan dan memberi umpan balik untuk hasil kerjamu.',
    services:['Materi persiapan','Sesi langsung','Ulasan mentor'],
    tags:['Riset','Desain','Validasi'],details:['Susun panduan wawancara, praktik berpasangan, dan rangkum tiga masalah pengguna.','Rancang alur inti aplikasi dan buat prototipe interaktif dengan Figma.','Uji satu skenario bersama teman sekelas lalu susun daftar perbaikan.'],
    ask:'Bisa ikut tanpa pengalaman desain?',answer:'Bisa. Siapkan laptop, browser, dan satu ide yang ingin dikembangkan. Modul awal tersedia sebelum kelas.',
    field:'Topik yang ingin dipelajari',placeholder:'Menyusun alur aplikasi',result:'Pendaftaran kelas',next:'Siapkan laptop dan baca modul pengantar sebelum sesi dimulai.'
  },
  portfolio:{
    intro:'Grafis & arahan seni',title:'Arsip karya',section:'Profil',
    note:'Saya bekerja bersama musisi, pemilik usaha kecil, dan pengelola ruang seni. Proyek biasanya dimulai dengan obrolan tentang siapa yang akan melihat karya ini.',
    services:['Identitas visual','Kemasan','Poster'],
    tags:['Identitas · 2026','Kemasan · 2025','Musik · 2025'],details:['Lambang modular mengikuti bentuk jendela studio. Sistemnya dipakai untuk papan nama, katalog pameran, dan tiket masuk.','Warna daun teh dan ilustrasi bunga membedakan tiga varian rasa di rak. Label tetap mudah dibaca pada bungkus kecil.','Tipografi besar mengambil ritme dari daftar lagu. Komposisi disiapkan untuk poster cetak, tiket, dan layar panggung.'],
    ask:'Apa saja berkas yang diserahkan?',answer:'Setiap proyek dilengkapi panduan penggunaan, berkas siap cetak, dan aset digital sesuai media yang disepakati.',
    field:'Ceritakan kebutuhan proyek',placeholder:'Identitas visual untuk toko buku',result:'Brief proyek',next:'Nara akan meninjau ruang lingkup dan menyusun estimasi waktu.'
  },
  'e-commerce':{
    intro:'Koleksi ruang keluarga',title:'Pilihan untuk rumah',section:'Material',
    note:'Kayu berserat alami dan kain tenun bertekstur ringan dipilih untuk perabot yang digunakan setiap hari.',
    services:['Kayu solid','Finishing matte','Perakitan tersedia'],
    tags:['Kursi','Meja','Lampu'],details:['Kayu sungkai, dudukan tenun. Lebar 56 cm, tinggi dudukan 43 cm.','Meja bundar berdiameter 68 cm. Tinggi 41 cm dengan tepi membulat.','Kap linen dengan kaki kayu setinggi 42 cm. Fitting E27, bohlam terpisah.'],
    ask:'Bagaimana cara merawat kayunya?',answer:'Bersihkan dengan kain lembap lalu keringkan. Pakai alas untuk minuman panas dan hindari sinar matahari langsung.',
    field:'Alamat pengiriman',placeholder:'Jl. Contoh 12, Kota Pekalongan',result:'Pesanan',next:'Pesanan masuk ke antrean pengemasan. Nomor ini bisa dibuka kembali lewat riwayat.'
  },
  'product-catalog':{
    intro:'Penyangrai kopi',title:'Koleksi biji kopi',section:'Sangrai',
    note:'Kami membeli lot kecil dari petani di tiga daerah. Setiap Senin, profil sangrai disesuaikan dengan hasil seduh minggu itu.',
    services:['Petik merah','Sangrai mingguan','Giling sesuai alat'],
    tags:['Aceh','Bali','Sulawesi'],details:['1.500 mdpl · Semi-washed. Cocok untuk kopi susu dan espresso dengan rasa cokelat yang panjang.','1.250 mdpl · Washed. Seduh dengan V60 untuk menonjolkan aroma jeruk.','1.400 mdpl · Natural. Coba dengan French press agar rasa kacang lebih terasa.'],
    ask:'Apakah bisa pesan untuk kedai?',answer:'Pilih varian dan jumlah kemasan yang dibutuhkan. Tim kami menyusun penawaran berdasarkan total berat dan alamat pengiriman.',
    field:'Kota tujuan dan nama kedai',placeholder:'Semarang, Kedai Tepi',result:'Permintaan penawaran',next:'Daftar sudah disusun. Harga grosir dan ongkir dihitung oleh tim penjualan.'
  },
  school:{
    intro:'Penerimaan murid baru',title:'Program keahlian',section:'Pendaftaran',
    note:'Pilih satu jurusan, isi formulir, lalu simpan nomor pendaftaran. Berkas asli diperiksa saat kunjungan ke sekolah.',
    services:['Seleksi berkas','Wawancara','Daftar ulang'],
    tags:['Teknologi','Bisnis','Kreatif'],details:['Siswa membuat situs kelas, belajar basis data, dan menjalani praktik kerja di studio perangkat lunak.','Simulasi kas, pembukuan, dan perpajakan usaha kecil menggunakan aplikasi akuntansi.','Studio fotografi, lab ilustrasi, dan pameran portofolio pada akhir tahun.'],
    ask:'Berkas apa yang harus disiapkan?',answer:'Siapkan rapor, kartu keluarga, dan tanda lulus untuk verifikasi langsung. Tidak perlu mengunggah dokumen pribadi ke demo ini.',
    field:'Asal sekolah',placeholder:'SMP Pelita',result:'Pendaftaran murid',next:'Simpan nomor ini untuk verifikasi berkas di bagian tata usaha.'
  },
  organization:{
    intro:'Aksi pesisir',title:'Agenda relawan',section:'Tentang kami',
    note:'Setiap akhir pekan, kami bekerja bersama warga untuk merawat garis pantai Pekalongan dan mengurangi sampah dari rumah.',
    services:['Konservasi','Aksi bersih','Edukasi warga'],
    tags:['Sabtu · 07.00','Minggu · 06.30','Sabtu · 15.00'],details:['Bertemu di pondok bibit. Tim akan menunjukkan cara memilih dan menanam bibit di lahan basah.','Berkumpul di gerbang pantai. Setiap kelompok mendata hasil pungutan sebelum sampah dipilah.','Lokasi di balai warga. Bantu tim menimbang sampah dan mencatat tabungan keluarga.'],
    ask:'Boleh datang sendiri?',answer:'Boleh. Koordinator akan membagi kelompok di lokasi. Bawa topi, air minum, dan sepatu tertutup.',
    field:'Domisili',placeholder:'Pekalongan Barat',result:'Pendaftaran relawan',next:'Datang 15 menit lebih awal untuk pengarahan dan pembagian perlengkapan.'
  },
  booking:{
    intro:'Studio foto · Pekalongan',title:'Paket pemotretan',section:'Studio',
    note:'Studio berpendingin udara dengan cahaya alami, ruang ganti, dan pilihan latar polos. Pilih jadwal yang tersedia untuk mengunci sesi.',
    services:['Pilihan latar','Arahan pose','Galeri digital'],
    tags:['Rp150.000','Rp450.000','Rp300.000'],details:['Satu latar dan tiga foto yang sudah disunting.','Dua latar, delapan foto suntingan, dan satu cetakan 10R.','Satu latar, lima foto suntingan, dan properti wisuda.'],
    ask:'Bagaimana jika jadwal berubah?',answer:'Buka riwayat reservasi lalu batalkan sesi. Jam itu akan tersedia lagi dan Anda bisa memilih waktu baru.',
    field:'Catatan untuk fotografer',placeholder:'Ingin latar warna krem',result:'Reservasi',next:'Sesi sudah tercatat. Datang 10 menit lebih awal untuk persiapan.'
  },
}
stories.redesign = stories['company-profile']
const picture = name => '/studio/'+name+'.webp'
const hours = ['09.00','10.00','11.00','13.00','14.00','15.00']
function Artwork({slug, index, title}){
  if(slug==='e-commerce') return <svg className="piece" viewBox="0 0 340 220" aria-label={title} role="img">
    <ellipse cx="170" cy="189" rx="100" ry="7" fill="#694126" opacity=".12"/>
    <g fill="#9a6640" stroke="#6e472c" strokeLinejoin="round" strokeWidth="3">
      {index===0?<><path d="M102 61l13 124h10l-5-124zm136 0-13 124h-10l5-124z"/><rect x="99" y="36" width="142" height="62" rx="20" fill="#bc8d62"/><rect x="95" y="114" width="150" height="20" rx="5"/><rect x="96" y="103" width="148" height="21" rx="10" fill="#efdfc9"/><path d="M104 134l-6 56h12l8-56zm132 0 6 56h-12l-8-56z"/></>:index===1?<><path d="M87 98l-10 85h14l17-85zm166 0 10 85h-14l-17-85zM159 99v68h22V99"/><ellipse cx="170" cy="93" rx="125" ry="32"/><ellipse cx="170" cy="84" rx="125" ry="32" fill="#c08d61"/></>:<><rect x="163" y="76" width="14" height="102"/><ellipse cx="170" cy="180" rx="50" ry="10"/><path d="M128 30h84l30 83H98z" fill="#ffefd0"/><path d="M206 114v30" fill="none"/><circle cx="206" cy="146" r="4"/></>}
    </g></svg>
  if(slug==='product-catalog')return <svg className="piece" viewBox="0 0 340 220" role="img" aria-label={title}>
    <ellipse cx="171" cy="194" rx="81" ry="6" fill="#54331b" opacity=".15"/>
    <path d="M116 20H224L221 48L231 188L217 194H122L109 188L119 48Z" fill={['#732e25','#285243','#263c59'][index]}/>
    <path d="M117 31h106M119 39h102M115 185h110" stroke="#fff" opacity=".55"/>
    <g fill="#ffedcb" textAnchor="middle"><text x="170" y="75" fontFamily="Georgia" fontSize="13">Senja Kopi</text><text x="170" y="118" fontFamily="Georgia" fontSize="21">{title}</text><text x="170" y="165" fontSize="10">250 G</text></g>
  </svg>
  if(slug==='portfolio') return <div className={'piece poster art'+index}><span>{title}</span></div>
  const images = {'company-profile':['house','living','building'],landing:['study','course','print'],school:['course','study','print'],organization:['nature','nature','nature'],booking:['camera','camera','camera']}
  const img=images[slug]||images['company-profile']
  return <Picture className="piece" src={picture(img[index])} alt="" loading="lazy"/>
}


export default function Website({p,Dialog}){
  const {slug,brand}=p
  const [headline,subtitle,browse,cta,tone,tint,choices,info]=sites[slug]
  const story=stories[slug], shop=slug==='e-commerce', catalog=slug==='product-catalog', commerce=shop||catalog,
    booking=slug==='booking', redesign=slug==='redesign', landing=slug==='landing-page'
  const [retro,setRetro]=useState(redesign), [query,filter]=useState(''),[phase,open]=useState(''),
    [index,select]=useState(0), [cart,setCart]=useState([]),[orders,save]=useState([]), [receipt,view]=useState(0),
    [form,fill]=useState(()=>({name:'',email:'',notes:'',date:new Date(Date.now()+(1440-new Date().getTimezoneOffset())*60000).toISOString().slice(0,10),time:'',delivery:25000,payment:'Transfer bank',service:story.services[0]})),
    [variant,choose]=useState(''), [amount,setAmount]=useState(1)
  const items=useRef(), about=useRef(), top=useRef()
  const go=ref=>{open('');requestAnimationFrame(()=>ref.current?.scrollIntoView({block:'start'}))}
  const count=cart.reduce((sum,line)=>sum+line.qty,0),total=shop?cart.reduce((sum,line)=>sum+line.qty*info[line.i],0):0
  const variants=catalog?['Biji utuh','Giling halus','Giling sedang','Giling kasar']:['Natural','Walnut']
  const showDetail=i=>{select(i);choose(variants[0]);setAmount(1);open('detail')}
  const add=()=>{
    const key=index+'-'+variant
    const line=cart.find(x=>x.key===key)
    if(line)change(key,amount)
    else setCart([...cart,{i:index,qty:amount,variant,key}])
    open('cart')
  }
  const change=(key,n)=>setCart(cart.map(x=>x.key===key?{...x,qty:Math.min(x.qty+n,99)}:x).filter(x=>x.qty>0))
  const patch=diff=>fill({...form,...diff})
  const taken=t=>t==='11.00'||(form.date===today()&&+t.split('.')[0]<=new Date().getHours())||orders.some(o=>!o.cancelled&&o.date===form.date&&o.time===t)
  const showReceipt=id=>{view(id);open('success')}
  const order=orders.find(o=>o.id===receipt)
  const submit=()=>{
    if(booking&&(form.date<today()||!form.time||taken(form.time)))return open('form')
    const id=orders.length+1
    save([{...form,cart,total,id,i:index},...orders]);setCart([]);showReceipt(id)
    patch({time:'',notes:''})
  }
  const remaining=99-(cart.find(line=>line.i===index&&line.variant===variant)?.qty||0)
  const heading={cart:shop?'Keranjang':'Daftar permintaan',form:shop?'Pengiriman & pembayaran':cta,detail:choices[index],confirm:'Periksa kembali',success:story.result,history:'Riwayat',cancel:'Batalkan reservasi?'}
  const visible=choices.map((name,i)=>({name,i})).filter(({name,i})=>[name,story.tags[i],info[i]].join(' ').toLowerCase().includes(query.toLowerCase().trim()))
  const ctaAction=()=>commerce?open('cart'):booking||landing?go(items):open('form')
  const lines=phase==='success'?order:({...form,i:index,cart,total})
  const rowList=booking||landing||slug==='organization'
  return <div ref={top} className={'folio '+slug+(retro?' legacy':'')} style={{'--tone':tone,'--tint':tint}}>
    {redesign&&<div className="compare"><span>Versi desain</span>{['Awal','Baru'].map((label,i)=><button key={label} aria-pressed={retro===(i===0)} onClick={()=>setRetro(!i)}>{label}</button>)}</div>}
    <div className="mast">
      <b>{brand}</b>
      <div className="miniLinks"><button onClick={()=>go(about)}>{story.section}</button><button onClick={()=>go(items)}>{story.title}</button>
      {orders.length>0&&<button onClick={()=>open('history')}>Riwayat ({orders.length})</button>}</div>
      <button className="solid" onClick={ctaAction}>{commerce&&<ShoppingBag size={16}/>}{commerce?(shop?'Keranjang':'Daftar')+' ('+count+')':cta}</button>
    </div>
    <div key={String(retro)} className="cover">
      <div><span className="kicker">{story.intro}</span>
        <h1>{retro?'Selamat datang di Aruna Studio':headline}</h1>
        <p>{subtitle}</p><button className="solid" onClick={()=>go(items)}>{browse}</button>
      </div>
      <Picture src={picture(sitePhotos[slug])} alt={story.intro+' · '+brand} fetchPriority="high"/>
    </div>
    <section className="collection" ref={items}>
      <div className="shelfTop"><h2>{story.title}</h2>
        {(commerce||slug==='school'||slug==='portfolio')&&<label className="shelfFind"><Search size={17}/><input type="search" value={query} onChange={e=>filter(e.target.value)} aria-label={'Cari di '+story.title} placeholder={catalog?'Cari kopi atau rasa':shop?'Cari produk':slug==='school'?'Cari program':'Cari karya'}/></label>}
      </div>
      {visible.length===0&&<p>Tidak ada hasil. <button className="under" onClick={()=>filter('')}>Lihat semua</button></p>}
      <div className={rowList?'shelf rows':'shelf'}>
        {visible.map(({name,i})=><button className="item" key={name} onClick={()=>showDetail(i)}>
          {!rowList&&<div className="art"><Artwork slug={slug} title={name} index={i}/></div>}
          <small>{story.tags[i]}</small><h3>{landing?info[i]:name}</h3>
          <span>{shop?rupiah(info[i]):landing?name:info[i]}</span>
          <b>{booking?'Pilih paket':landing?'Lihat kelas':commerce?'Pilih varian':'Lihat detail'}</b>
        </button>)}
      </div>
    </section>
    <section className="aboutBrand" ref={about}>
      <div><span className="kicker">{brand}</span><h2>{story.section}</h2></div>
      <div><p>{story.note}</p>{story.services.map((t,i)=><div className="serviceLine" key={t}><small>0{i+1}</small>{t}</div>)}</div>
    </section>
    <section className="questions">
      <h2>Sering ditanyakan</h2>
      <details><summary>{story.ask}</summary><p>{story.answer}</p></details>
      <details><summary>{booking?'Bagaimana cara memilih sesi?':commerce?'Bagaimana cara memilih varian?':'Bagaimana langkah selanjutnya?'}</summary><p>{commerce?'Buka detail, pilih varian dan jumlah, lalu periksa daftar sebelum konfirmasi.':booking?'Pilih paket, tanggal, dan jam yang masih kosong. Jam yang terisi tidak dapat dipilih kembali.':story.next}</p></details>
    </section>
    <div className="endBrand"><b>{brand}</b><button className="under" onClick={()=>go(top)}>Ke atas</button><button className="solid" onClick={commerce&&!count?()=>go(items):ctaAction}>{commerce&&!count?browse:cta}</button></div>
    {phase&&<Dialog key={phase} name={heading[phase]} close={()=>open('')}>
      <div className="flowBody">
        {phase==='detail'&&<>
          {!rowList&&<div className="art"><Artwork slug={slug} title={choices[index]} index={index}/></div>}
          <p><strong>{story.tags[index]} · {shop?rupiah(info[index]):info[index]}</strong></p><p>{story.details[index]}</p>
          {commerce&&<><label>{catalog?'Gilingan':'Warna'}<select value={variant} onChange={e=>{choose(e.target.value);setAmount(1)}}>{variants.map(v=><option key={v}>{v}</option>)}</select></label>
          <Quantity value={amount} change={n=>setAmount(amount+n)} max={remaining} min={1}/>{amount>remaining&&<p>Maksimal 99 per varian. Ubah jumlah di daftar.</p>}</>}
          <button disabled={commerce&&amount>remaining} className="solid" onClick={commerce?add:()=>open('form')}>{shop?'Tambah ke keranjang':catalog?'Tambah ke daftar':cta}</button>
        </>}
        {phase==='cart'&&<>
          {!count&&<p>Belum ada produk. Pilih varian untuk mulai.</p>}
          {cart.map(line=><div className="bagItem" key={line.key}><strong>{choices[line.i]}</strong><small>{line.variant} {shop&&' · '+rupiah(info[line.i]*line.qty)}</small>
            <Quantity value={line.qty} min={1} change={n=>change(line.key,n)}/>
            <button className="under" aria-label={'Hapus '+choices[line.i]} onClick={()=>change(line.key,-line.qty)}><Trash2 size={16}/> Hapus</button></div>)}
          {count>0&&<><p><strong>{shop?'Subtotal '+rupiah(total):count+' kemasan · '+count*250+' g'}</strong></p><button className="solid" onClick={()=>open('form')}>{shop?'Checkout':cta}</button></>}
          <button className="under" onClick={()=>go(items)}>{browse}</button>
        </>}
        {phase==='form'&&<form onSubmit={e=>{e.preventDefault();open('confirm')}}>
          <small>Simulasi · gunakan data fiktif</small>
          {!commerce&&<label>{story.title}<select value={index} onChange={e=>select(+e.target.value)}>{choices.map((t,i)=><option key={t} value={i}>{t}{landing?' · '+info[i]:''}</option>)}</select></label>}
          {['portfolio','company-profile','redesign'].includes(slug)&&<label>Layanan<select value={form.service} onChange={e=>patch({service:e.target.value})}>{story.services.map(t=><option key={t}>{t}</option>)}</select></label>}
          {booking&&<><label>Tanggal kunjungan<input type="date" min={today()} required value={form.date} onChange={e=>patch({date:e.target.value,time:''})}/></label>
            <fieldset><legend>Jam studio · WIB</legend><div className="slotBox">{hours.map(t=><button key={t} type="button" aria-pressed={form.time===t} disabled={taken(t)} onClick={()=>patch({time:t})}>{t}{taken(t)&&' · penuh'}</button>)}</div>{hours.every(taken)&&<small>Semua sesi hari ini sudah lewat atau terisi. Pilih tanggal lain.</small>}</fieldset></>}
          <label>Nama {slug==='school'?'calon siswa':''}<input autoComplete="off" placeholder="Dina Putri" value={form.name} required maxLength="64" pattern=".*\S.*" onChange={e=>patch({name:e.target.value})}/></label>
          <label>Email<input type="email" autoComplete="off" placeholder="dina@example.com" value={form.email} maxLength="120" required onChange={e=>patch({email:e.target.value})}/></label>
          <label>{story.field}{booking&&' (opsional)'}<textarea placeholder={story.placeholder} maxLength="350" required={!booking} value={form.notes} onChange={e=>patch({notes:e.target.value})}/></label>
          {shop&&<><label>Pengiriman<select value={form.delivery} onChange={e=>patch({delivery:+e.target.value})}><option value="25000">Reguler · Rp25.000</option><option value="45000">Ekspres · Rp45.000</option></select></label>
          <label>Pembayaran simulasi<select value={form.payment} onChange={e=>patch({payment:e.target.value})}><option>Transfer bank</option><option>QRIS</option><option>Bayar di tempat</option></select></label></>}
          <button disabled={(booking&&(!form.time||taken(form.time)))||!form.name.trim()||(!booking&&!form.notes.trim())} className="solid">Periksa data</button>
          {commerce&&<button type="button" className="under" onClick={()=>open('cart')}>Ubah daftar</button>}
        </form>}
        {(phase==='success'||phase==='confirm')&&<>
          {phase==='success'&&<div className="doneText" role="status"><Check size={19}/> {order.cancelled?'Dibatalkan':'Tercatat'} · DEMO-{String(order.id).padStart(4,'0')}</div>}
          <p><b>{lines.name}</b><br/>{lines.email}</p>
          {commerce?lines.cart.map(x=><p key={x.key}>{x.qty} × {choices[x.i]} · {x.variant} {shop&&rupiah(x.qty*info[x.i])}</p>):<b>{choices[lines.i]} {landing&&info[lines.i]}</b>}
          {booking&&<p>{lines.date} · {lines.time} WIB · {story.tags[lines.i]}</p>}
          {['portfolio','company-profile','redesign'].includes(slug)&&<p>{lines.service}</p>}
          <p>{lines.notes}</p>
          {shop&&<p>{lines.payment} · Ongkir {rupiah(lines.delivery)}<br/><strong>Total {rupiah(lines.total+lines.delivery)}</strong></p>}
          {phase==='confirm'?<><p>Data hanya digunakan dalam demo. Tidak ada pembayaran atau pengiriman sungguhan.</p><button className="solid" onClick={submit}>{shop?'Simulasikan pembayaran':'Konfirmasi'}</button><button className="under" onClick={()=>open('form')}>Ubah data</button></>:<>
            {!order.cancelled&&<p>{story.next}</p>}
            <button className="solid" onClick={()=>open('')}>Selesai</button>
            {booking&&!order.cancelled&&<button className="under" onClick={()=>open('cancel')}>Batalkan reservasi</button>}
          </>}
        </>}
        {phase==='cancel'&&<><p>{order.date} · {order.time} WIB akan kembali tersedia.</p><button className="solid" onClick={()=>{save(orders.map(o=>o.id===receipt?{...o,cancelled:true}:o));open('success')}}>Ya, batalkan</button><button className="under" onClick={()=>open('success')}>Kembali</button></>}
        {phase==='history'&&orders.map(o=><button className="historyItem" key={o.id} onClick={()=>showReceipt(o.id)}>#{o.id} · {o.name} · {o.cancelled?'Dibatalkan':shop?rupiah(o.total+o.delivery):catalog?story.result:choices[o.i]} {booking&&o.date+' '+o.time}</button>)}
      </div>
    </Dialog>}
  </div>
}

function Quantity({value,change,min,max=99}){
  return <div className="qty"><button disabled={value<=min} aria-label="Kurangi" onClick={()=>change(-1)}><Minus size={15}/></button><output>{value}</output><button disabled={value>=max} aria-label="Tambah" onClick={()=>change(1)}><Plus size={15}/></button></div>
}


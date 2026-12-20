import {useState,useRef,useEffect} from 'react'
import {Search, Plus, Download, Printer, Check} from 'lucide-react'
import QR from 'qrcode-generator'
import {flows} from './data/workflows'

const money=n=>'Rp'+Number(n).toLocaleString('id-ID')
const clock=()=>new Date().toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit',second:'2-digit'})
const titles={
  'visitor-management':['Pengunjung','Registrasi masuk','Pintu masuk','Lobi utama','Pintu timur','Pintu VIP'],
  'equipment-inventory':['Inventaris','Tambah alat','Kategori','Audio','Visual','Furnitur','Perlengkapan'],
  'event-budget':['Arus kas','Tambah pos','Kategori','Produksi','Konsumsi','Publikasi','Sponsor','Tiket'],
  'vendor-management':['Mitra acara','Tambah vendor','Bidang','Katering','Dokumentasi','Produksi','Dekorasi'],
  'crew-management':['Tugas kru','Buat tugas','Divisi','Produksi','Registrasi','Acara','Logistik'],
  'management-system':['Pekerjaan','Buat pekerjaan','Tim','Penjualan','Logistik','Keuangan'],
  'custom-app':['Pengajuan','Buat pengajuan','Keperluan','Pengadaan','Desain','Operasional'],
  maintenance:['Tiket bantuan','Laporkan kendala','Prioritas','Tinggi','Normal','Rendah'],
}
const stages={
  'custom-app':['Diajukan','Ditinjau','Disetujui','Revisi'],
  'crew-management':['Belum mulai','Dikerjakan','Selesai'],
  'management-system':['Dalam antrean','Dalam proses','Selesai'],
  maintenance:['Terbuka','Diperbaiki','Diuji','Selesai']
}

function csv(data,name){
  const cell=v=>{
    const t=String(v??'').replace(/[\r\n]+/g,' ')
    return '"'+((/^\s*[=+@-]/.test(t)?"'":'')+t).replaceAll('"','""')+'"'
  }
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob(['\ufeff'+data.map(row=>row.map(cell).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}))
  a.download='SRT-Demo-'+name+'.csv'
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
function Code({value}){
  const qr=QR(0,'M')
  qr.addData(value);qr.make()
  return <div className="codeLabel"><img src={qr.createDataURL(4,16)} alt={'QR '+value}/><code>{value}</code></div>
}
function FilePreview({file}){
  const ref=useRef()
  useEffect(()=>{
    const url=URL.createObjectURL(file)
    ref.current.href=url
    return ()=>URL.revokeObjectURL(url)
  },[file])
  return <a className="under" ref={ref} download={file.name}>Lampiran · {file.name}</a>
}

export default function Operations({p,Dialog}){
  const {slug}=p, [nameLabel,valueLabel,initial,terminal,,,samples]=flows[slug]
  const [title,addLabel,groupLabel,...groups]=titles[slug]
  const visitor=slug==='visitor-management', vendor=slug==='vendor-management', equipment=slug==='equipment-inventory',
    budget=slug==='event-budget',finance=budget||vendor, numbered=finance||equipment,
    stagesFor=stages[slug], approval=slug==='custom-app',last=approval?2:stagesFor?.length-1
  const empty={name:'',value:'',n:0,group:groups[0],note:'',person:'',date:'',type:visitor?'Umum':'Pengeluaran',condition:'Baik',score:'',loans:[],inAt:'',outAt:'',file:null,phone:''}
  const [rows,setRows]=useState(()=>samples.map(([name,value,n],i)=>({
    ...empty,id:i+1,name,value,group:groups[i],n:vendor?n*value:stagesFor?(n?last:i===2?1:0):n,
    date:stagesFor?['08:00','08:30','10:00'][i]:'',person:vendor?['Dian','Raka','Banu'][i]:'',
    inAt:visitor?['08.05','08.12','08.15'][i]:'',outAt:visitor&&n?'09.07':'',
    loans:equipment&&n?[{person:['Rani','Tim panggung','Mira'][i],qty:n}]:[]
  })))
  const [query,search]=useState(''), [filter,choose]=useState(''), [tab,switchTo]=useState(0),
    [draft,set]=useState(null),[mode,open]=useState(''),[log,record]=useState([]), [notice,notify]=useState(''),
    [error,fail]=useState(''),[qty,amount]=useState(1),[borrower,who]=useState(''),[which,pick]=useState(0)
  const seq=useRef(samples.length+1)
  const patch=diff=>{fail('');set({...draft,...diff})}
  const code=r=>'SRT-'+(equipment?'INV':visitor?'VIS':'OP')+'-'+String(r.id).padStart(3,'0')
  const income=r=>budget&&r.type==='Pemasukan'
  const status=r=>stagesFor?stagesFor[r.n]:finance?
    (budget?(r.n>r.value?(income(r)?'Di atas target':'Melebihi anggaran'):r.n===r.value?'Sesuai':r.n?'Sebagian':'Rencana'):(r.n===r.value?'Lunas':r.n?'Uang muka':'Belum dibayar')):
    equipment?(r.condition==='Perawatan'?'Perawatan':r.n===r.value?'Habis':r.n?'Dipinjam':'Tersedia'):r.n?terminal:initial
  const desc=r=>finance?money(r.n)+' / '+money(r.value):equipment?(r.condition==='Perawatan'?0:r.value-r.n)+' dari '+r.value+' tersedia':visitor?r.value+' · '+r.inAt+(r.outAt?' — '+r.outAt:''):r.value+(r.date?' · '+r.date:'')
  const sum=(key,test=()=>true)=>rows.reduce((a,r)=>a+(test(r)?+r[key]:0),0)
  const count=test=>rows.filter(test).length
  const plan=numbered?sum('value',r=>!income(r)):0,actual=sum('n',r=>!income(r)), paid=sum('n',income)
  const stats=visitor?[['Di lokasi',count(r=>!r.n)],['Sudah keluar',sum('n')],['Total kunjungan',rows.length]]:
    equipment?[['Tersedia',sum('value',r=>r.condition!=='Perawatan')-actual],['Dipinjam',actual],['Perawatan',sum('value',r=>r.condition==='Perawatan')],['Total unit',plan]]:
    budget?[['Rencana biaya',money(plan)],['Pengeluaran',money(actual)],['Pemasukan',money(paid)],['Saldo kas',money(paid-actual)]]:
    vendor?[['Nilai kontrak',money(plan)],['Dibayar',money(actual)],['Sisa tagihan',money(plan-actual)]]:
    [['Total',rows.length],[approval?'Ditinjau':'Sedang berjalan',count(r=>r.n>0&&r.n<last)],[stagesFor[last],count(r=>r.n===last)]]
  const options=Array.from(new Set(rows.map(status)))
  const visible=rows.filter(r=>(!filter||status(r)===filter)&&[r.name,r.value,r.group,code(r),r.person,r.type,...r.loans.map(x=>x.person)].join(' ').toLowerCase().includes(query.toLowerCase().trim()))
  const edit=(r,m='view')=>{fail('');amount(m==='pay'?Math.max(0,r.value-r.n)||'':1);pick(0);who('');set({...r});open(m)}
  const close=()=>{open('');set(null)}
  const commit=(item,action,remove=false)=>{
    const next={...item,id:item.id||seq.current++}
    const updated=remove?rows.filter(r=>r.id!==next.id):item.id?rows.map(r=>r.id===next.id?next:r):[next,...rows]
    setRows(updated)
    record([{time:clock(),action,name:next.name,code:code(next),output:remove?'Dihapus':status(next)+' · '+desc(next)},...log])
    notify(next.name+' · '+action);search('');choose('');close()
  }
  const submit=e=>{
    e.preventDefault()
    if(!draft.name.trim()||!String(draft.value).trim())return fail('Lengkapi kolom wajib.')
    if(equipment&&(draft.n>draft.value||draft.condition==='Perawatan'&&draft.n))return fail('Kembalikan alat yang masih dipinjam sebelum mengurangi stok atau merawatnya.')
    if(vendor&&draft.n>draft.value)return fail('Pembayaran melebihi nilai kontrak.')
    if(visitor&&!draft.n&&rows.some(r=>!r.n&&r.id!==draft.id&&r.name.trim().toLowerCase()===draft.name.trim().toLowerCase()&&r.value.trim().toLowerCase()===draft.value.trim().toLowerCase()))return fail('Nama dan instansi ini masih tercatat di lokasi.')
    if(draft.file?.size>5000000)return fail('Pilih lampiran berukuran maksimal 5 MB.')
    commit({...draft,name:draft.name.trim(),inAt:visitor?draft.inAt||clock():'',value:numbered?+draft.value:draft.value},draft.id?'Data diperbarui':visitor?'Masuk melalui '+draft.group:'Data ditambahkan')
  }
  const transact=e=>{
    e.preventDefault()
    if(finance){
      commit({...draft,n:draft.n+qty},(vendor?'Pembayaran':draft.type)+' '+money(qty));return
    }
    const loans=draft.loans.slice(),back=mode==='return'
    if(back){
      const l=loans[which]
      if(qty>l.qty)return fail('Jumlah pengembalian terlalu besar.')
      loans[which]={...l,qty:l.qty-qty}
    }else{
      if(!borrower.trim()||qty>draft.value-draft.n)return fail('Periksa peminjam dan jumlah unit.')
      loans.push({person:borrower.trim(),qty})
    }
    commit({...draft,loans:loans.filter(l=>l.qty),n:draft.n+(back?-qty:qty)},(back?draft.loans[which].person+' mengembalikan ':borrower+' meminjam ')+qty+' unit')
  }
  const exportData=()=>csv(tab===2?[['Waktu','Kode','Nama','Aktivitas','Hasil'],...log.map(a=>[a.time,a.code,a.name,a.action,a.output])]:
    [['Kode',nameLabel,groupLabel,valueLabel,'Status',finance?'Aktual (Rp)':'Rincian',visitor?'Kategori':budget?'Arus':'Kontak / peminjam','Catatan','Penilaian','Lampiran'],
    ...(tab===0?visible:rows).map(r=>[code(r),r.name,r.group,r.value,status(r),finance?r.n:desc(r),visitor||budget?r.type:equipment?r.loans.map(x=>x.person+' × '+x.qty).join(', '):r.person+' '+r.phone,r.note,r.score,r.file?.name])],slug)
  const tabs=[title, vendor?'Perbandingan':'Laporan','Aktivitas']
  const advance=(r,n)=>commit({...r,n},stagesFor[n])
  const actions=r=><div className="toolset">
    {visitor&&!r.n&&<button className="solid" onClick={()=>commit({...r,n:1,outAt:clock()},'Keluar')}>Catat keluar</button>}
    {stagesFor&&<>{r.n!==last&&<button className="solid" onClick={()=>advance(r,r.n===3&&approval?0:r.n+1)}>{approval?(r.n===3?'Ajukan lagi':r.n?'Setujui':'Tinjau'):r.n+1===last?'Selesaikan':r.n?'Mulai uji':'Mulai'}</button>}
      {approval&&r.n===1&&<button className="minor" onClick={()=>advance(r,3)}>Minta revisi</button>}
      {r.n===last&&<button className="minor" onClick={()=>advance(r,0)}>Buka kembali</button>}</>}
    {equipment&&r.n<r.value&&r.condition!=='Perawatan'&&<button className="solid" onClick={()=>edit(r,'loan')}>Pinjam</button>}
    {equipment&&r.n>0&&<button className="minor" onClick={()=>edit(r,'return')}>Kembalikan</button>}
    {finance&&(!vendor||r.n<r.value)&&<button className="solid" onClick={()=>edit(r,'pay')}>{vendor?'Bayar':income(r)?'Terima dana':'Catat biaya'}</button>}
  </div>
  const dialogTitle={edit:draft?.id?'Ubah data':addLabel,view:'Rincian',delete:'Hapus data?',loan:'Peminjaman',return:'Pengembalian',pay:vendor?'Catat pembayaran':'Catat transaksi'}
  return <section className="ops">
    <div className="opsHead"><div><span className="kicker">{p.brand||'SRT Conference'}</span><h1>{p.name}</h1></div>
      <button className="solid" onClick={()=>{switchTo(0);edit(empty,'edit')}}><Plus/>{addLabel}</button></div>
    <div className={stats.length===3?"metrics triple":"metrics"}>{stats.map(([k,v])=><div key={k}><small>{k}</small><strong>{v}</strong></div>)}</div>
    <div className="opTabs">{tabs.map((t,i)=><button key={t} aria-pressed={i===tab} onClick={()=>{switchTo(i);notify('')}}>{t}</button>)}</div>
    {notice&&<div role="status" className="doneText"><Check/>{notice}</div>}
    <div className="tools">
      {tab===0&&<><label className="shelfFind"><Search/><input type="search" value={query} placeholder="Cari nama atau kode" aria-label="Cari data" onChange={e=>search(e.target.value)}/></label><select value={filter} aria-label="Filter status" onChange={e=>choose(e.target.value)}><option value="">Semua status</option>{options.map(t=><option key={t}>{t}</option>)}</select></>}
      {tab===1&&<button className="minor" onClick={()=>window.print()}><Printer/> Cetak / PDF</button>}
      <button className="minor" disabled={!(tab===0?visible:tab===1?rows:log).length} onClick={exportData}><Download/> Ekspor CSV</button></div>
    {tab===0&&<>
      <p className="opHelp">Pilih {nameLabel.toLowerCase()} untuk melihat rincian, mengubah data, atau memeriksa riwayat.</p>
      {stagesFor?<div className="kanban">{stagesFor.map((label,i)=><div key={label}><h3>{label} · {visible.filter(r=>r.n===i).length}</h3>
        {visible.filter(r=>r.n===i).map(r=><article key={r.id}><button onClick={()=>edit(r)}><small>{r.group} / {code(r)}</small><b>{r.name}</b>{desc(r)}</button>{actions(r)}</article>)}</div>)}</div>:
      visible.map(r=><article className="opRow" key={r.id}>
        <button className="opName" onClick={()=>edit(r)}><b>{r.name}</b><small>{code(r)} · {r.group}{budget||visitor?' · '+r.type:''}</small></button>
        <div>{desc(r)}{numbered&&<progress value={r.n} max={Math.max(r.n,r.value)} aria-label={status(r)}/>}</div>
        <span className={status(r)==='Melebihi anggaran'?'overrun':''}>{status(r)}</span>
        <div>{actions(r)}<button className="under" onClick={()=>edit(r)}>Detail</button></div>
      </article>)}
      {!visible.length&&<p>Belum ada data yang cocok. <button className="under" onClick={()=>{choose('');search('')}}>Hapus filter</button></p>}
    </>}
    {tab===1&&<div className="reportDemo">
      <h2>{vendor?'Bandingkan biaya dan evaluasi':budget?'Realisasi anggaran':'Rekap per '+groupLabel.toLowerCase()}</h2>
      {budget&&<p>{actual>plan?'Melampaui rencana sebesar ':'Sisa anggaran '}{money(Math.abs(plan-actual))} · Target pemasukan {money(sum('value',income))}</p>}
      {!finance&&groups.map(group=>{const n=count(r=>r.group===group);return <div className="barLine" key={group}><span>{group}</span><progress value={n} max={rows.length||1}/><b>{n}</b></div>})}
      {[...rows].sort((a,b)=>vendor?a.value-b.value:0).map(r=><button key={r.id} className="historyItem" onClick={()=>edit(r)}><b>{r.name} · {r.group}</b>{budget?' · '+r.type+' · Selisih '+money(r.value-r.n):''}{vendor?' · '+(r.score?r.score+'/5':'Belum dinilai'):''}<br/>{desc(r)} · {status(r)}</button>)}
    </div>}
    {tab===2&&(!log.length?<p>Perubahan akan tercatat di sini. Mulai dengan {addLabel.toLowerCase()} atau perbarui data contoh.</p>:log.map((a,i)=><div className="historyItem" key={i}><small>{a.time} · {a.code}</small><b>{a.name} · {a.action}</b>{a.output}</div>))}


    {draft&&<Dialog name={dialogTitle[mode]} close={close} key={mode}>
      <div className="flowBody">
      {mode==='view'&&<>
        <h4>{draft.name}</h4><p>{code(draft)} · {draft.group} · {status(draft)}</p>
        <b>{desc(draft)}</b>
        {equipment&&<><Code value={code(draft)}/><p>{draft.condition} · Stok {draft.value}</p>{draft.loans.map((l,i)=><p key={i}>{l.person} · {l.qty} unit</p>)}</>}
        {visitor&&<p>{draft.type} · {draft.outAt?'Sudah keluar':'Masih di lokasi'}</p>}
        {vendor&&<p>{draft.person} {draft.phone} · Sisa {money(draft.value-draft.n)} · {draft.score?draft.score+'/5':'Belum dinilai'}</p>}
        {budget&&<p>{draft.type} · Selisih {money(draft.value-draft.n)}</p>}
        {draft.file&&<FilePreview file={draft.file}/>}
        <p>{draft.note}</p>
        {actions(draft)}
        <button className="under" onClick={()=>open('edit')}>Ubah data</button>
        <button className="under" onClick={()=>open('delete')}>Hapus</button>
        {log.filter(a=>a.code===code(draft)).map((a,i)=><div className="historyItem" key={i}>{a.time} · {a.action}</div>)}
      </>}
      {mode==='edit'&&<form onSubmit={submit}>
        <small>Data simulasi · gunakan informasi fiktif</small>
        <label>{nameLabel}<input autoComplete="off" required maxLength={72} value={draft.name} onChange={e=>patch({name:e.target.value})}/></label>
        <label>{valueLabel}<input autoComplete="off" required maxLength={64} type={numbered?'number':'text'} min="1" max="999999999999" value={draft.value} onChange={e=>patch({value:e.target.value})}/></label>
        <label>{groupLabel}<select value={draft.group} onChange={e=>patch({group:e.target.value})}>{groups.map(g=><option key={g}>{g}</option>)}</select></label>
        {(budget||visitor)&&<label>{budget?'Jenis arus kas':'Kategori'}<select value={draft.type} onChange={e=>patch({type:e.target.value})}>{(budget?['Pengeluaran','Pemasukan']:['Umum','VIP','Media','Peserta']).map(t=><option key={t}>{t}</option>)}</select></label>}
        {stagesFor&&<label>Jam tugas / tindak lanjut<input type="time" value={draft.date} onChange={e=>patch({date:e.target.value})}/></label>}
        {finance&&<label>{vendor?'Telah dibayar':'Realisasi'} (Rp)<input type="number" min="0" max={vendor?draft.value:999999999999} value={draft.n} required onChange={e=>patch({n:+e.target.value})}/></label>}
        {vendor&&<><label>Narahubung<input maxLength="60" value={draft.person} onChange={e=>patch({person:e.target.value})}/></label>
          <label>Kontak contoh<input type="tel" maxLength="25" value={draft.phone} onChange={e=>patch({phone:e.target.value})}/></label>
          <label>Evaluasi<select value={draft.score} onChange={e=>patch({score:e.target.value})}><option value="">Belum dinilai</option>{[1,2,3,4,5].map(n=><option value={n} key={n}>{n} / 5</option>)}</select></label></>}
        {equipment&&<label>Kondisi<select value={draft.condition} onChange={e=>patch({condition:e.target.value})}><option>Baik</option><option>Perawatan</option></select></label>}
        {!visitor&&<label>Lampiran contoh (maks. 5 MB)<input type="file" accept=".pdf,.jpg,.png,.webp" onChange={e=>patch({file:e.target.files[0]})}/>{draft.file&&<small>{draft.file.name}</small>}</label>}
        <label>Catatan<textarea maxLength={300} value={draft.note} onChange={e=>patch({note:e.target.value})}/></label>
        <button className="solid">{draft.id?'Simpan perubahan':addLabel}</button>
      </form>}
      {mode==='delete'&&<><p>{draft.name}{draft.loans.length?' masih dipinjam. Kembalikan semua unit sebelum menghapus data.':' akan dihapus dari sesi demo ini.'}</p>
        {!draft.loans.length&&<button className="solid" onClick={()=>commit(draft,'Dihapus',true)}>Hapus data</button>}<button className="under" onClick={close}>Batal</button></>}
      {['loan','return','pay'].includes(mode)&&<form onSubmit={transact}>
        <p>{draft.name} · {desc(draft)}</p>
        {mode==='loan'&&<label>Nama peminjam<input required value={borrower} maxLength={62} onChange={e=>who(e.target.value)}/></label>}
        {mode==='return'&&<label>Peminjam<select value={which} onChange={e=>{pick(+e.target.value);amount(1)}}>{draft.loans.map((l,i)=><option value={i} key={i}>{l.person} · {l.qty} unit</option>)}</select></label>}
        <label>Jumlah {finance?'(Rp)':'unit'}<input type="number" required min={1} max={mode==='return'?draft.loans[which].qty:budget?999999999999-draft.n:draft.value-draft.n} value={qty} onChange={e=>amount(e.target.value===''?'':+e.target.value)}/></label>
        {vendor&&<button type="button" className="under" onClick={()=>amount(draft.value-draft.n)}>Isi sisa tagihan</button>}
        <button className="solid">Konfirmasi</button>
      </form>}
      {error&&<p role="alert">{error}</p>}
      </div>
    </Dialog>}
  </section>
}


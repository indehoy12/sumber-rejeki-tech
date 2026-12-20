import { roundId } from '../../../arcade/device.mjs'
// Shared deterministic simulation for the game screen, operator and event server.
export function initial(){
 return {rev:1,configRev:1,logRev:1,session:1,phase:'home',g:null,history:[],c:{
  brand:'Sumber Rejeki Tech',title:'Stack Tower',event:'Sky Builders',assets:{},
  askName:true,choose:true,operator:false,kiosk:false,fixed:true,motion:true,perf:false,
  music:22,effects:65,auto:0,idle:60,first:0,count:3,up:false,prizes:true,limit:0,quota:100,
  combo:true,extra:50,base:50,exact:25,guide:true,sprint:false,palette:0,
  levels:[{name:'Pemula',time:45,goal:6,hearts:3,beat:1350,accel:3,snap:11},
  {name:'Andal',time:40,goal:10,hearts:2,beat:1100,accel:4,snap:8},
  {name:'Master',time:35,goal:14,hearts:1,beat:900,accel:5,snap:6}],
  rewards:['Bronze','Silver','Gold','Grand Prize'].map((name,i)=>({name,id:'tier'+i,min:[300,600,900,1300][i],stock:[50,30,15,5][i]}))
 }}
}
export const upgrade=s=>s||initial()
function ensure(ok,msg='Perintah tidak tersedia pada tahap ini.'){if(!ok)throw Error(msg)}
const str=(v,max)=>String(v??'').replace(/[\x00-\x1f]/g,'').trim().slice(0,max)
const num=(v,min,max,what)=>{ensure(Number.isInteger(v)&&v>=min&&v<=max,(what||'Nilai')+' harus bilangan bulat '+min+'–'+max+'.');return v}
const unique=a=>new Set(a).size===a.length
export const issued=s=>s.history.filter(r=>r.code&&!r.practice&&(r.claimed||(!r.cancelledAt&&(!r.expiresAt||r.expiresAt>(s.evaluatedAt??s.at??Date.now())))))
export function validate(d,s){
 const c=initial().c
 for(const k of Object.keys(c))if(typeof c[k]==='boolean')c[k]=!!d[k]
 for(const k of ['brand','title','event']){c[k]=str(d[k],42);ensure(c[k],'Nama merek, judul, dan acara wajib diisi.')}
 for(const [k,min,max] of [['music',0,100],['effects',0,100],['auto',0,180],['idle',15,600],['count',0,8],['extra',0,500],['base',1,500],['exact',0,500],['palette',0,2],['limit',0,100],['quota',0,99999]])c[k]=num(d[k],min,max)
 ensure(c.auto===0||c.auto>=5,'Waktu kembali minimal 5 detik atau 0 untuk menonaktifkan.')
 ensure(Array.isArray(d.levels)&&d.levels.length>=1&&d.levels.length<=8)
 c.first=num(d.first,0,d.levels.length-1,'Indeks level')
 c.levels=d.levels.map(l=>({name:str(l.name,22),time:num(l.time,10,180,'Durasi'),goal:num(l.goal,1,80,'Target lantai'),hearts:num(l.hearts,1,5,'Nyawa'),beat:num(l.beat,600,2500,'Waktu ke tengah'),accel:num(l.accel,0,10,'Percepatan'),snap:num(l.snap,2,20,'Toleransi')}))
 for(const l of c.levels){
  const ideal=Array.from({length:l.goal},(_,i)=>period(l,i)).reduce((a,b)=>a+b,0)+(l.goal-1)*SETTLE
  ensure(ideal<l.time*1000,'Waktu terlalu singkat untuk target '+l.name+'. Tambah durasi atau kurangi target.')
 }
 ensure(c.levels.every(l=>l.name)&&unique(c.levels.map(l=>l.name.toLowerCase())),'Nama level wajib diisi dan berbeda.')
 ensure(Array.isArray(d.rewards)&&d.rewards.length>0&&d.rewards.length<=12)
 c.rewards=d.rewards.map(r=>({name:str(r.name,40),min:num(r.min,1,99999,'Ambang hadiah'),stock:num(r.stock,0,99999,'Stok'),id:str(r.id,40)})).sort((a,b)=>a.min-b.min)
 ensure(c.rewards.every(r=>r.name&&/^[a-z0-9-]+$/i.test(r.id))&&unique(c.rewards.map(r=>r.id))&&unique(c.rewards.map(r=>r.min)),'Isi nama hadiah dan bedakan skor tiap kategori.')
 const used=issued(s)
 ensure(!c.quota||c.quota>=used.filter(r=>r.session===s.session).length,'Kuota di bawah jumlah kode yang sudah terbit.')
 for(const id of new Set(used.map(r=>r.rewardId))){
  const r=c.rewards.find(x=>x.id===id)
  ensure(r&&r.stock>=used.filter(x=>x.rewardId===id).length,'Kategori dengan kode aktif harus tetap ada dan stok mencakup semua kode terbit.')
  ensure(r.name===s.c.rewards.find(x=>x.id===id)?.name,'Nama hadiah yang sudah terbit dikunci selama masih ada kode aktif atau ditukar.')
 }
 for(const [key,v] of Object.entries(d.assets))if(/^[a-zA-Z0-9]{1,20}$/.test(key)&&/^[a-f0-9-]{36}$/.test(v))c.assets[key]=v
 return c
}
export const active=s=>['count','play','paused'].includes(s.phase)
export const elapsed=(s,t=Date.now())=>!s.g?0:s.phase==='result'?s.g.ms:Math.max(0,(s.phase==='paused'?s.g.pause:t)-s.g.start)
export const left=(s,t)=>Math.max(0,s.g.time*1000-elapsed(s,t))
export const order=(a,b)=>b.score-a.score||b.height-a.height||b.perfect-a.perfect||a.ms-b.ms||a.at-b.at
const classicRank=(s,level)=>s.history.filter(r=>!r.practice&&r.session===s.session&&r.level===level&&r.won).sort(order)
function projectRound(s,t=Date.now(),admin=true,withLog=true){
 const v={...s,at:t,manager:admin,g:s.g&&{...s.g}}
 if(!withLog)delete v.history
 else if(!admin)v.history=s.history.filter(r=>!r.practice&&r.session===s.session&&r.won).map(({name,session,level,score,best,height,perfect,ms,at,won})=>({name,session,level,score,best,height,perfect,ms,at,won}))
 if(!admin&&v.g){delete v.g.ticket;delete v.g.details}
 return v
}
// Dimensions are measured in initial slab widths. Each leg travels from edge to centre.
export const SETTLE=440
export const period=(l,h)=>Math.max(480,Math.round(l.beat/(1+l.accel*h/100)))
export const nextDue=s=>s.g.pending?s.g.since:Math.max(s.g.time*1000,s.g.since)
export const readyToPlace=(s,t)=>s.phase==='play'&&!s.g.pending&&elapsed(s,t)>=s.g.since&&left(s,t)>0
export function predict(s,at){
 const {g,c}=s,l=c.levels[g.index],prev=g.blocks.at(-1)
 const axis=g.height%2?'z':'x',dim=axis==='x'?'w':'d',size=prev[dim]
 const sign=(((g.turn>>1)+(g.seed>>((g.turn%13)+1)))%2===0)?-1:1
 const time=period(l,g.height),phase=Math.max(0,at-g.since)/time%4
 const travel=.64+.54*size
 const offset=sign*travel*(Math.abs(phase-2)-1)
 const moving={...prev,[axis]:prev[axis]+offset}
 const margin=Math.min(l.snap/100,size*.34)
 const perfect=Math.abs(offset)<=margin,overlap=size-Math.abs(offset)
 const ok=perfect||overlap>=.08-1e-9
 const kept=!ok?null:perfect?{...prev}:{...prev,[axis]:prev[axis]+offset/2,[dim]:overlap}
 const trim=perfect?null:!ok?moving:{...prev,[axis]:prev[axis]+Math.sign(offset)*(size+Math.abs(offset))/2,[dim]:Math.abs(offset)}
 return {axis,dim,offset,travel,margin,time,moving,ok,perfect,kept,trim,ratio:ok?kept[dim]/size:0}
}
function award(s){
 const g=s.g,c=s.c,used=issued(s)
 if(s.policy?.training||!c.prizes||!g.won)return
 if(c.quota&&used.filter(r=>r.session===s.session).length>=c.quota){g.note='Kuota hadiah sesi ini sudah penuh.';return}
 const qualified=c.rewards.filter(r=>g.score>=r.min).reverse()
 const reward=qualified.find(r=>r.stock>used.filter(x=>x.rewardId===r.id).length)
 if(!reward){g.note=qualified.length?'Stok hadiah untuk skor ini sudah habis.':'Skor belum mencapai ambang hadiah.';return}
 g.prize=reward.name;g.rewardId=reward.id
 do{g.code='ST-'+roundId().replaceAll('-','').slice(0,10).toUpperCase()}while(s.history.some(r=>r.code===g.code))
}
function finish(s,t,why){
 const g=s.g
 g.ms=Math.min(g.time*1000,elapsed(s,t));g.end=t;g.why=why;g.won=why==='win'
 s.phase='result';award(s)
 const {id,name,ticket,ms,won,score,best,height,perfect,missed,turn,details,cause,code,claimed,prize,rewardId}=g
 s.history.unshift({id,name,ticket,ms,why,won,score,best,height,perfect,missed,turn,details,cause,code,claimed,prize,rewardId,at:t,session:s.session,event:s.c.event,level:s.c.levels[g.index].name,mode:s.c.up?'Maju':'Mundur'})
 s.rev++;s.logRev++
}
function place(s,at){
 const {g,c}=s,l=c.levels[g.index],hit=predict(s,at)
 g.turn++
 g.combo=hit.perfect?g.combo+1:0
 g.best=Math.max(g.best,g.combo)
 if(hit.perfect)g.perfect++
 const bonus=c.combo&&hit.perfect&&g.combo%3===0?c.extra:0
 const points=hit.ok?c.base+(hit.perfect?c.exact:0)+bonus:0
 if(hit.ok){
  g.height++;g.score+=points;g.blocks.push(hit.kept)
 }else g.missed++
 const row={at,axis:hit.axis,perfect:hit.perfect,ok:hit.ok,points,bonus,ratio:Math.round(hit.ratio*1000)/10,height:g.height}
 g.details.push(row)
 g.last={...row,offset:hit.offset,moving:hit.moving,trim:hit.trim,milestone:hit.ok&&g.height===l.goal}
 g.since=at+SETTLE
 if(g.missed>=l.hearts)g.pending='Nyawa habis'
 else if(c.sprint&&g.height>=l.goal)g.pending='Target tercapai'
}
function runClock(s,t=Date.now()){
 const g=s.g
 if(!g)return
 if(s.phase==='count'&&t>=g.start){s.phase='play';s.rev++}
 if(s.phase==='play'&&elapsed(s,t)>=nextDue(s)){
  g.cause=g.pending||'Waktu habis'
  finish(s,g.start+nextDue(s),g.height>=s.c.levels[g.index].goal?'win':'timeout')
 }
 if(!s.c.operator&&s.c.kiosk&&s.phase==='paused'&&t>=g.pause+s.c.idle*1000){finish(s,t,'idle');s.phase='home';s.g=null}
 if(!s.c.operator&&s.phase==='result'&&s.c.auto&&t>=g.end+s.c.auto*1000){s.g=null;s.phase='home';s.rev++}
}
function participant(s,a,admin){
 const c=s.c,r=s.phase==='ready'?s.g:null
 const name=str(a.name||r?.name,26),ticket=str(a.ticket||r?.ticket,25).toUpperCase()
 ensure(!c.askName||name,'Isi nama peserta.')
 if(c.limit&&!s.policy?.training){
  ensure(/^[A-Z0-9_-]{1,25}$/.test(ticket),'Isi ID peserta dengan huruf, angka, tanda - atau _.')
  ensure(s.history.filter(v=>!v.practice&&v.session===s.session&&v.ticket===ticket&&['win','timeout'].includes(v.why)).length<c.limit,'Batas bermain ID ini sudah tercapai di sesi ini.')
 }
 const index=num(admin||c.choose?(a.index??r?.index??c.first):c.first,0,c.levels.length-1,'Level')
 return {name:name||'Pemain',ticket,index}
}
function begin(s,p,t,origin){
 const l=s.c.levels[p.index]
 const seed=s.c.fixed?0:crypto.getRandomValues(new Uint16Array(1))[0]
 s.g={...p,id:roundId(),origin:origin||'',seed,time:l.time,start:t+s.c.count*1000,since:0,turn:0,last:null,details:[],
  blocks:[{x:0,z:0,w:1,d:1}],height:0,perfect:0,missed:0,combo:0,best:0,score:0,pending:'',cause:'',code:'',claimed:0,prize:'',rewardId:''}
 s.phase=s.c.count?'count':'play'
}
function actRound(s,a,admin=false,t=Date.now(),host=''){
 advance(s,t)
 const {c,g,phase}=s,op=admin||!c.operator
 if(active(s)&&['place','stop','pause','resume','restart','home'].includes(a.type)&&a.id!==g.id)return
 switch(a.type){
 case 'settings':
  ensure(admin&&!active(s)&&!['ready','result'].includes(phase),'Kembalikan layar ke beranda terlebih dahulu.')
  ensure(a.rev===s.configRev,'Konfigurasi berubah. Muat ulang sebelum menyimpan.')
  s.c=validate(a.c,s);s.configRev++;break
 case 'session':
  ensure(admin&&phase==='home'&&a.session===s.session,'Kembali ke beranda dan periksa nomor sesi.')
  ensure(str(a.event,42),'Isi nama acara.');s.c={...c,event:str(a.event,42)};s.session++;s.logRev++;s.configRev++;break
 case 'claim':{
  ensure(admin,'Masuk sebagai operator.')
  const i=s.history.findIndex(r=>r.id===a.id&&r.code&&r.code===a.code)
  ensure(i>=0,'Kode tidak ditemukan.');ensure(!s.history[i].claimed,'Kode sudah pernah ditukar.')
  s.history[i]={...s.history[i],claimed:t};if(g?.id===a.id)g.claimed=t;s.logRev++;break
 }
 case 'ready':
  ensure(c.operator&&phase==='home');s.g=participant(s,a,admin);s.phase='ready';break
 case 'start':
  ensure(op&&['home','ready','result'].includes(phase),'Ronde sedang berjalan atau menunggu operator.')
  begin(s,participant(s,a,admin),t,host);break
 case 'place':
  if(!readyToPlace(s,t)||a.turn!==g.turn)return
  place(s,elapsed(s,t));break
 case 'pause':ensure(op&&['play','count'].includes(phase));g.before=phase;g.pause=t;s.phase='paused';break
 case 'resume':ensure(op&&phase==='paused');g.start+=t-g.pause;s.phase=g.before;break
 case 'restart':{
  ensure(op&&active(s));const {name,ticket,index,origin}=g
  finish(s,t,'restart');begin(s,{name,ticket,index},t,origin);break
 }
 case 'stop':ensure(admin&&active(s));finish(s,t,'stop');break
 case 'rank':ensure(admin&&!active(s)&&phase!=='ready');s.rankLevel=c.levels[num(a.index??c.first,0,c.levels.length-1)].name;s.g=null;s.phase='rank';break
 case 'home':
  ensure(op);if(active(s))finish(s,t,'exit')
  s.g=null;s.phase='home';break
 default:throw Error('Aksi tidak dikenali.')
 }
 s.rev++
}


// Operations shared by the offline booth and the Edge Function.
// No participant list, registration notes or backups are sent to the public game.
function exhausted(s){
 if(s.policy?.training)return false
 if(!s.c.prizes)return false
 return !inventory(s,s.evaluatedAt).available
}
function projectBase(s,t=Date.now(),admin=true,withLog=true){
 const v=projectRound(s,t,admin,withLog)
 v.admissionClosed=(s.blockEmpty||7===14)&&exhausted(s)
 if(!admin){delete v.roster;delete v.listRev;delete v.listLock;delete v.blockEmpty}
 return v
}
export function validateList(rows){
 if(!Array.isArray(rows)||rows.length>2000)throw Error('Maksimal 2.000 peserta per daftar.')
 const ids=new Set()
 return rows.map((row,i)=>{
  const id=String(row?.id||'').trim().toUpperCase(),name=String(row?.name||'').replace(/\s+/g,' ').trim()
  if(!/^[A-Z0-9_-]{1,25}$/.test(id))throw Error('ID baris '+(i+1)+' harus memuat 1–25 huruf, angka, tanda hubung atau garis bawah.')
  if(ids.has(id))throw Error('ID '+id+' terdaftar dua kali. Periksa daftar.')
  if(!name||name.length>24||/[\x00-\x1f]/.test(name))throw Error('Isi nama 1–24 karakter pada baris '+(i+1)+'.')
  ids.add(id);return {id,name}
 })
}
function useList(s,a,c){
 if(a.listRev!==(s.listRev||0)||a.session!==s.session||a.configRev!==s.configRev)throw Error('Data telah berubah. Periksa sesi dan daftar terbaru.')
 const roster=validateList(a.roster)
 if(a.listLock&&(!(c.idLimit??c.limit)||!roster.length))throw Error('Isi daftar dan atur batas bermain per ID minimal 1 di Stok & hadiah.')
 s.roster=roster;s.listLock=!!a.listLock;s.blockEmpty=!!a.blockEmpty
 s.listRev=(s.listRev||0)+1
}
function actBase(s,a,admin=false,t=Date.now(),host=''){
 if(!a||typeof a.type!=='string')throw Error('Perintah tidak valid.')
 const kind=a.type
 if(['flip','move','answer','drop','aim','place','return','tidy','numbers','hint','view','guides'].includes(kind)&&a.id&&a.id!==s.g?.id)throw Error('Ronde sudah berubah.')
 if(kind==='start'&&a.listRevision!=null&&a.listRevision!==(s.listRev||0))throw Error('Daftar peserta berubah. Silakan pilih peserta lagi.')
 if(kind==='people'||kind==='restore'){
  if(!admin||s.phase!=='home')throw Error('Masuk sebagai admin dan kembalikan layar ke beranda.')
  const c=kind==='restore'?validate(a.c,s):s.c
  useList(s,a,c)
  if(kind==='restore'){s.c=c;s.configRev++}
  s.rev++;return s
 }
 if(kind==='settings'&&s.listLock&&!(a.c.idLimit??a.c.limit))throw Error('Nonaktifkan pembatasan daftar peserta sebelum mematikan batas ID.')
 if(kind==='settings'&&['ready','result'].includes(s.phase))throw Error('Kembali ke beranda sebelum mengubah pengaturan.')
 if(['ready','start'].includes(kind)){
  const c=s.c,ready=s.phase==='ready'?s.g:null
  if(!s.policy?.training&&(s.blockEmpty||7===14)&&exhausted(s))throw Error('Stok atau kuota sesi habis. Silakan hubungi panitia.')
  const ticket=String(a.ticket??ready?.ticket??'').trim().toUpperCase()
  const row=ticket?s.roster?.find(p=>p.id===ticket):null
  if(s.listLock&&!row)throw Error('ID belum terdaftar untuk permainan ini. Hubungi panitia.')
  if(row){
   const name=String(a.name??ready?.name??'').trim().replace(/\s+/g,' ')
   if(!admin&&c.askName&&name.toLowerCase()!==row.name.toLowerCase())throw Error('Nama dan ID tidak sesuai daftar. Minta bantuan panitia.')
   a={...a,name:row.name,ticket:row.id}
  }
 }
 if(a.type==='start'&&s.phase==='ready'&&s.g?.ticket&&a.ticket!=null&&String(a.ticket).trim().toUpperCase()!==s.g.ticket)throw Error('Peserta di layar berbeda. Kembali ke beranda untuk mengganti peserta.')
 return actRound(s,a,admin,t,host)
}

// Operational rules shared by the screen, SQLite kiosk and authoritative Edge Function.
const numberSRT=7
const strOp=(v,n=60)=>String(v??'').replace(/[\x00-\x1f]/g,' ').trim().slice(0,n)
const requireOp=(ok,msg)=>{if(!ok)throw Error(msg)}
const limitID=c=>c.idLimit??c.limit??0
export function options(s){
 return {ttl:60,perPerson:0,opens:0,closes:0,autoPause:true,lag:250,training:false,autoCall:false,verify:true,...s?.policy}
}
export function branding(s){
 return {accent:'#007961',locale:'id',welcome:'',victory:'',lost:'',promo:'',attract:30,sponsors:[],art:{},...s?.look}
}
function readPolicy(obj,c){
 const p=options({policy:obj})
 for(const [key,min,max] of [['ttl',0,10080],['perPerson',0,100],['opens',0,4e12],['closes',0,4e12],['lag',0,400]])requireOp(Number.isInteger(p[key])&&p[key]>=min&&p[key]<=max,'Periksa pengaturan jadwal, batas dan masa berlaku.')
 requireOp(!p.opens||!p.closes||p.closes>p.opens,'Penutupan harus setelah pembukaan.')
 requireOp(!p.perPerson||limitID(c)>0,'Aktifkan ID di Stok & hadiah untuk membatasi hadiah per orang.')
 requireOp(!p.autoCall||(c.operator&&limitID(c)),'Panggil otomatis memerlukan mode operator dan ID aktif.')
 const format=normalizedFormat(p.format);checkMode(format,c,p)
 return {format,ttl:p.ttl,perPerson:p.perPerson,opens:p.opens,closes:p.closes,lag:p.lag,autoPause:!!p.autoPause,autoCall:!!p.autoCall,training:!!p.training,verify:!!p.verify}
}
function readLook(obj){
 const p=branding({look:obj})
 requireOp(/^#[0-9a-f]{6}$/i.test(p.accent)&&['id','en'].includes(p.locale),'Warna atau bahasa tidak valid.')
 requireOp(Number.isInteger(p.attract)&&(p.attract===0||p.attract>=10&&p.attract<=600),'Waktu promosi antara 10–600 detik atau 0.')
 const art={}
 for(const [k,v] of Object.entries(p.art||{})){
  requireOp(/^(banner|sponsor[0-5]|gift[a-z0-9-]{1,40})$/i.test(k)&&/^[a-f0-9-]{36}$/i.test(v),'Referensi media acara tidak sesuai.')
  art[k]=v
 }
 return {accent:p.accent,locale:p.locale,welcome:strOp(p.welcome,68),victory:strOp(p.victory,38),lost:strOp(p.lost,38),promo:strOp(p.promo,110),attract:p.attract,sponsors:p.sponsors.slice(0,6).map(n=>strOp(n,42)),art}
}
export function ticketState(r,t=Date.now()){
 if(!r?.code)return r?.practice?'Latihan':'Tanpa kode'
 if(r.claimed)return 'Ditukar'
 if(r.cancelledAt)return 'Dibatalkan'
 if(r.expiresAt&&t>=r.expiresAt)return 'Kedaluwarsa'
 return 'Aktif'
}
const held=(r,t)=>!!r.code&&(!!r.claimed||ticketState(r,t)==='Aktif')
export function inventory(s,t=s.at??Date.now()){
 const all=s.history.filter(r=>held(r,t)),current=all.filter(r=>r.session===s.session)
 const tiers=s.c.rewards.map(g=>{
  const used=all.filter(r=>r.rewardId===g.id),sent=used.filter(r=>r.claimed).length
  return {...g,sent,held:used.length-sent,free:Math.max(0,g.stock-used.length),deficit:Math.max(0,used.length-g.stock)}
 })
 const free=tiers.reduce((a,r)=>a+r.free,0),available=Math.max(0,Math.min(free,s.c.quota?s.c.quota-current.length:free))
 return {tiers,free,available,sessionCount:current.length}
}
function closedReason(s,t){
 const p=options(s)
 if(s.halted)return 'Booth dihentikan sementara oleh panitia.'
 if(p.training)return ''
 if(p.opens&&t<p.opens)return 'Jadwal bermain belum dimulai.'
 if(p.closes&&t>=p.closes)return 'Jadwal bermain telah selesai.'
 if(s.c.prizes&&(s.blockEmpty||numberSRT===14)&&!inventory(s,t).available)return 'Stok atau kuota sesi habis. Silakan hubungi panitia.'
 return ''
}
function recordOp(s,action,t,who,detail=''){
 s.journal=[{at:t,who:strOp(who||'Admin lokal'),action,session:s.session,detail:strOp(detail,150)},...(s.journal||[])].slice(0,180)
 s.opsRev=(s.opsRev||0)+1
}
function eligibleEntry(s,id,t){
 const p=options(s)
 if(p.training||!id||!limitID(s.c))return
 const plays=s.history.filter(x=>!x.practice&&x.ticket===id&&x.session===s.session&&['win','timeout','goal','limit'].includes(x.why)).length
 requireOp(plays<limitID(s.c),'Batas bermain ID ini sudah tercapai di sesi ini.')
 if(s.c.prizes&&p.perPerson)requireOp(s.history.filter(x=>held(x,t)&&x.ticket===id).length<p.perPerson,'Batas hadiah peserta telah tercapai.')
}
function timeOf(s,t){Object.defineProperty(s,'evaluatedAt',{value:t,writable:true,configurable:true})}
function noteRound(s,prev,t){
 if(s.history.length<=prev)return
 for(const r of s.history.slice(0,s.history.length-prev)){
  const p=options(s)
  outcome(s,r)
  if(p.training){r.practice=true;r.code='';r.prize='';r.rewardId=''}
  if(r.code){
   r.expiresAt=p.ttl?(r.at||t)+p.ttl*60000:0
   r.verify=!!(p.verify&&r.ticket)
   if(s.g?.id===r.id){s.g.expiresAt=r.expiresAt;s.g.verify=r.verify}
  }
  recordOp(s,p.training?'practiceResult':'result',t,'Sistem',r.name+' · '+r.score+' · '+(r.prize||r.why))
 }
}
export function project(s,t=Date.now(),admin=true,withLog=true){
 timeOf(s,t)
 const v=projectBase(s,t,admin,withLog);delete v.intake
 v.policy=options(s);v.look=branding(s);v.closedReason=closedReason(s,t);v.admissionClosed=!!v.closedReason
 v.queueSize=(s.line||[]).length
 if(v.g&&options(s).training)v.g.practice=true
 if(v.g?.code)v.g.voucherState=ticketState(v.g,t)
 if(admin&&v.configTrail)v.configTrail=s.configTrail.map(x=>({rev:x.rev,at:x.at,event:x.c?.event||s.c.event}))
 if(!admin){
  for(const k of ['journal','line','staff','aclEdit','voidEdit','pulse','pulseInfo','heldSince','backups','configTrail'])delete v[k]
  if(v.g){delete v.g.voidReason;delete v.g.cancelledBy;delete v.g.claimedBy}
  publicBoard(s,v,withLog)
 }
 return v
}
const playing=s=>active(s)&&s.phase!=='paused'
function freeze(s,t){
 if(!playing(s))return
 s.pulse=t;const lock=s.g.locked
 if(lock)s.g.locked=false
 try{actRound(s,{type:'pause',id:s.g.id},true,t)}finally{if(lock&&s.g)s.g.locked=lock}
}
export function advance(s,t=Date.now()){
 timeOf(s,t)
 if(s.halted||s.autoHold&&s.phase==='paused')return
 const prev=s.history.length
 if(playing(s)&&s.pulse&&s.pulseRound===s.g?.id&&options(s).autoPause&&t-s.pulse>8000){
  // Freeze at the last confirmed contact, including any server-approved action.
  const at=Math.min(t,Math.max(s.pulse,s.lastPlay||0))
  runClock(s,at)
  if(playing(s)){
   freeze(s,at);s.autoHold=true
   recordOp(s,'disconnect',t,'Sistem','Jeda pelindung setelah layar kehilangan kontak')
  }
 }else runClock(s,t)
 noteRound(s,prev,t)
 if(s.phase==='result'&&s.g?.expiresAt&&!s.g.claimed&&!s.g.cancelledAt&&t>=s.g.expiresAt&&!s.g.expired){
  s.g.expired=true;s.rev++;s.logRev++
 }
}
function tryNext(s,t,force){
 const list=s.line||[]
 if(s.phase!=='home'||!list.length||!s.c.operator||!limitID(s.c)||closedReason(s,t)){
  if(force)throw Error(closedReason(s,t)||'Cek beranda, mode operator, ID, dan isi antrean.')
  return
 }
 while(list.length){
  const id=list.shift(),row=s.roster?.find(r=>r.id===id)
  if(!row)continue
  try{eligibleEntry(s,id,t)}catch{continue}
  actBase(s,{type:'ready',ticket:id,name:row.name,index:s.c.first},true,t)
  recordOp(s,'callNext',t,'Antrean',id+' · '+row.name);return
 }
}
export function act(s,a,admin=false,t=Date.now(),host='',who=admin?'Admin lokal':'Layar'){
 const k=a?.type,p=options(s)
 requireOp(typeof k==='string','Perintah tidak valid.')
 timeOf(s,t)
 if(k==='pulse'){
  if(s.halted)return
  advance(s,t)
  if(a.id!==s.g?.id&&playing(s))return
  s.pulse=t;s.pulseRound=s.g?.id||''
  s.pulseInfo={width:Math.max(0,Math.min(+a.width||0,16384)),height:Math.max(0,Math.min(+a.height||0,16384)),sound:!!a.sound,lite:!!a.lite}
  s.rev++;return
 }
 if(['policy','look','enqueue','dequeue','callNext','halt','openBooth','cancelVoucher','staff','clearLine','undoConfig'].includes(k))requireOp(admin,'Hanya untuk admin.')
 if(s.halted&&!['openBooth','cancelVoucher','staff'].includes(k))throw Error('Booth sedang dihentikan sementara.')
 if(['policy','look','settings','restore','undoConfig'].includes(k)&&admin){
  const trail=[{rev:s.configRev,at:t,c:s.c,policy:options(s),look:branding(s)},...(s.configTrail||[])]
  s.configTrail=trail.slice(0,k==='undoConfig'?4:3)
 }
 if(['policy','look','undoConfig'].includes(k)){
  requireOp(s.phase==='home'&&a.configRev===s.configRev,'Kembali ke beranda dan periksa versi pengaturan.')
  if(k==='policy'){
   const oldTraining=s.policy?.training
   s.policy=a.format?activateFormat(s,a.format,a.policy):readPolicy({...a.policy,format:s.policy?.format},s.c)
   if(a.format||!!oldTraining!==s.policy.training)s.logRev++
  }
  if(k==='look')s.look=readLook(a.look)
  if(k==='undoConfig'){
   const b=s.configTrail?.find(x=>x.rev===a.rev)
   requireOp(b,'Cadangan belum tersedia.')
   const c=validate(b.c,s),policy=readPolicy(b.policy,c),look=readLook(b.look)
   requireOp(!s.listLock||limitID(c),'Periksa batas ID untuk daftar terkunci.')
   s.c=c;s.policy=policy;s.look=look;s.logRev++;s.configTrail=s.configTrail.slice(0,3)
  }
  s.configRev++;s.rev++
  recordOp(s,k,t,who,k==='policy'?(s.policy.training?'Latihan aktif':formats[currentFormat(s)?.kind]||'Mode acara'):'Versi '+s.configRev)
  return
 }
 if(k==='staff'){
  requireOp(['screen','redeem','admin','off'].includes(a.role)&&/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(a.email)&&a.email.length<=200,'Akun atau peran tidak sesuai.')
  s.aclEdit={email:a.email.toLowerCase(),role:a.role}
  recordOp(s,k,t,who,a.email+' · '+a.role);s.rev++;return
 }
 if(k==='halt'||k==='openBooth'){
  requireOp(!!s.halted===(k==='openBooth'),'Status booth sudah berubah.')
  if(k==='halt'){freeze(s,t);if(s.phase==='paused')s.autoHold=true;s.halted=true}
  else {s.halted=false;s.pulse=t}
  recordOp(s,k,t,who);s.rev++;return
 }
 if(['enqueue','dequeue','clearLine','callNext'].includes(k)){
  requireOp(a.session===s.session&&(s.lineRev||0)===a.rev,'Antrean berubah. Periksa daftar terbaru.')
  const id=strOp(a.ticket,25).toUpperCase()
  s.line=[...(s.line||[])]
  if(k==='enqueue'){
   requireOp(s.c.operator&&limitID(s.c),'Pilih mode operator dan aktifkan batas per ID dahulu.')
   requireOp(s.roster?.some(r=>r.id===id),'ID belum terdaftar.')
   requireOp(!s.line.includes(id)&&(!active(s)&&s.phase!=='ready'||s.g?.ticket!==id),'Peserta sudah ada di antrean atau layar.')
   eligibleEntry(s,id,t);s.line.push(id)
  }
  if(k==='dequeue')s.line=s.line.filter(x=>x!==id)
  if(k==='clearLine')s.line=[]
  if(k==='callNext')tryNext(s,t,true)
  if(k==='enqueue'&&p.autoCall)tryNext(s,t,false)
  s.lineRev=(s.lineRev||0)+1;s.rev++;recordOp(s,k,t,who,id);return
 }
 if(k==='cancelVoucher'||k==='claim'){
  requireOp(admin,'Hanya untuk petugas.')
  const i=s.history.findIndex(r=>r.id===a.id&&r.code&&r.code===a.code),r=s.history[i]
  requireOp(r,'Kode tidak ditemukan.')
  const status=ticketState(r,t)
  requireOp(status==='Aktif','Kode '+status.toLowerCase()+'. Periksa riwayat.')
  if(k==='cancelVoucher'){
   const why=strOp(a.reason,120)
   requireOp(why.length>=4,'Alasan minimal empat karakter.')
   const fields={cancelledAt:t,voidReason:why,cancelledBy:who}
   s.history[i]={...r,...fields};if(s.g?.id===r.id)Object.assign(s.g,fields)
   s.voidEdit={...fields,id:r.id,code:r.code}
   s.rev++;s.logRev++;recordOp(s,k,t,who,r.code+' · '+why);return
  }
  if(r.verify)requireOp(strOp(a.proof,25).toUpperCase()===r.ticket,'ID tidak cocok dengan pemilik kode.')
 }
 if(['ready','start'].includes(k)){
  const reason=closedReason(s,t);requireOp(!reason,reason)
  const id=strOp(a.ticket??(s.phase==='ready'?s.g.ticket:''),25).toUpperCase()
  eligibleEntry(s,id,t)
  if(s.line?.length&&s.phase!=='ready')requireOp(s.line[0]===id,'Panggil peserta pertama di antrean dahulu.')
 }
 if(k==='resume'&&s.autoHold)requireOp(admin||!s.c.operator,'Tunggu operator melanjutkan permainan.')
 if(['settings','people','restore','session'].includes(k)&&s.line?.length)requireOp(k==='people'&&s.line.every(id=>a.roster?.some(r=>r.id===id)),'Selesaikan atau kosongkan antrean terlebih dahulu.')
 if(k==='settings')readPolicy(p,a.c)
 if(k==='rank')requireOp(canShowBoard(s),'Peringkat tidak tersedia pada mode ini.')
 if(k==='restore'){
  s.policy=readPolicy(a.policy||p,a.c)
  if(a.look)s.look=readLook(a.look)
 }
 const prev=s.history.length,old=s.logRev,oldOp=s.journal?.[0]
 const fm=currentFormat(s)
 const extra=k==='start'?joinInfo(s,a,t,admin):null
 if(k==='start'&&fm&&['team','competition','mission','challenge'].includes(fm.kind))a={...a,index:s.c.first}
 if(k==='start'&&fm&&!fm.askName)a={...a,name:'Pemain'}
 if(k==='start'&&fm&&fm.cap===0)a={...a,ticket:''}
 actBase(s,a,admin,t,host)
 if(k==='start')s.intake=extra
 if((k==='start'||k==='restart')&&s.intake?.team)s.g.team=s.intake.team
 if(k==='home')delete s.intake
 if(k==='restore')s.logRev++
 if(k==='claim'){
  const r=s.history.find(r=>r.id===a.id);if(r)r.claimedBy=who
 }
 if(k==='ready'||k==='start'){
  if(s.line?.[0]&&s.line[0]===s.g?.ticket){s.line=s.line.slice(1);s.lineRev=(s.lineRev||0)+1}
 }
 if(['start','restart','resume'].includes(k)&&playing(s)){
  s.autoHold=false;s.lastPlay=t
  if(s.pulse&&t-s.pulse<30000){s.pulse=t;s.pulseRound=s.g.id}
 }
 if(playing(s)&&!admin){s.lastPlay=t;if(s.pulse)s.pulse=t}
 if(k==='home'||k==='stop')s.autoHold=false
 if(k==='home'&&p.autoCall&&s.line?.length){s.line=s.line.slice();tryNext(s,t,false);s.lineRev=(s.lineRev||0)+1}
 if(s.logRev!==old&&s.history.length>prev&&(oldOp===s.journal?.[0]||!['result','practiceResult'].includes(s.journal?.[0]?.action)))noteRound(s,prev,t)
 if(['settings','people','session','restore','claim','start','pause','resume','stop','restart','shuffle'].includes(k))recordOp(s,k,t,who,a.code||a.event||s.g?.name||'')
 return s
}

// Format acara. Semua keputusan ada di mesin yang dijalankan server.
export const formats={
 free:'Main bebas',redeem:'Tukar hadiah',competition:'Kompetisi',registration:'Registrasi',
 stage:'Panggung',challenge:'Tantangan',practice:'Latihan',team:'Tim',mission:'Misi booth'
}
export const currentFormat=s=>s.policy?.format||null
export const canShowBoard=s=>!s.policy?.training&&(!currentFormat(s)||currentFormat(s).board)
const normalResult=r=>!r.practice&&['win','goal','timeout','limit'].includes(r.why)
function normalizedFormat(x){
 if(!x||x.kind==='manual')return null
 const k=x.kind
 requireOp(typeof k==='string'&&Object.hasOwn(formats,k),'Pilih mode acara yang tersedia.')
 const team=k==='team',mission=k==='mission',reg=k==='registration'
 const f={kind:k,board:['competition','team'].includes(k)||(['redeem','challenge','stage'].includes(k)&&!!x.board),
  askName:!['practice','free'].includes(k),operator:k==='stage'||(['redeem','competition','challenge','mission'].includes(k)&&!!x.operator),
  target:k==='challenge'?Number(x.target??0):0,contact:reg&&!!x.contact,
  teams:team&&Array.isArray(x.teams)?x.teams.map(v=>strOp(v,20)).filter(Boolean):[],
  slots:team?Number(x.slots??3):0,route:mission?strOp(x.route,30).toUpperCase():'',
  issuer:reg?strOp(x.issuer,45):'',cap:['free','practice'].includes(k)?0:Number(x.cap??1)}
 requireOp(Number.isInteger(f.cap)&&f.cap>=0&&f.cap<=100,'Batas bermain antara 0 dan 100.')
 if(['competition','team','registration','mission'].includes(k))requireOp(f.cap>=1,'Gunakan minimal satu kesempatan per ID.')
 requireOp(Number.isInteger(f.target)&&f.target>=0&&f.target<=(numberSRT===8?1000:999999),'Periksa target poin untuk game ini.')
 if(team){
  requireOp(f.teams.length>=2&&f.teams.length<=8&&new Set(f.teams.map(v=>v.toLowerCase())).size===f.teams.length,'Masukkan 2–8 nama tim berbeda.')
  requireOp(Number.isInteger(f.slots)&&f.slots>=1&&f.slots<=50,'Jumlah anggota yang dihitung harus 1–50.')
 }
 if(mission)requireOp(/^[A-Z0-9_-]{2,30}$/.test(f.route),'Isi kode rute 2–30 karakter. Gunakan huruf, angka, - atau _.')
 if(f.contact)requireOp(f.issuer.length>1,'Isi nama penyelenggara yang akan menghubungi peserta.')
 return f
}
function checkMode(f,c,p){
 if(!f)return
 requireOp(c.prizes===(f.kind==='redeem')&&c.operator===f.operator&&c.askName===f.askName&&limitID(c)===f.cap,'Ubah hadiah, kontrol, nama, atau batas ID melalui Mode acara. Pilih Manual untuk pengaturan bebas.')
 requireOp(f.kind!=='practice'||p.training,'Pilih mode lain di Mode acara untuk keluar dari latihan.')
 if(['competition','team','challenge','mission'].includes(f.kind))requireOp(!c.choose,'Mode ini menggunakan satu level. Pilih level awal di Aturan & level.')
}
function activateFormat(s,x,raw){
 const f=normalizedFormat(x),c={...s.c},p={...raw,format:f}
 requireOp(!s.line?.length,'Kosongkan antrean sebelum beralih mode.')
 if(f){
  const k=f.kind
  Object.assign(c,{askName:f.askName,prizes:k==='redeem',operator:f.operator,choose:k==='practice',auto:k==='stage'?0:(k==='redeem'?30:12)})
  c[numberSRT<=3?'idLimit':'limit']=f.cap
  if(k==='team'){
   const last=s.history.find(r=>r.session===s.session&&r.team&&!r.practice)
   requireOp(!last||last.slots===f.slots&&s.history.every(r=>r.session!==s.session||!r.team||f.teams.includes(r.team)),'Mulai sesi baru sebelum mengubah ukuran tim atau menghapus tim yang sudah bermain.')
  }
  if(!f.cap)requireOp(!s.listLock,'Buka kunci daftar peserta dahulu di menu Peserta.')
  p.training=k==='practice'
  if(!f.operator||!f.cap)p.autoCall=false
  if(!c.prizes||!f.cap)p.perPerson=0
 }else {p.training=false}
 s.c=c
 return readPolicy(p,c)
}
function joinInfo(s,a,t,admin){
 const f=currentFormat(s)
 if(!f||options(s).training)return {}
 const id=strOp(a.ticket??s.g?.ticket,25).toUpperCase()
 if(f.kind==='team'){
  const team=strOp(a.team,20)
  requireOp(f.teams.includes(team),'Pilih tim yang terdaftar.')
  requireOp(!s.history.some(r=>r.session===s.session&&r.ticket===id&&r.team&&r.team!==team&&normalResult(r)),'ID tersebut sudah bermain untuk tim lain.')
  return {team}
 }
 if(f.kind==='registration'){
  requireOp(!admin,'Peserta perlu mengisi persetujuan sendiri di layar permainan.')
  requireOp(a.accepted===true,'Setujui pencatatan ID, nama panggilan, dan hasil untuk mengikuti acara.')
  const data={acceptedAt:t,issuer:f.issuer||s.c.brand,marketing:false}
  if(f.contact&&a.marketing===true){
   const phone=String(a.phone||'').trim().replace(/[\s()-]/g,'')
   requireOp(/^(?:\+?62|0)8[1-9][0-9]{7,10}$/.test(phone),'Nomor WhatsApp belum sesuai. Gunakan 08 atau +628.')
   Object.assign(data,{marketing:true,phone:phone.replace(/^(?:\+?62|0)/,'+62')})
  }
  return data
 }
 return {}
}
function outcome(s,r){
 const f=currentFormat(s)
 if(!f)return
 r.format=f.kind;r.showBoard=f.board
 if(s.policy.training)return
 const info=s.intake||{}
 if(f.kind==='team'){r.team=info.team;r.slots=f.slots}
 if(f.kind==='registration'&&normalResult(r))Object.assign(r,info)
 if(f.kind==='challenge'){
  r.target=f.target
  if(r.won&&r.score<f.target){
   r.won=false;r.why='goal'
   if(s.g?.id===r.id){s.g.won=false;s.g.why='goal'}
  }
 }
 if(f.kind==='mission'){
  r.route=f.route
  r.stamp=!!r.won&&!s.history.some(x=>x!==r&&x.route===f.route&&x.ticket===r.ticket&&x.stamp)
  if(s.g?.id===r.id)s.g.stamp=r.stamp
 }
}
// Proyeksi publik tidak menyertakan ID tiket atau kontak peserta.
export function formatRows(rows,k){
 const sorted=rows.filter(r=>r.format===k&&normalResult(r)&&(['competition','team'].includes(k)||r.won)).sort(order)
 if(!['team','competition'].includes(k))return sorted
 const best=[...new Map(sorted.slice().reverse().map(r=>[r.ticket,r])).values()].sort(order)
 if(k!=='team')return best
 const teams=new Map()
 for(const r of best){
  if(!r.team)continue
  if(!teams.has(r.team))teams.set(r.team,{session:r.session,event:r.event,level:r.level,format:k,name:r.team,score:0,ms:0,at:0,count:0,slots:r.slots})
  const q=teams.get(r.team)
  if(q.count>=q.slots)continue
  q.count++;q.score+=r.score;q.ms+=r.ms;q.at=Math.max(q.at,r.at)
  q.summary=q.count+'/'+q.slots+' anggota'
 }
 return [...teams.values()].sort((a,b)=>Number(b.count===b.slots)-Number(a.count===a.slots)||b.score-a.score||a.ms-b.ms||a.at-b.at)
}
export function rankings(s,level){
 if(!canShowBoard(s))return []
 const k=currentFormat(s)?.kind
 if(!k)return classicRank({...s,history:s.history.filter(r=>!r.format)},level)
 const rows=s.history.filter(r=>r.session===s.session&&r.level===level)
 return rows.length&&rows[0].safeBoard?rows:formatRows(rows,k)
}
function publicBoard(s,v,withLog){
 delete v.intake
 if(!withLog)return
 if(!canShowBoard(s)){v.history=[];return}
 const f=currentFormat(s)
 if(!f){v.history=projectRound({...s,history:s.history.filter(r=>!r.format)},v.at,false,true).history;return}
 v.history=s.c.levels.flatMap(l=>rankings(s,l.name).map(r=>({
  safeBoard:true,session:s.session,level:l.name,name:r.name,ms:r.ms,score:r.score,summary:r.summary,won:r.won,at:r.at,
  count:r.count,slots:r.slots,format:f.kind
 })))
}

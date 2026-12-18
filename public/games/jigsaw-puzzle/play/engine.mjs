import {prizeDefaults,migrate,validatePrizes,checkTicket,award,claim} from './prizes.mjs'
import {mulberry32} from './pieces.mjs'
export const scenes={turtle:'Penyu Ceria',dolphin:'Teluk Lumba-lumba',octopus:'Kerajaan Gurita',treasure:'Harta Karun'}
export const sounds={music:'Musik latar',click:'Tombol',slide:'Ambil keping',miss:'Belum cocok',return:'Kembali ke rak',fit:'Kepingan tepat',hint:'Petunjuk',count:'Aba-aba',go:'Mulai',pause:'Jeda',resume:'Lanjut',shuffle:'Kepingan dibagikan',warn:'Waktu menipis',victory:'Menang',fail:'Ronde berakhir'}
export const defaults=()=>({
 ...prizeDefaults(),
 brand:'Sumber Rejeki Tech',title:'Jigsaw Puzzle',event:'Pesona Laut',operator:false,askName:true,choose:true,first:1,
 levels:[
  ['Latihan',3,2,90,0,800,40,90,'Coba pasang kepingan sudut dulu di level berikutnya.'],
  ['Mudah',4,3,200,150,1800,100,200,'Perhatikan garis permukaan air untuk menyambung gambar lumba-lumba.'],
  ['Sedang',5,4,400,300,3200,220,400,'Warna karang dan bentuk tentakel bisa membantu kamu menemukan pasangan sisi.'],
  ['Sulit',7,5,720,600,5500,420,720,'Seluruh kepingan telah menyatu. Selamat menemukan harta karun!']
 ].map(([name,cols,rows,time,prize,base,gold,silver,note],i)=>({name,cols,rows,time,prize,base,gold,silver,note,scene:Object.keys(scenes)[i],key:'pic'+i,guide:i<2})),
 timer:false,countdown:3,peek:3,preview:true,guides:true,hints:true,maxHints:3,penalty:40,perSec:2,perMiss:0,snap:43,
 fixed:false,kiosk:false,idle:120,auto:30,prizeHints:0,prizeName:'Hadiah acara',music:19,effects:62,motion:true,perf:false,assets:{}
})
export const stages={home:'Beranda',ready:'Peserta siap',count:'Aba-aba',peek:'Lihat gambar',play:'Bermain',paused:'Dijeda',result:'Hasil ronde',rank:'Peringkat'}
export const active=s=>['count','peek','play','paused'].includes(s.phase)
const clean=(s,n=24)=>String(s??'').replace(/[\x00-\x1f\x7f]/g,' ').trim().replace(/\s+/g,' ').slice(0,n)
function need(ok,message='Perintah tidak tersedia pada tahap ini.'){if(!ok)throw Error(message)}
function num(x,min,max){need(x!==''&&Number.isInteger(+x)&&+x>=min&&+x<=max,'Gunakan bilangan bulat '+min+' sampai '+max+'.');return +x}
export function validate(c,s){
 const d=defaults()
 for(const [k,len] of Object.entries({title:24,brand:32,event:40,prizeName:36})){
  d[k]=clean(c[k],len);need(d[k],'Lengkapi identitas game, acara, dan hadiah.')
 }
 for(const k in d)if(typeof d[k]==='boolean')d[k]=!!c[k]
 need(Array.isArray(c.levels)&&c.levels.length&&c.levels.length<=12,'Gunakan 1 sampai 12 level.')
 d.levels=c.levels.map(l=>{
  const v={name:clean(l.name,18),key:String(l.key),guide:!!l.guide,scene:l.scene,note:clean(l.note,120)}
  need(v.name&&/^pic[0-9a-z-]{1,45}$/.test(v.key)&&Object.hasOwn(scenes,v.scene),'Periksa nama dan gambar level.')
  for(const [k,a,b] of [['cols',2,9],['rows',2,9],['base',100,50000],['time',5,3600],['prize',0,3600],['gold',1,3600],['silver',1,3600]])v[k]=num(l[k],a,b)
  need(v.gold<=v.silver,'Target 3 bintang harus lebih cepat atau sama dengan 2 bintang di '+v.name+'.')
  return v
 })
 for(const k of ['key','name'])need(new Set(d.levels.map(l=>l[k].toLowerCase())).size===d.levels.length,'Setiap level harus berbeda.')
 for(const [k,a,b] of [['first',0,d.levels.length-1],['countdown',0,10],['peek',0,30],['maxHints',0,100],['prizeHints',0,100],['penalty',0,5000],['perSec',0,100],['perMiss',0,100],['snap',20,50],['idle',15,1800],['auto',0,600],['music',0,100],['effects',0,100]])d[k]=num(c[k],a,b)
 for(const k of ['logo','bg','mascot',...d.levels.map(l=>l.key),...Object.keys(sounds)]){
  const v=c.assets?.[k]
  if(typeof v==='string'&&/^[a-z0-9-]{8,80}$/.test(v))d.assets[k]=v
 }
 return Object.assign(d,validatePrizes(c,s))
}
export const initial=()=>({c:defaults(),phase:'home',rev:0,session:1,history:[],g:null,configRev:0,logRev:0})
export const upgrade=s=>s?migrate(s):initial()
export const elapsed=(s,t)=>s.g?.start==null?0:Math.max(0,(s.g.paused??s.g.end??t)-s.g.start)
export const left=(s,t)=>Math.max(0,Math.ceil(s.g.time-elapsed(s,t)/1000))
export const inPlace=g=>g.pieces.filter(p=>p===true).length
export const rack=g=>g.order.filter(i=>g.pieces[i]===null)
export const target=(l,i)=>[i%l.cols+.5,Math.floor(i/l.cols)+.5]
export function fits(l,i,x,y,snap){
 const [u,v]=target(l,i)
 return Math.max(Math.abs(u-x),Math.abs(v-y))<=snap/100+1e-8
}
export function score(s,t){
 const g=s.g,c=s.c,l=c.levels[g.index]
 return Math.max(100,Math.round(l.base-elapsed(s,t)*c.perSec/1000-g.misses*c.perMiss-g.hints*c.penalty))
}
export const order=(a,b)=>b.score-a.score||a.ms-b.ms||a.moves-b.moves||a.at-b.at
const classicRank=(s,level)=>s.history.filter(r=>!r.practice&&r.session===s.session&&r.won&&r.level===level).sort(order)
function projectRound(s,t=Date.now(),admin=true,withLog=true){
 const {history,g,...out}=s
 if(g){out.g={...g}}else out.g=null
 if(!admin&&out.g)delete out.g.ticket
 if(withLog)out.history=admin?history:history.filter(r=>r.won&&!r.practice&&r.session===s.session).map(({name,level,score,ms,moves,session,won,at})=>({name,level,score,ms,moves,session,won,at}))
 return {...out,at:t}
}
export function generate(l,session=0){
 let seed=2166136261
 if(session)for(const ch of [session,l.key,l.cols,l.rows].join('-'))seed=Math.imul(seed^ch.charCodeAt(0),16777619)
 else seed=crypto.getRandomValues(new Uint32Array(1))[0]
 const rand=mulberry32(seed),order=Array.from({length:l.cols*l.rows},(_,i)=>i)
 for(let i=order.length-1;i>0;i--){
  const j=Math.floor(rand()*(i+1));[order[i],order[j]]=[order[j],order[i]]
 }
 if(order.every((v,i)=>v===i))order.reverse()
 return {seed,order,stack:[],pieces:order.map(()=>null)}
}
function phase(s,p){s.phase=p;s.rev++}
function home(s){s.rankLevel=null;s.g=null;phase(s,'home')}
function begin(s,name,index,t,ticket,origin){
 const c=s.c,l=c.levels[index]
 need(l,'Level tidak ditemukan.')
 const board=generate(l,c.fixed?s.session:0)
 s.g={...board,id:(crypto.randomUUID?.()||String(t)+'-'+Math.random().toString(36).slice(2)),index,ticket,origin,name:clean(name)||'Pemain',time:l.time,moves:0,misses:0,hints:0,hint:null,guide:c.guides&&l.guide,until:t+c.countdown*1000,last:t}
 phase(s,'count');advance(s,t)
}
function finish(s,why,t){
 const {g,c}=s,l=c.levels[g.index],ms=elapsed(s,t)
 g.end=t;g.why=why;g.won=why==='win';g.score=score(s,t)
 g.stars=g.won?(ms<=l.gold*1000?3:ms<=l.silver*1000?2:1):0
 award(s,ms)
 s.history.unshift({session:s.session,event:c.event,id:g.id,name:g.name,level:l.name,grid:l.cols+'×'+l.rows,at:t,ms,why,won:g.won,score:g.score,moves:g.moves,misses:g.misses,placed:inPlace(g),total:g.pieces.length,hints:g.hints,stars:g.stars,mode:c.timer?'Mundur':'Maju',ticket:g.ticket,code:g.code,prize:g.prize,rewardId:g.rewardId,claimed:null})
 s.logRev++
 phase(s,'result')
}
function runClock(s,t){
 const {g,c}=s
 if(s.phase==='count'&&t>=g.until){g.until+=c.peek*1000;phase(s,'peek')}
 if(s.phase==='peek'&&t>=g.until){g.start=g.last=g.until;phase(s,'play')}
 const idle=!c.operator&&c.kiosk&&['play','paused'].includes(s.phase)?g.last+c.idle*1000:Infinity
 const timeout=s.phase==='play'&&c.timer?g.start+g.time*1000:Infinity
 if(timeout<=t&&timeout<=idle)finish(s,'timeout',timeout)
 else if(idle<=t){finish(s,'idle',idle);home(s)}
 if(s.phase==='result'&&!c.operator&&c.auto&&t>=g.end+c.auto*1000)home(s)
}
function put(s,a,t){
 const {g,c}=s,l=c.levels[g.index],i=num(a.piece,0,g.pieces.length-1)
 if(g.pieces[i]===true)return
 if(a.type==='return'){
  if(g.pieces[i]===null)return
  g.pieces[i]=null
 }else{
  const {x,y}=a
  need(Number.isFinite(x)&&Number.isFinite(y)&&x>=0&&x<=l.cols&&y>=0&&y<=l.rows,'Posisi di luar papan.')
  g.moves++
  const u=Math.min(l.cols-.5,Math.max(.5,x)),v=Math.min(l.rows-.5,Math.max(.5,y))
  if(fits(l,i,u,v,c.snap)){
   g.pieces[i]=true
   if(i===g.hint)g.hint=null
  }else{
   g.misses++
   g.pieces[i]=[u,v]
  }
 }
 g.stack=g.stack.filter(n=>n!==i)
 if(Array.isArray(g.pieces[i]))g.stack.push(i)
 g.last=t;s.rev++
 if(inPlace(g)===g.pieces.length)finish(s,'win',t)
}
function actRound(s,a,admin=false,t=Date.now(),origin=''){
 advance(s,t)
 const {c,g,phase:p}=s,allow=admin||!c.operator
 const op=()=>need(admin,'Masuk sebagai operator terlebih dahulu.')
 if(a.id&&a.type!=='claim')need(g?.id===a.id,'Ronde sudah berubah.')
 switch(a.type){
 case 'settings':
  op();need(!active(s)&&p!=='ready','Selesaikan ronde atau kembali ke beranda dahulu.')
  need(a.configRev===s.configRev,'Pengaturan telah berubah. Muat ulang panel.')
  s.c=validate(a.c,s);s.configRev++;home(s);break
 case 'session':
   need(a.session===undefined||a.session===s.session,'Sesi telah berubah. Muat ulang panel.')
  op();need(!active(s)&&p!=='ready');need(clean(a.event,40),'Isi nama acara.')
  s.c={...c,event:clean(a.event,40)};s.session++;s.logRev++;s.configRev++;home(s);break
 case 'ready':
  need(c.operator&&p==='home');need(!c.askName||clean(a.name),'Isi nama peserta.');s.g={name:clean(a.name)||'Pemain',ticket:checkTicket(s,a)};phase(s,'ready');break
 case 'start':{
  need(allow&&['home','ready','result','rank'].includes(p))
  const index=admin||c.choose?num(a.index??c.first,0,c.levels.length-1):c.first
  const name=clean(a.name)||(p==='ready'?g.name:'')
  need(name||!c.askName,'Isi nama peserta.')
  begin(s,name,index,t,checkTicket(s,a),origin);break
 }
 case 'place':case 'return':case 'tidy':case 'hint':case 'guides':case 'view':{
  need(p==='play'&&a.id===g.id)
  if(g.viewEnd>t)return s
  if(a.type==='place'||a.type==='return'){put(s,a,t);break}
  if(a.type==='tidy'){
   if(!g.stack.length)return s
   for(const i of g.stack)g.pieces[i]=null
   g.stack=[]
  }else if(a.type==='hint'){
   need(c.hints&&(!c.maxHints||g.hints<c.maxHints),'Jatah petunjuk habis.')
   if(g.hint!=null&&t<g.hintEnd)return s
   const i=Number.isInteger(a.piece)&&a.piece>=0&&a.piece<g.pieces.length&&g.pieces[a.piece]!==true?a.piece:rack(g)[0]??g.stack.at(-1)
   if(g.stack.includes(i))g.stack=[...g.stack.filter(n=>n!==i),i]
   g.hint=i;g.hintEnd=t+5500;g.hints++
  }else if(a.type==='guides'){need(c.guides);g.guide=!g.guide}
  else{need(c.preview);g.viewEnd=t+4000}
  g.last=t;s.rev++;break
 }
 case 'pause':
  need(allow&&['count','peek','play'].includes(p));g.prev=p;g.paused=g.last=t;phase(s,'paused');break
 case 'resume':{
  need(allow&&p==='paused');const dt=t-g.paused
  for(const k of ['until','start','hintEnd','viewEnd'])if(g[k]!=null)g[k]+=dt
  delete g.paused;g.last=t;phase(s,g.prev);break
 }
 case 'restart':
  need(allow&&active(s));finish(s,'restart',t);begin(s,g.name,g.index,t,g.ticket,g.origin);break
 case 'stop':
  op();need(active(s));finish(s,'stop',t);break
 case 'home':
  need(allow);if(active(s))finish(s,'exit',t);home(s);break
 case 'rank':
  op();need(!active(s)&&p!=='ready');s.rankLevel=c.levels[num(a.index??c.first,0,c.levels.length-1)].name;s.g=null;phase(s,'rank');break
 case 'claim':claim(s,a,admin,t);break
 default:throw Error('Perintah tidak tersedia.')
 }
 return s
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
 v.admissionClosed=(s.blockEmpty||3===14)&&exhausted(s)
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
  if(!s.policy?.training&&(s.blockEmpty||3===14)&&exhausted(s))throw Error('Stok atau kuota sesi habis. Silakan hubungi panitia.')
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
const numberSRT=3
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

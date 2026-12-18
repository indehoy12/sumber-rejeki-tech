// Pengaturan hadiah untuk satu booth. Kode tetap berlaku lintas sesi.
export const prefix='JG'
const minimum=[100, 1400, 2400, 4000]
const names=['Bronze','Silver','Gold','Grand Prize']
export const prizeDefaults=()=>({
 prizes:true,idLimit:0,quota:100,
 rewards:names.map((name,i)=>({name,min:minimum[i],stock:[50,30,15,5][i],id:'tier'+i}))
})
export const issued=s=>s.history.filter(r=>r.code&&!r.practice&&(r.claimed||(!r.cancelledAt&&(!r.expiresAt||r.expiresAt>(s.evaluatedAt??s.at??Date.now())))))
export function migrate(s){
 s.logRev??=0;s.configRev??=0;s.session??=1
 s.c.event??='Safari Ceria'
 for(const row of s.history){
  row.session??=1;row.event??=s.c.event
 }
 if(!s.c.rewards){
  const old=s.c
  s.c={...prizeDefaults(),...old}
  const booked=issued(s)
  // Preserve the previously promised item and all previously issued coupons.
  if(booked.length||old.prizeName&&old.prizeName!=='Hadiah acara'){
   const name=old.prizeName||'Hadiah acara'
   s.c.rewards=[{id:'legacy',name,min:1,stock:Math.max(100,booked.length)}]
   s.c.quota=Math.max(100,booked.length)
   for(const r of booked)r.rewardId='legacy'
  }
 }
 if(s.g?.code&&!s.g.prize)s.g.prize=s.history.find(r=>r.code===s.g.code)?.prize||s.c.prizeName
 return s
}
function check(ok,text){if(!ok)throw Error(text)}
function integer(n,max,min=0){
 check(Number.isInteger(n)&&n>=min&&n<=max,'Gunakan bilangan bulat '+min+'–'+max+'.')
 return n
}
export function validatePrizes(d,s){
 const used=s?issued(s):[]
 const idLimit=integer(d.idLimit,100),quota=integer(d.quota,99999)
 check(!quota||quota>=used.filter(r=>r.session===s.session).length,'Kuota lebih kecil dari jumlah kode terbit.')
 check(Array.isArray(d.rewards)&&d.rewards.length>=1&&d.rewards.length<=12,'Gunakan 1–12 kategori hadiah.')
 const rewards=d.rewards.map(r=>{
  const id=String(r.id||''),name=String(r.name||'').replace(/[\x00-\x1f]/g,'').trim()
  check(/^[a-z0-9-]{1,40}$/i.test(id)&&name.length&&name.length<=40,'Isi nama hadiah maksimal 40 karakter.')
  return {id,name,min:integer(r.min,999999,1),stock:integer(r.stock,99999)}
 }).sort((a,b)=>a.min-b.min)
 for(const key of ['min','id'])check(new Set(rewards.map(r=>r[key])).size===rewards.length,'Bedakan ambang poin dan ID setiap kategori.')
 for(const id of new Set(used.map(r=>r.rewardId))){
  const next=rewards.find(r=>r.id===id)
  check(next&&next.stock>=used.filter(r=>r.rewardId===id).length,'Stok harus mencakup seluruh kode yang terbit di semua sesi.')
  check(next.name===s.c.rewards.find(r=>r.id===id)?.name,'Nama hadiah yang sudah terbit dikunci selama masih ada kode aktif atau ditukar.')
 }
 return {prizes:!!d.prizes,idLimit,quota,rewards}
}
export function checkTicket(s,a){
 const limit=s.c.idLimit
 if(!limit)return ''
 const id=String(a.ticket??(s.phase==='ready'?s.g.ticket:'')??'').trim().toUpperCase()
 check(/^[A-Z0-9_-]{1,25}$/.test(id),'Isi ID peserta dengan 1–25 huruf, angka, tanda - atau _.')
 const used=s.history.filter(r=>!r.practice&&r.session===s.session&&r.ticket===id&&['win','timeout','goal','limit'].includes(r.why))
 check(s.policy?.training||used.length<limit,'Batas bermain ID ini sudah tercapai di sesi ini.')
 return id
}
function newCode(history){
 const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
 let code
 do{
  code=prefix+'-'+Array.from(crypto.getRandomValues(new Uint8Array(6)),b=>alphabet[b%32]).join('')
 }while(history.some(r=>r.code===code))
 return code
}
export function award(s,ms){
 const {c,g}=s,l=c.levels[g.index]
 g.code='';g.prize='';g.rewardId='';g.claimed=null;g.note=''
 if(s.policy?.training||!g.won||!c.prizes)return
 if(l.prize!=null){
  if(!l.prize){g.note='Level ini tidak menyediakan hadiah.';return}
  if(ms>l.prize*1000){g.note='Melewati target waktu hadiah.';return}
  if(g.hints>c.prizeHints){g.note='Batas petunjuk untuk hadiah terlampaui.';return}
 }
 const used=issued(s)
 if(c.quota&&used.filter(r=>r.session===s.session).length>=c.quota){g.note='Kuota hadiah sesi ini sudah penuh.';return}
 const eligible=c.rewards.filter(r=>g.score>=r.min).sort((a,b)=>b.min-a.min)
 const item=eligible.find(r=>r.stock>used.filter(x=>x.rewardId===r.id).length)
 if(!item){g.note=eligible.length?'Stok hadiah untuk skor ini sudah habis.':'Skor belum mencapai ambang hadiah.';return}
 g.code=newCode(s.history);g.rewardId=item.id;g.prize=item.name
}
export function claim(s,a,admin,t){
 check(admin,'Masuk sebagai operator terlebih dahulu.')
 const i=s.history.findIndex(x=>x.code&&x.code===a.code&&x.id===a.id)
 check(i>=0,'Kode tidak ditemukan.')
 check(!s.history[i].claimed,'Kode sudah pernah ditukar.')
 s.history[i]={...s.history[i],claimed:t||1}
 if(s.g?.id===a.id)s.g.claimed=t||1
 s.logRev++;s.rev++
}

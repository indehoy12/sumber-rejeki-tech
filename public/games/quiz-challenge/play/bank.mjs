const clean=v=>String(v??'').replace(/\s+/g,' ').trim()
const distinct=v=>new Set(v.map(s=>s.toLowerCase())).size===v.length
export function validateBank(list){
 if(!Array.isArray(list)||list.length>500)throw Error('Maksimal 500 soal.')
 const rows=list.map((q,i)=>{
  const text=clean(q.text),category=clean(q.category),choices=q.choices?.map(clean),info=clean(q.info)
  if(!/^[\w-]{1,48}$/.test(q.id||'')||!text||text.length>170||!category||category.length>25||info.length>155||!Number.isInteger(q.answer)||q.answer<0||q.answer>3||choices?.length!==4||!choices.every(x=>x&&x.length<=64)||!distinct(choices))throw Error('Soal '+(i+1)+' tidak valid. Periksa kategori, pertanyaan, 4 opsi berbeda dan kuncinya.')
  return {id:q.id,text,category,choices,info,answer:q.answer,enabled:q.enabled!==false}
 })
 if(!distinct(rows.map(r=>r.text))||!distinct(rows.map(r=>r.id)))throw Error('Pertanyaan ganda. Gunakan teks yang berbeda untuk tiap soal.')
 return rows
}
export const eligible=(list,category)=>list.filter(q=>q.enabled&&(!category||category===q.category))
export function drawDeck(c,l,seed){
 function shuffle(list){
  for(let i=list.length-1;i>0;i--){
   seed=(Math.imul(seed,1664525)+1013904223)>>>0
   const j=Math.floor(seed/4294967296*(i+1))
   ;[list[i],list[j]]=[list[j],list[i]]
  }
  return list
 }
 return shuffle(eligible(c.bank,l.category)).slice(0,l.n).map(q=>{
  const order=c.mix?shuffle([0,1,2,3]):[0,1,2,3]
  return {...q,choices:order.map(i=>q.choices[i]),answer:order.indexOf(q.answer)}
 })
}
const columns=['Kategori','Pertanyaan','A','B','C','D','Kunci','Penjelasan','Aktif']
function quote(s){return '"'+String(s).replace(/^[=+\-@]/,"'$&").replaceAll('"','""')+'"'}
export function exportCSV(list){
 return '\ufeff'+[columns,...list.map(q=>[q.category,q.text,...q.choices,'ABCD'[q.answer],q.info,q.enabled?'Ya':'Tidak'])].map(r=>r.map(quote).join(';')).join('\r\n')
}
export const newID=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join('')
export function importCSV(text){
 const raw=text.replace(/^\ufeff/,'').trim(),sep=raw.split(/\r?\n/)[0].includes(';')?';':','
 const rows=[]
 let row=[],v='',quoted=false
 for(let i=0;i<=raw.length;i++){
  const ch=raw[i]??'\n'
  if(ch==='"'){
   if(quoted&&raw[i+1]==='"'){v+='"';i++}else quoted=!quoted
  }else if(!quoted&&(ch===sep||ch==='\n')){
   row.push(clean(v).replace(/^'(?=[=+\-@])/,''))
   v=''
   if(ch==='\n'){if(row.some(Boolean))rows.push(row);row=[]}
  }else v+=ch
 }
 if(quoted||rows.shift()?.join('|').toLowerCase()!==columns.join('|').toLowerCase()||!rows.length)throw Error('Gunakan format contoh CSV beserta judul kolom dan minimal satu soal.')
 return validateBank(rows.map((r,i)=>{
  if(r.length!==9||!/^[A-D]$/i.test(r[6])||!/^(ya|tidak)$/i.test(r[8]))throw Error('Periksa baris '+(i+2)+', kunci A–D dan kolom Aktif (Ya/Tidak).')
  return {id:newID(),category:r[0],text:r[1],choices:r.slice(2,6),answer:'ABCD'.indexOf(r[6].toUpperCase()),info:r[7],enabled:r[8].toLowerCase()==='ya'}
 }))
}

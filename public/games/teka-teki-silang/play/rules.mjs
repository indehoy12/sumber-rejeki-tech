export const guide='Pilih petunjuk atau kotak, lalu isi satu kata. Ketuk lagi kotak persilangan untuk mengganti arah. Tekan Cek atau Enter agar jawaban benar terkunci dan membantu kata lain. Setiap jawaban salah mengurangi 35 poin. Selesaikan semua kata sebelum waktu habis.'
export const mins=[100,625,790,920],pick=false,warn=true
export const fields=[['time','Durasi (detik)',30,480]]
export const editor=(l,i,esc)=>`<label class="words">Jawaban dan petunjuk<textarea data-lev="${i}" data-key="bank" rows="7" required maxlength="1500" spellcheck="false">${esc(l.bank)}</textarea></label><p>Tulis 3–10 baris dengan pola KATA | Petunjuk. Gunakan 3–10 huruf A–Z per jawaban. Pilih kata yang memiliki huruf sama agar dapat bersilangan. Sistem memeriksa susunan saat disimpan.</p>`
// BEGIN PRESETS
const presets=[
{name:'Satwa',time:80,bank:`KUCING | Hewan peliharaan yang mengeong
IKAN | Hewan air yang bernapas dengan insang
GAJAH | Hewan besar berbelalai
AYAM | Unggas yang berkokok di pagi hari`},
{name:'Buah segar',time:110,bank:`MANGGA | Buah yang memiliki varietas harum manis
APEL | Buah yang terkenal dari Kota Batu
PISANG | Buah kuning yang tumbuh dalam bentuk sisir
NANAS | Buah bermata banyak dengan mahkota daun
ANGGUR | Buah kecil berkelompok yang bisa menjadi kismis
JERUK | Buah sitrus yang sering diperas untuk minuman`},
{name:'Alam',time:155,bank:`PELANGI | Lengkungan warna yang muncul setelah hujan
HUJAN | Tetesan air yang jatuh dari awan
LAUT | Hamparan air asin yang luas
GUNUNG | Bentang alam tinggi yang memiliki puncak
SUNGAI | Aliran air dari hulu ke hilir
AWAN | Kumpulan butiran air yang melayang di langit
BATU | Benda keras penyusun tebing
PASIR | Butiran halus yang sering ada di pantai`}]
// END PRESETS
export const defaults=()=>({fixed:false,levels:presets.map(l=>({...l}))})
export const note=l=>(l.total||l.bank.trim().split(/\n/).length)+' kata bersilang · '+l.time+' detik'
export function parse(bank){
 if(typeof bank!=='string'||bank.length>1500)throw Error('Periksa daftar jawaban.')
 const a=bank.trim().split(/\r?\n/).filter(s=>s.trim()).map((s,i)=>{
  const pair=s.split('|'),word=pair[0].trim().toUpperCase(),clue=(pair[1]||'').trim()
  if(pair.length!==2||!/^[A-Z]{3,10}$/.test(word)||!clue||clue.length>90)throw Error('Baris '+(i+1)+' perlu 3–10 huruf, tanda | dan petunjuk 1–90 karakter.')
  return {word,clue}
 })
 if(a.length<3||a.length>10||new Set(a.map(w=>w.word)).size!==a.length)throw Error('Gunakan 3–10 jawaban yang berbeda.')
 return a.sort((a,b)=>b.word.length-a.word.length)
}
// Every new word must cross an existing word and must not touch parallel words.
export function layout(bank,seed=0){
 const a=parse(bank),size=11
 let board=new Map(),used=new Set(),path=[],budget=1800
 const key=(x,y)=>x+64*y
 function search(){
  if(path.length===a.length)return true
  if(--budget<=0)return false
  const opts=[],seen=new Set()
  const xs=path.flatMap(t=>[t.x,t.x+t.dx*(t.word.length-1)]),ys=path.flatMap(t=>[t.y,t.y+t.dy*(t.word.length-1)])
  const lowX=Math.min(...xs),lowY=Math.min(...ys),hiX=Math.max(...xs),hiY=Math.max(...ys)
  for(let z=0;z<a.length;z++){
   if(used.has(z))continue
   const {word,clue}=a[z]
   for(const {x:u,y:v,ch,mask} of board.values()){
    if(mask===3)continue
    const dx=mask===1?0:1,dy=1-dx,b=dx?1:2
    outer:for(let j=0;j<word.length;j++){
     if(word[j]!==ch)continue
     const x=u-j*dx,y=v-j*dy,sig=z+':'+b+':'+key(x,y)
     if(seen.has(sig))continue
     seen.add(sig)
     if(board.has(key(x-dx,y-dy))||board.has(key(x+dx*word.length,y+dy*word.length)))continue
     const w=Math.max(hiX,x+dx*(word.length-1))-Math.min(lowX,x)+1,h=Math.max(hiY,y+dy*(word.length-1))-Math.min(lowY,y)+1
     if(w>size||h>size)continue
     let cross=0
     for(let i=0;i<word.length;i++){
      const X=x+dx*i,Y=y+dy*i,c=board.get(key(X,Y))
      if(c){if(c.ch!==word[i]||(c.mask&b))continue outer;cross++}
      else if(board.has(key(X-dy,Y-dx))||board.has(key(X+dy,Y+dx)))continue outer
     }
     opts.push({x,y,dx,dy,word,clue,z,rank:cross*35+word.length*4-Math.max(w,h)*3-Math.min(w,h)})
    }
   }
  }
  for(const t of opts.sort((a,b)=>b.rank-a.rank)){
   if(budget<=0)return false
   const old=board;board=new Map(old)
   put(t)
   if(search())return true
   path.pop();used.delete(t.z);board=old
  }
  return false
 }
 function put(t){
  const {word,x,y,dx,dy}=t
  for(let i=0;i<word.length;i++){
   const X=x+dx*i,Y=y+dy*i,id=key(X,Y)
   board.set(id,{x:X,y:Y,ch:word[i],mask:(board.get(id)?.mask||0)|(dx?1:2)})
  }
  path.push(t);used.add(t.z)
 }
 put({...a[0],z:0,x:0,y:0,dx:1,dy:0})
 if(!search())throw Error('Kata belum bisa disambung dalam 11 × 11 petak. Ganti satu kata atau kurangi jumlahnya.')
 const pts=Array.from(board.values()),minx=Math.min(...pts.map(p=>p.x)),miny=Math.min(...pts.map(p=>p.y))
 const width=Math.max(...pts.map(p=>p.x))-minx+1,height=Math.max(...pts.map(p=>p.y))-miny+1
 const swap=!!(seed%2),cols=swap?height:width,rows=swap?width:height
 const entries=path.map(t=>{
  const cells=Array.from(t.word,(_,j)=>{
   const x=t.x+t.dx*j-minx,y=t.y+t.dy*j-miny
   return swap?x*cols+y:y*cols+x
  })
  return {word:t.word,clue:t.clue,cells,down:swap?!!t.dx:!!t.dy}
 }).sort((a,b)=>a.cells[0]-b.cells[0]||(+a.down)-(+b.down))
 const starts=Array.from(new Set(entries.map(e=>e.cells[0])))
 entries.forEach(e=>e.no=starts.indexOf(e.cells[0])+1)
 return {cols,rows,entries}
}
export function check(v,ensure,l){
 const a=parse(l.bank)
 v.bank=a.map(o=>o.word+' | '+o.clue).join('\n')
 v.total=a.length
 try{layout(v.bank)}catch(e){throw Error(v.name+' • '+e.message)}
}
export function redact(v){
 v.c={...v.c,levels:v.c.levels.map(({bank,...row})=>({...row,total:row.total||parse(bank).length}))}
 if(v.g?.entries)v.g.entries=v.g.entries.map(({word,...e})=>e)
}
export function start({g},l){
 Object.assign(g,layout(l.bank,g.seed),{inks:{},solved:[],errors:0})
 g.summary='0 dari '+g.entries.length+' kata'
}
export function action({g},a,ms){
 if(!Number.isInteger(a.index)||!g.entries[a.index]||g.solved.includes(a.index)||typeof a.guess!=='string'||!/^[A-Z]{3,10}$/.test(a.guess))return false
 const e=g.entries[a.index]
 if(a.guess.length!==e.cells.length)return false
 const hit=e.word===a.guess,prev=g.score
 if(hit){
  e.cells.forEach((p,i)=>g.inks[p]=e.word[i])
  g.solved=g.entries.flatMap((e,i)=>e.cells.every(p=>g.inks[p])?[i]:[])
 }else g.errors++
 g.last={index:a.index,hit}
 g.score=Math.max(g.solved.length?100:0,Math.floor(1000*g.solved.length/g.entries.length)-35*g.errors-Math.floor(300*ms/(g.time*1000)))
 g.summary=g.solved.length+'/'+g.entries.length+' kata · '+g.errors+' salah'
 if(g.details.length<180)g.details.push({at:ms,label:e.no+(e.down?' menurun':' mendatar')+(hit?' benar':' salah'),points:g.score-prev})
 if(g.solved.length===g.entries.length)g.due=ms
 return true
}
export function complete({g}){
 const won=g.solved.length===g.entries.length
 g.cause=won?'Semua kata terisi':'Waktu habis'
 return won
}

export function checkConfig(c,d,ensure){ensure(c.rewards.every(r=>r.min<=1000),'Skor maksimal adalah 1.000.')}

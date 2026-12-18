export const guide='Temukan semua kata pada daftar. Seret sepanjang satu garis, atau ketuk huruf pertama lalu huruf terakhir. Kamu boleh mulai dari salah satu ujung. Huruf dapat dipakai oleh lebih dari satu kata. Tiap pilihan salah mengurangi 25 poin.'
export const pick=false,warn=true,mins=[100,650,800,920]
export const fields=[['size','Panjang sisi (huruf)',6,12],['time','Durasi (detik)',20,360],['mode','Pola arah (1, 2, atau 3)',1,3]]
export const editor=(l,i,esc)=>`<label class="words">Daftar kata<textarea data-lev="${i}" data-key="bank" maxlength="400" required rows="4" spellcheck="false">${esc(l.bank)}</textarea></label><p>Pisahkan dengan koma atau baris baru. Pakai 3 sampai 10 kata berbeda, paling banyak sejumlah baris papan. Gunakan A–Z, minimal 3 huruf dan maksimal selebar papan. Kata yang merupakan kebalikan kata lain tidak dapat dipakai bersamaan.</p><p>1 · Mendatar dan menurun. 2 · Tambah diagonal ke bawah. 3 · Semua arah, termasuk terbalik.</p>`
export const defaults=()=>({fixed:false,levels:[
 {name:'Orbit',size:7,time:50,mode:1,bank:'BULAN, MARS, BUMI, VENUS'},
 {name:'Galaksi',size:9,time:80,mode:2,bank:'BINTANG, KOMET, PLANET, LANGIT, SURYA, ORBIT'},
 {name:'Semesta',size:11,time:110,mode:3,bank:'SATELIT, METEOR, NEBULA, GERHANA, ANGKASA, ROTASI, CAHAYA, ROKET'}
]})
export const directions=['','Mendatar dan menurun','Termasuk diagonal','Semua arah']
export const note=l=>words(l).length+' kata · '+directions[l.mode]+' · '+l.time+' detik'
const rev=s=>s.split('').reverse().join('')
export const words=l=>l.bank.toUpperCase().split(/[,;\n]/).map(s=>s.trim()).filter(Boolean)
export function check(v,ok,l){
 ok(typeof l.bank==='string'&&l.bank.length<=400,'Masukkan daftar kata.')
 const a=words(l)
 ok(a.length>=3&&a.length<=Math.min(10,v.size),'Isi 3 sampai '+Math.min(10,v.size)+' kata pada level '+v.name+'.')
 ok(a.every(w=>/^[A-Z]{3,12}$/.test(w)&&w.length<=v.size),'Periksa panjang dan ejaan kata di '+v.name+'. Gunakan huruf A–Z tanpa spasi.')
 ok(new Set(a.map(w=>w<rev(w)?w:rev(w))).size===a.length,'Setiap kata harus unik, termasuk jika dibalik.')
 v.bank=a.join(', ')
}
const dirs=[[1,0],[0,1],[1,1],[-1,1],[-1,0],[0,-1],[-1,-1],[1,-1]]
export function generate(l,seed){
 let a=(seed^0x2eb731c5)>>>0
 const rnd=()=>{a=(Math.imul(1664525,a)+1013904223)>>>0;return a/4294967296}
 const shuffle=ar=>{for(let i=ar.length-1;i;i--){let j=Math.floor(rnd()*(i+1));[ar[i],ar[j]]=[ar[j],ar[i]]}return ar}
 const n=l.size,list=words(l),order=list.map((_,i)=>i).sort((i,j)=>list[j].length-list[i].length),basis=dirs.slice(0,2**l.mode)
 let grid,locations
 // The final attempt reserves one row per word, even for dense custom lists.
 for(let attempt=0;attempt<=8;attempt++){
  grid=Array(n*n).fill('');locations=[]
  const orderDirs=shuffle([...basis]),orderRows=shuffle(Array.from({length:n},(_,i)=>i))
  let good=true
  for(let index=0;index<order.length;index++){
   const wi=order[index],w=list[wi]
   let cells
   if(attempt===8){
    const offset=orderRows[index]*n+Math.floor(rnd()*(n-w.length+1))
    cells=Array.from(w,(_,j)=>offset+j)
   }else{
    const primary=orderDirs[index%basis.length]
    for(const [dx,dy] of [primary,...shuffle(basis.filter(d=>d!==primary))]){
     const candidates=[]
     for(let y=0;y<n;y++)for(let x=0;x<n;x++){
      const ex=x+dx*(w.length-1),ey=y+dy*(w.length-1)
      if(ex<0||ex>=n||ey<0||ey>=n)continue
      const row=Array.from(w,(_,j)=>(y+dy*j)*n+x+dx*j)
      if(row.every((p,j)=>!grid[p]||grid[p]===w[j])&&row.some(p=>!grid[p]))candidates.push(row)
     }
     if(candidates.length){cells=candidates[Math.floor(rnd()*candidates.length)];break}
    }
   }
   if(!cells){good=false;break}
   locations[wi]=cells;cells.forEach((p,j)=>grid[p]=w[j])
  }
  if(good)break
 }
 const letters='ABCDEFGHIJKLMNOPQRSTUVWXYZAEIOU'
 return {grid:grid.map(ch=>ch||letters[Math.floor(rnd()*letters.length)]).join(''),locations}
}
export function line(a,b,n,mode){
 if(![a,b].every(p=>Number.isInteger(p)&&p>=0&&p<n*n))return []
 const dx=b%n-a%n,dy=Math.floor(b/n)-Math.floor(a/n)
 if(dx&&dy&&(mode===1||Math.abs(dx)!==Math.abs(dy)))return []
 const step=Math.sign(dx)+n*Math.sign(dy)
 return Array.from({length:Math.max(Math.abs(dx),Math.abs(dy))+1},(_,j)=>a+step*j)
}
export function start({g},l){
 const {grid}=generate(l,g.seed),targets=words(l)
 Object.assign(g,{grid,targets,found:[],errors:0,summary:'0/'+targets.length+' kata'})
}
export function action({g,c},a,ms){
 const l=c.levels[g.index],path=line(a.from,a.to,l.size,l.mode)
 if(path.length<2)return false
 const text=path.map(p=>g.grid[p]).join('')
 const i=g.targets.findIndex(w=>w===text||w===rev(text))
 if(g.found.some(o=>o.i===i))return false
 const old=g.score
 if(i>=0)g.found.push({i,from:a.from,to:a.to})
 else g.errors++
 g.last={i,hit:i>=0}
 g.score=Math.max(g.found.length?100:0,Math.floor(1000*g.found.length/g.targets.length)-g.errors*25-Math.floor(330*ms/(1000*g.time)))
 g.summary=g.found.length+'/'+g.targets.length+' kata · '+g.errors+' salah'
 if(g.details.length<200)g.details.push({at:ms,label:i>=0?g.targets[i]:'Bukan kata sasaran',points:g.score-old})
 if(g.found.length===g.targets.length)g.due=ms
 return true
}
export function complete({g}){
 const won=g.found.length===g.targets.length
 g.cause=won?'Semua kata ditemukan':'Waktu habis'
 return won
}

export function checkConfig(c,d,ensure){ensure(c.rewards.every(r=>r.min<=1000),'Skor maksimal adalah 1.000.')}

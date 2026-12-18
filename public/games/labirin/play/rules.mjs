export const guide='Bantu beruang mencapai madu di sudut kanan bawah. Geser di jalur, ketuk petak yang berdekatan, gunakan tombol arah atau tekan panah keyboard. Jejak emas menandai rute. Kamu boleh kembali saat menemukan jalan buntu. Waktu dan langkah ekstra mengurangi skor.'
export const mins=[100,650,800,920],pick=false,warn=true
export const fields=[['size','Panjang sisi (petak)',5,13],['time','Durasi (detik)',15,300]]
export const defaults=()=>({fixed:false,levels:[{name:'Kebun',size:6,time:45},{name:'Lembah',size:8,time:65},{name:'Hutan',size:11,time:100}]})
export const note=l=>l.size+' × '+l.size+' petak · Capai madu sebelum '+l.time+' detik'
export const check=()=>{}
const opposite=[2,3,0,1]
export const around=(i,n)=>[i>=n?i-n:-1,i%n<n-1?i+1:-1,i<n*(n-1)?i+n:-1,i%n?i-1:-1]
export function maze(n,seed){
 let a=seed+21843
 const rnd=()=>((a=Math.imul(a,1664525)+1013904223>>>0)/4294967296)
 const m=Array(n*n).fill(0),trail=[0],seen=new Set(trail)
 while(trail.length){
  const h=trail.at(-1),nb=around(h,n),opts=[0,1,2,3].filter(d=>nb[d]>=0&&!seen.has(nb[d]))
  if(!opts.length){trail.pop();continue}
  const d=opts[Math.floor(rnd()*opts.length)],j=nb[d]
  m[h]|=1<<d;m[j]|=1<<opposite[d]
  trail.push(j);seen.add(j)
 }
 if(seen.size!==n*n)throw Error('Labirin belum tersambung.')
 return m
}
export function solve(m,n){
 const q=[0],prev=new Map([[0,-1]])
 for(const i of q){
  const nb=around(i,n)
  for(let d=0;d<4;d++)if(m[i]&(1<<d)&&!prev.has(nb[d])){prev.set(nb[d],i);q.push(nb[d])}
 }
 const path=[]
 for(let p=n*n-1;p>0;p=prev.get(p)){
  if(!prev.has(p))throw Error('Finis tidak terhubung.')
  path.push(p)
 }
 return path.reverse()
}
export function start({g},l){
 const map=maze(l.size,g.seed)
 Object.assign(g,{map,pos:0,steps:0,track:[0],best:solve(map,l.size).length,summary:'Menuju madu',score:1000})
}
export const allowed=(g,n,from,to)=>Number.isInteger(to)&&to>=0&&to<n*n&&!!(g.map[from]&(1<<around(from,n).indexOf(to)))
export function action({g,c},a,ms){
 const n=c.levels[g.index].size
 if(!Array.isArray(a.path)||!a.path.length||a.path.length>64||a.from!==g.pos)return false
 let pos=g.pos,track=g.track.slice()
 for(const j of a.path){
  if(pos===n*n-1||!allowed(g,n,pos,j))return false
  if(track.at(-2)===j)track.pop();else track.push(j)
  pos=j
 }
 const prev=g.score
 g.pos=pos;g.track=track;g.steps+=a.path.length
 g.score=Math.max(100,1000-Math.floor(400*ms/(g.time*1000))-Math.max(0,g.steps-g.best)*8)
 g.summary=g.steps+' langkah · Rute terpendek '+g.best
 if(g.details.length<300)g.details.push({at:ms,label:'Baris '+(1+Math.floor(pos/n))+', kolom '+(pos%n+1),points:g.score-prev})
 if(g.pos===n*n-1)g.due=ms
 return true
}
export function complete({g}){
 if(g.pos===g.map.length-1){g.cause='Madu ditemukan';return true}
 g.score=0;g.cause='Belum mencapai madu';return false
}

export function checkConfig(c,d,ensure){ensure(c.rewards.every(r=>r.min<=1000),'Skor maksimal adalah 1.000.')}

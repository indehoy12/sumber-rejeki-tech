export const warn=true,mins=[1000,2000,3000,4000]
export const fields=[['time','Durasi (detik)',10,120],['speed','Durasi tiap pola (ms)',450,2500],['goal','Target poin',10,99999],['points','Poin per target',1,500],['special','Poin bintang',1,1000],['penalty','Pengurangan untuk silang',0,500],['extra','Bonus tiap lima tepat',0,1000]]
export const defaults=()=>({fixed:false,levels:['Pemula','Andal','Master'].map((name,i)=>({name,time:[30,45,60][i],speed:[1250,950,730][i],goal:[1000,2400,4500][i],points:100,special:250,penalty:100,extra:150}))})
export const note=l=>l.time+' detik · Target '+l.goal+' poin · Pola '+l.speed+' ms'
export const guide='Ketuk sasaran biru dan bintang emas di antara 12 lubang. Hindari tanda silang merah. Tiap lima sentuhan benar berurutan mendapat bonus. Menyentuh lubang kosong memutus combo. Gunakan tombol 1–4, Q–R, A–F atau layar sentuh.'
export function check(l,ok){ok(l.goal<=Math.floor(l.time*1000/l.speed)*l.points,'Tambahkan waktu atau turunkan target agar dapat dicapai.')}
export function start({g}){Object.assign(g,{hits:0,miss:0,combo:0,best:0,used:[],round:-1,summary:'Cari lingkaran biru'})}
export function pattern(seed,n){
 let x=(Math.imul(seed+19,2965669)^Math.imul(n+1,1073503))>>>0
 const rand=m=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return (x>>>5)%m}
 const cells=Array(12).fill('')
 for(const v of ['good','bad',n%3===1?'extra':'good']){const empty=cells.flatMap((x,i)=>x?[]:[i]);cells[empty[rand(empty.length)]]=v}
 return cells
}
export function action({c,g},a,ms){
 const l=c.levels[g.index],round=Math.floor(ms/l.speed)
 if(round!==a.round||!Number.isInteger(a.index)||a.index<0||a.index>11)return false
 if(g.round!==round){g.round=round;g.used=[]}
 if(g.used.includes(a.index)||ms-(g.last?.at??-99)<65)return false
 const kind=pattern(g.seed,round)[a.index]
 if(!kind&&!g.combo)return false
 if(kind)g.used.push(a.index)
 const hit=kind==='good'||kind==='extra'
 g.combo=hit?g.combo+1:0;g.best=Math.max(g.best,g.combo)
 if(hit)g.hits++;else g.miss++
 const bonus=hit&&g.combo%5===0?l.extra:0
 const points=hit?(kind==='extra'?l.special:l.points)+bonus:kind==='bad'?-Math.min(l.penalty,g.score):0
 g.score+=points
 g.last={at:ms,index:a.index,points,bonus,hit,label:({good:'Sasaran',extra:'Bintang',bad:'Silang'})[kind]||'Kosong'}
 g.details.push(g.last)
 g.summary=g.hits+' tepat · '+g.miss+' salah · Combo terbaik '+g.best+'×'
 return true
}
export function complete({g,c}){return g.score>=c.levels[g.index].goal}

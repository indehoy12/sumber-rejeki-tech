export const mode='Maju'
export const mins=[500,700,850,950]
export const fields=[['target','Target (detik)',3,30],['time','Batas waktu (detik)',5,45],['tolerance','Selisih untuk menang (ms)',1,999],['hide','Sembunyikan angka setelah (detik, 0 = selalu terlihat)',0,29]]
export const defaults=()=>({up:true,levels:[
 {name:'Pemula',target:10,time:15,tolerance:500,hide:0},
 {name:'Andal',target:12,time:18,tolerance:350,hide:9},
 {name:'Master',target:15,time:20,tolerance:200,hide:8}]})
export const guide='Hentikan timer tepat di waktu target. Sentuh tombol STOP atau tekan spasi satu kali. Setiap milidetik selisih mengurangi satu poin dari 1.000. Pada level dengan angka tersembunyi, lanjutkan menghitung dalam hati.'
export const fmt=t=>(t/1000).toFixed(3).replace('.',',')
export const tier=r=>'≤ '+(1000-r.min)+' ms'
export const note=l=>'Target '+fmt(l.target*1000)+' detik · ±'+l.tolerance+' ms'+(l.hide?' · Angka hilang setelah '+l.hide+' detik':'')
export function check(l,ok){ok(l.time>l.target,'Batas waktu harus melebihi target.');ok(l.hide<l.target,'Sembunyikan angka sebelum target.')}
export function checkConfig(c,d,ok){ok(c.rewards.every(r=>r.min<=1000),'Skor hadiah maksimal 1.000.')}
export function start({g},l){g.summary='Target '+fmt(l.target*1000)+' detik'}
export function action({g,c},a,ms){
 const target=c.levels[g.index].target*1000,d=Math.round(ms)-target
 g.delta=Math.abs(d);g.score=Math.max(0,1000-g.delta)
 g.cause=d===0?'Tepat sekali!':d>0?'Terlambat':'Terlalu cepat'
 g.summary=fmt(ms)+' detik · Selisih '+g.delta+' ms'
 g.details.push({at:ms,label:g.summary,points:g.score})
 g.due=ms;return true
}
export function complete({g,c}){
 if(g.delta==null){g.summary='Waktu habis sebelum menekan STOP';return false}
 return g.delta<=c.levels[g.index].tolerance
}

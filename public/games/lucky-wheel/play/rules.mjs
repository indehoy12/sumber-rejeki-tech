export const mode='Putaran',pick=true
export const mins=[100,200,300,500]
export const fields=[['time','Batas menekan putar (detik)',8,60],['spin','Lama putaran (detik)',3,12],['empty','Jumlah bidang zonk',0,6],['loops','Jumlah putaran penuh',3,12]]
export const defaults=()=>({choose:false,levels:[{name:'Pasti Dapat',time:12,spin:7,empty:0,loops:6},{name:'Kejutan',time:12,spin:6,empty:1,loops:5},{name:'Tantangan',time:15,spin:8,empty:2,loops:7}]})
export const note=l=>l.spin+' detik berputar · '+l.empty+' bidang zonk · Tekan dalam '+l.time+' detik'
export const guide='Tekan PUTAR atau spasi satu kali. Tunggu roda berhenti di penunjuk atas. Setiap bidang memiliki peluang sama. Kategori yang habis tidak ikut putaran baru. Bidang zonk tidak mendapat hadiah. Jika kodenya muncul, foto QR dan tunjukkan kepada petugas.'
export function check(){}
export function start({g,c,session,policy},l,used){
 if(policy?.training)c={...c,prizes:false}
 if(c.prizes&&c.quota&&used.filter(x=>x.session===session).length>=c.quota)throw Error('Kuota hadiah sudah penuh. Hubungi panitia.')
 const available=c.rewards.filter(r=>!c.prizes||used.filter(x=>x.rewardId===r.id).length<r.stock)
 if(!available.length)throw Error('Stok seluruh hadiah habis. Hubungi panitia.')
 g.wedges=[...available,...Array.from({length:l.empty},()=>({name:'Zonk',min:0,id:''}))]
 if(g.wedges.length<=3)g.wedges=Array.from({length:Math.ceil(6/g.wedges.length)},()=>g.wedges).flat()
 g.summary='Menunggu putaran'
}
function draw(size){
 const stop=Math.floor(4294967296/size)*size
 let r;do{r=crypto.getRandomValues(new Uint32Array(1))[0]}while(r>=stop)
 return r%size
}
export function action({g,c},a,ms){
 if(g.locked)return false
 const l=c.levels[g.index],index=draw(g.wedges.length)
 g.locked=true;g.picked=index;g.at=ms;g.due=ms+l.spin*1000
 g.summary='Roda berputar'
 return true
}
export function complete({g,c}){
 if(!g.locked){g.summary='Tidak ada putaran';return false}
 const item=g.wedges[g.picked]
 g.summary=(c.prizes?'Hasil roda · ':'Hasil putaran · ')+item.name
 g.score=item.min;g.pick=item.id
 g.details.push({at:g.due,label:g.summary,points:g.score})
 return !!item.id
}

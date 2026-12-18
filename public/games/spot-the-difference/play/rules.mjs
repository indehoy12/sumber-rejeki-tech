export const warn=true,mins=[100,450,580,740]
export const fields=[['time','Durasi (detik)',15,180],['hearts','Batas salah',1,20],['radius','Toleransi sentuh (piksel gambar 800 × 600)',18,62],['points','Poin per temuan',10,1000],['penalty','Potongan per salah',0,250],['speed','Bonus per detik tersisa',0,50]]
const sets=[[[116, 471], [523, 102], [384, 80], [725, 203]], [[622, 530], [458, 59], [189, 177], [403, 311], [132, 418]], [[127, 162], [403, 381], [743, 319], [277, 121], [601, 455], [111, 490]]]
export const defaults=()=>({levels:['Pemula','Andal','Master'].map((name,i)=>({name,slot:i,preset:i,spots:[],time:[45,60,90][i],radius:[46,42,38][i],hearts:4-i,points:100,penalty:25,speed:4}))})
export const spots=l=>l.spots.length?l.spots:sets[l.preset]
export const note=l=>spots(l).length+' perbedaan · '+l.time+' detik · '+l.hearts+' kesempatan salah'
export const guide='Bandingkan dua gambar. Sentuh bagian yang berbeda di salah satu gambar. Lingkaran hijau menandai temuan di kedua gambar. Temukan semuanya sebelum waktu atau kesempatan habis. Semakin cepat selesai, semakin besar bonus.'
export function check(){}
export function checkConfig(c,d,ok){
 const used=new Set()
 c.levels.forEach((v,i)=>{
  const {slot,preset,spots}=d.levels[i]
  ok(Number.isInteger(slot)&&slot>=0&&slot<100&&!used.has(slot)&&Number.isInteger(preset)&&preset>=0&&preset<=2,'Periksa pengaturan gambar.')
  used.add(slot)
  const a=c.assets['left'+slot],b=c.assets['right'+slot]
  ok(!!a===!!b,'Unggah kedua gambar untuk level '+v.name+'.')
  ok(Array.isArray(spots)&&spots.length<=12&&(!a||spots.length>0),'Tandai 1–12 titik pada gambar untuk '+v.name+'.')
  Object.assign(v,{slot,preset,spots:a?spots.map(([x,y],j)=>{
   ok(Number.isInteger(x)&&Number.isInteger(y)&&x>=0&&x<=800&&y>=0&&y<=600,'Titik di luar gambar.')
   ok(!spots.slice(0,j).some(([u,w])=>Math.hypot(u-x,w-y)<v.radius*1.3),'Ada dua tanda terlalu dekat pada '+v.name+'.')
   return [x,y]
  }):[]})
 })
}
export function start({g},l){g.found=[];g.miss=0;g.summary=note(l)}
export function action({g,c},a,ms){
 const l=c.levels[g.index],list=spots(l)
 if(!Number.isInteger(a.x)||!Number.isInteger(a.y)||a.x<0||a.y<0||a.x>800||a.y>600||ms-(g.last?.at??-180)<180)return false
 const dist=list.map(([x,y])=>Math.hypot(x-a.x,y-a.y))
 const k=dist.indexOf(Math.min(...dist)),hit=dist[k]<=l.radius
 if(hit&&g.found.includes(k))return false
 if(hit)g.found.push(k);else g.miss++
 const solved=g.found.length===list.length
 const points=hit?l.points+(solved?Math.floor(l.time-ms/1000)*l.speed:0):-Math.min(g.score,l.penalty)
 g.score+=points;g.last={at:ms,points,label:hit?'Temuan '+(k+1):'Kurang tepat',hit,x:a.x,y:a.y}
 g.details.push(g.last);g.summary=g.found.length+' dari '+list.length+' ditemukan · '+g.miss+' salah'
 if(solved||g.miss>=l.hearts)g.due=ms
 return true
}
export function complete({g,c}){return g.found.length===spots(c.levels[g.index]).length}

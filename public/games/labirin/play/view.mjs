import {around,allowed} from './rules.mjs'
let controls
const bear='<svg viewBox="0 0 100 100"><defs><radialGradient id="fur" cx=".4" cy=".25" r=".72"><stop stop-color="#ffc174"/><stop offset="1" stop-color="#b85720"/></radialGradient></defs><g fill="url(#fur)" stroke="#692e14" stroke-width="5"><circle cx="20" cy="23" r="16"/><circle cx="80" cy="23" r="16"/><rect x="9" y="13" width="82" height="77" rx="37"/></g><g fill="#382119"><circle cx="33" cy="49" r="5"/><circle cx="67" cy="49" r="5"/></g><ellipse cx="50" cy="66" rx="22" ry="17" fill="#fff0c7"/><path d="M43 59Q50 55 57 59 Q58 68 50 68Q42 68 43 59" fill="#382119"/><path d="M42 70 Q50 78 58 70" fill="none" stroke="#522615" stroke-width="3"/><path d="M18 31Q48 28 82 31L77 21Q50 -1 24 20Z" fill="#82b827" stroke="#496421" stroke-width="4"/><path d="M15 31Q50 26 85 31" stroke="#ffe77b" stroke-width="6" stroke-linecap="round"/></svg>'
const honey='<svg viewBox="0 0 100 100"><path d="M18 23H82L79 38Q102 70 75 91H25Q-1 70 21 38Z" stroke="#80320d" stroke-width="6" fill="#ed7130"/><path d="M11 58Q50 66 89 58L87 77Q50 85 13 77Z" fill="#fff1a2"/><path d="M13 21Q50 6 87 21V38Q76 48 73 33Q64 29 62 43Q59 57 49 45Q42 28 31 43Q23 55 13 38Z" fill="#ffcd19" stroke="#914013" stroke-width="4"/><path d="M32 22L56 18" stroke="white" stroke-width="6" stroke-linecap="round"/></svg>'
export function mount(x){
 const {el,g,l,esc}=x,n=l.size
 let walls=''
 g.map.forEach((mask,i)=>{
  const u=i%n,v=Math.floor(i/n)
  if(!(mask&1))walls+='M'+u+' '+v+'h1'
  if(!(mask&8))walls+='M'+u+' '+v+'v1'
 })
 walls+='M0 '+n+'H'+n+'V0'
 el.innerHTML=`<div class="boardFrame garden"><div class="maze" id="map" role="application" aria-label="Peta labirin, gunakan tombol arah">
 <svg class="walls" viewBox="0 0 ${n} ${n}" overflow="visible" fill="none" stroke-linejoin="round" stroke-linecap="round">
 <defs><pattern id="sand" width="1" height="1" patternUnits="userSpaceOnUse"><path d="M.17 .3l.03 -.04m.56 .5l.035 .016" stroke="#dfa959" stroke-width=".036"/><circle cx=".5" cy=".5" r=".044" fill="#e5b772"/></pattern></defs>
 <rect width="${n}" height="${n}" fill="url(#sand)"/><path id="track" stroke="#f3a520" stroke-width=".19" stroke-dasharray=".03 .26"/>
 <path d="${walls}" transform="translate(0 .055)" stroke="#146346" stroke-width=".205"/><path d="${walls}" stroke="#209651" stroke-width=".205"/><path d="${walls}" stroke="#80d347" stroke-width=".115"/><path d="${walls}" stroke="#aceb68" stroke-width=".045" stroke-dasharray=".14 .14"/>
 </svg><div id="jar">${honey}</div><div id="cub">${bear}</div></div></div>
 <aside class="info"><div class="hudline"><div><small id="direction"></small><b id="clockface"></b></div><div><small>Langkah</small><b id="steps"></b></div></div>
 <div class="instructions"><strong>${esc(l.name)} madu</strong><span>Antar beruang ke pot madu di kanan bawah.</span></div>
 <div class="pad">${['Atas','Kanan','Bawah','Kiri'].map((s,i)=>`<button type="button" aria-label="${s}" data-dir="${i}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="3.6" style="transform:rotate(${90*i}deg)"><path d="M5 15L12 8 19 15"/></svg></button>`).join('')}</div><span class="status" role="status" id="moveInfo">Geser di peta atau gunakan panah</span></aside>`
 const map=x.$('#map'),cub=x.$('#cub'),trace=x.$('#track'),status=x.$('#moveInfo')
 map.style.setProperty('--step',100/n+'%')
 let queue=[],busy=false,base=g,drag=null,timer,rt
 const pos=()=>queue.at(-1)??base.pos
 function draw(){
  const i=pos(),track=base.track.slice()
  for(const t of queue)if(track.at(-2)===t)track.pop();else track.push(t)
  cub.style.transform='translate('+i%n*100+'%,'+Math.floor(i/n)*100+'%)'
  trace.setAttribute('d',track.map((p,k)=>(k?'L':'M')+(p%n+.5)+' '+(Math.floor(p/n)+.5)).join(''))
  x.set('#steps',base.steps+queue.length)
 }
 async function flush(){
  if(!map.isConnected||!queue.length||busy)return
  busy=true
  const path=queue.slice(0,64),ok=await x.send({from:base.pos,path})
  busy=false
  if(!map.isConnected)return
  if(!ok||path.at(-1)!==base.pos){queue=[];status.textContent='Cek posisi beruang. Coba lagi.'}
  else{queue.splice(0,path.length);status.textContent='Ikuti jalan menuju madu'}
  draw();if(queue.length)timer=setTimeout(flush,20)
 }
 function move(i){
  if(pos()===n*n-1||queue.length>=128||i===pos())return
  if(!allowed(base,n,pos(),i)){
   status.textContent='Ada pagar. Coba arah lain.'
   if(x.motion)cub.firstElementChild.animate([{rotate:'-12deg'},{rotate:'12deg'},{rotate:'0deg'}],180)
   x.fx('miss');return
  }
  queue.push(i);draw();x.fx('click')
  status.textContent=i===n*n-1?'Memeriksa hasil…':'Menuju madu'
  if(!busy){clearTimeout(timer);timer=setTimeout(flush,i===n*n-1||queue.length>4?0:85)}
 }
 function point(e){
  const b=map.getBoundingClientRect(),col=Math.floor((e.clientX-b.left)*n/b.width),row=Math.floor((e.clientY-b.top)*n/b.height)
  if(col<0||col>=n||row<0||row>=n)return
  const end=row*n+col
  if(end===pos())return
  const dx=col-pos()%n,dy=row-Math.floor(pos()/n)
  if(dx&&dy)return
  const step=Math.sign(dx)||Math.sign(dy)*n
  for(let j=0;j<Math.abs(dx+dy);j++){const h=pos();move(h+step);if(h===pos())break}
 }
 map.onpointermove=e=>{if(e.pointerId===drag)point(e)}
 map.onlostpointercapture=()=>drag=null
 controls={
  press(e){
   const dir=e.target.closest('[data-dir]')
   if(dir){e.preventDefault();move(around(pos(),n)[+dir.dataset.dir]);return}
   if(map.contains(e.target)){e.preventDefault();drag=e.pointerId;map.setPointerCapture(drag);point(e)}
  },
  step:i=>move(around(pos(),n)[i]),
  sync(latest){base=latest;if(!busy)draw()}
 }
 draw()
}
export const press=e=>controls.press(e)
export function key(e){const d=['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'].indexOf(e.key);if(d>=0){e.preventDefault();controls.step(d)}}
export function update({g}){controls.sync(g)}

export function frame({c,ms,remaining,set,$}){
 const sec=Math.max(0,c.up?Math.floor(ms/1000):Math.ceil(remaining/1000))
 set('#direction',c.up?'Waktu':'Sisa waktu')
 set('#clockface',String(Math.floor(sec/60)).padStart(2,'0')+':'+String(sec%60).padStart(2,'0'))
 const clock=$('#clockface')
 if(clock&&clock.classList.contains('hurry')!==(remaining<=5000))clock.classList.toggle('hurry',remaining<=5000)
}

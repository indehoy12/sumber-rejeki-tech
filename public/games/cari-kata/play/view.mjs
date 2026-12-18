import {line,directions} from './rules.mjs'
const colors=['#7beec5','#ffc66c','#91d8ff','#ffadbf','#cdb8ff','#f2e65c','#7eebe8','#ffa58c','#d6ee8c','#bdd6ff']
let active
export function mount(x){
 const {g,el,l,esc}=x,n=l.size
 el.innerHTML=`<div class="boardFrame cosmos"><div id="grid" role="application" aria-label="Papan huruf. Pilih awal dan akhir sebuah kata." style="--n:${n}">
 <svg viewBox="0 0 ${n} ${n}" id="stripes" aria-hidden="true"><g id="foundLines"></g><g id="selectLine"></g></svg>
 ${Array.from(g.grid,(ch,i)=>`<button type="button" class="letter" data-i="${i}" tabindex="${i===0?0:-1}" aria-label="${ch}, baris ${Math.floor(i/n)+1} kolom ${i%n+1}">${ch}</button>`).join('')}</div></div>
 <aside class="info"><div class="hudline"><div><small id="direction"></small><b id="clockface"></b></div><div><small>Ditemukan</small><b id="counterK"></b></div></div>
 <div class="goalText"><strong>${esc(l.name)}</strong><small>${directions[l.mode]}</small></div>
 <div class="targets">${g.targets.map((w,i)=>`<span data-word="${i}" style="--highlight:${colors[i]}">${esc(w)}</span>`).join('')}</div>
 <div class="liveText" id="picked"></div>
 <div id="remarks" role="status" class="status">Geser atau ketuk dua ujung kata.</div></aside>`
 const grid=x.$('#grid'),buttons=[...el.querySelectorAll('.letter')],mark=x.$('#selectLine')
 let s=g,anchor=null,cursor=0,drag=null,examining=false,end=null
 const say=m=>x.set('#remarks',m)
 const strip=(u,v,color)=>`<line x1="${u%n+.5}" y1="${Math.floor(u/n)+.5}" x2="${v%n+.5}" y2="${Math.floor(v/n)+.5}" stroke="${color}" stroke-width=".77" stroke-linecap="round"/>`
 const erase=()=>{anchor=null;end=null;mark.innerHTML='';x.set('#picked','Pilih huruf')}
 function paint(p){
  if(p===end||p==null)return
  end=p
  const arr=line(anchor,p,n,l.mode)
  if(!arr.length){
   mark.innerHTML=strip(anchor,anchor,'#ffa999')
   x.set('#picked','Garis lurus');return
  }
  mark.innerHTML=strip(anchor,p,'#ffdb43')
  x.set('#picked',arr.map(i=>g.grid[i]).join(''))
 }
 function begin(p){
  anchor=p;end=null
  paint(p);say('Lanjutkan ke huruf terakhir.');x.fx('click')
 }
 async function choose(p){
  if(examining||p==null)return
  if(anchor==null){begin(p);return}
  if(anchor===p){erase();say('Pilihan dibatalkan.');return}
  const path=line(anchor,p,n,l.mode)
  if(!path.length){erase();say(l.mode===1?'Gunakan garis mendatar atau tegak.':'Pilih satu garis lurus.');return}
  const w=path.map(i=>g.grid[i]).join('')
  if(s.found.some(f=>[w,[...w].reverse().join('')].includes(g.targets[f.i]))){
   erase();say('Kata ini sudah ditemukan.');return
  }
  paint(p)
  const start=anchor
  examining=true;say('Memeriksa…')
  try{
   const ok=await x.send({from:start,to:p})
   if(!ok)say('Periksa jaringan lalu pilih kembali.')
  }finally{examining=false;erase()}
 }
 function locate(e){
  const r=grid.getBoundingClientRect()
  const col=Math.floor((e.clientX-r.left)*n/r.width),row=Math.floor((e.clientY-r.top)*n/r.height)
  return row>=0&&row<n&&col>=0&&col<n?row*n+col:null
 }
 function aim(p){
  buttons[cursor].tabIndex=-1;cursor=p;buttons[p].tabIndex=0
 }
 grid.onpointerdown=e=>{
  if(examining||drag||!e.isPrimary||e.button!==0)return
  const p=locate(e)
  if(p==null)return
  e.preventDefault();grid.setPointerCapture(e.pointerId);aim(p)
  drag={pointer:e.pointerId,first:p,started:anchor==null}
  if(drag.started)begin(p)
  else paint(p)
 }
 grid.onpointermove=e=>{if(e.pointerId===drag?.pointer)paint(locate(e))}
 grid.onpointerup=e=>{
  if(e.pointerId!==drag?.pointer)return
  const p=locate(e),d=drag;drag=null
  if(p==null){erase();say('Tetap di dalam papan.');return}
  if(d.started&&p===d.first){paint(p);return}
  choose(p)
 }
 grid.onlostpointercapture=grid.onpointercancel=e=>{if(e.pointerId===drag?.pointer){drag=null;erase();say('Pilih ulang huruf pertama.')}}
 grid.onclick=e=>{const b=e.target.closest('[data-i]');if(b&&e.detail===0&&!examining)choose(+b.dataset.i)}
 grid.onfocusin=e=>{if(e.target.matches('[data-i]'))aim(+e.target.dataset.i)}
 active={
  sync(next,sound){
   s=next
   x.set('#counterK',s.found.length+'/'+s.targets.length)
   x.$('#foundLines').innerHTML=s.found.map(f=>strip(f.from,f.to,colors[f.i])).join('')
   for(const tag of el.querySelectorAll('[data-word]'))tag.classList.toggle('checked',s.found.some(f=>f.i===+tag.dataset.word))
   if(sound&&s.last){
    if(s.last.hit){
     say(s.targets[s.last.i]+' ditemukan!');x.fx('perfect')
     if(x.motion)el.querySelector('[data-word="'+s.last.i+'"]').animate([{scale:1.12},{scale:1}],280)
    }else{say('Belum cocok. Coba lagi.');x.fx('miss')}
   }
  },
  key(e){
   if(examining||drag)return
   if(e.key==='Enter'||e.code==='Space'){e.preventDefault();choose(cursor);return}
   if(e.key==='Backspace'){e.preventDefault();erase();say('Pilihan dibatalkan.');return}
   const moves={ArrowUp:-n,ArrowDown:n,ArrowLeft:cursor%n?-1:0,ArrowRight:cursor%n!==n-1?1:0}
   if(!Object.hasOwn(moves,e.key))return
   e.preventDefault()
   const j=cursor+moves[e.key]
   if(j>=0&&j<n*n){aim(j);buttons[j].focus({preventScroll:true});if(anchor!=null)paint(j)}
  }
 }
 erase()
}
export function update({g},sound){active.sync(g,sound)}
export const key=e=>active.key(e)

export function frame({c,ms,remaining,set,$}){
 const sec=Math.max(0,c.up?Math.floor(ms/1000):Math.ceil(remaining/1000))
 set('#direction',c.up?'Waktu':'Sisa waktu')
 set('#clockface',String(Math.floor(sec/60)).padStart(2,'0')+':'+String(sec%60).padStart(2,'0'))
 const clock=$('#clockface')
 if(clock&&clock.classList.contains('hurry')!==(remaining<=5000))clock.classList.toggle('hurry',remaining<=5000)
}

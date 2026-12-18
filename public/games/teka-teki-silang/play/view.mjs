let game
const arrow=down=>down?'↓':'→'
export function mount(x){
 const {g,el,esc}=x,{rows,cols,entries}=g,links=Array.from({length:rows*cols},()=>[]),numbers={}
 entries.forEach((e,i)=>{numbers[e.cells[0]]=e.no;e.cells.forEach(j=>links[j].push(i))})
 el.innerHTML=`<div class="boardFrame paper">
 <div id="cross" style="--cols:${cols};--rows:${rows};--long:${Math.max(rows,cols)}">${links.map((v,i)=>v.length?`<button data-cell="${i}" type="button" aria-label="Kotak ${i+1}"><i>${numbers[i]||''}</i><b></b></button>`:'<span></span>').join('')}</div></div>
 <aside class="info">
 <div class="hudline"><div><small id="direction"></small><b id="clockface"></b></div><div><small>Terisi</small><b id="done"></b></div></div>
 <div class="clueLine"><button class="act" aria-label="Sebelumnya" data-op="prev">‹</button>
 <button class="clue" data-op="list" aria-label="Lihat semua petunjuk"><small id="position"></small><span id="question"></span></button>
 <button class="act" aria-label="Selanjutnya" data-op="next">›</button></div>
 <div class="typeboard">${['QWERTYUIOP','ASDFGHJKL','ZXCVBNM'].map(s=>'<div>'+[...s].map(ch=>`<button type="button" class="act" data-letter="${ch}">${ch}</button>`).join('')+'</div>').join('')}</div>
 <div class="toolsT"><button class="act" data-op="list">Petunjuk</button><button class="act" data-op="erase" aria-label="Hapus satu huruf">Hapus</button><button id="test" class="act gold" data-op="send">Cek</button></div>
 <span class="status" id="resultMsg" role="status"></span>
 </aside>
 <div class="catalog" hidden><div class="allClues"><button data-op="close" class="act closeClues">Tutup</button><h2>Petunjuk</h2>${[false,true].map(d=>'<h3>'+(d?'Menurun':'Mendatar')+'</h3>'+entries.map((e,i)=>e.down===d?`<button class="clueRow" data-clue="${i}"><b>${e.no} ${arrow(e.down)}</b><span>${esc(e.clue)} (${e.cells.length})</span></button>`:'').join('')).join('')}</div></div>`
 let state=g,idx=entries.findIndex((e,i)=>!g.solved.includes(i)),draft={},pending=false
 const current=()=>entries[idx],free=()=>current().cells.filter(p=>!state.inks[p])
 let cursor=free()[0]
 const all=x.$('.catalog')
 const msg=(s)=>x.set('#resultMsg',s)
 function draw(){
  const e=current()
  x.set('#done',state.solved.length+'/'+entries.length)
  x.set('#position',e.no+' '+(e.down?'Menurun ↓':'Mendatar →')+' · '+e.cells.length+' huruf')
  x.set('#question',e.clue)
  for(const btn of el.querySelectorAll('[data-cell]')){
   const p=+btn.dataset.cell
   btn.classList.toggle('correct',!!state.inks[p])
   btn.classList.toggle('highlight',e.cells.includes(p))
   btn.classList.toggle('cursor',p===cursor)
   btn.querySelector('b').textContent=state.inks[p]||draft[p]||''
  }
  for(const opt of el.querySelectorAll('[data-clue]'))opt.disabled=state.solved.includes(+opt.dataset.clue)
  x.$('#test').disabled=pending
 }
 function focus(i,p){
  if(state.solved.includes(i))return
  idx=i
  const cells=free()
  cursor=cells.includes(p)?p:cells.find(j=>!draft[j])??cells[0]
  draw()
 }
 function shift(d){
  for(let j=1;j<=entries.length;j++){
   const i=(idx+j*d+entries.length)%entries.length
   if(!state.solved.includes(i)){focus(i);return}
  }
 }
 function type(ch){
  const row=free()
  if(!row.length)return
  const i=row.indexOf(cursor)
  if(ch==='erase'){
   if(!draft[cursor]&&i>0)cursor=row[i-1]
   delete draft[cursor]
  }else{
   draft[cursor]=ch
   cursor=row.slice(i+1).find(j=>!draft[j])??row.find(j=>!draft[j])??row[i+1]??cursor
  }
  x.fx('click')
  msg(row.every(j=>draft[j])?'Tekan Cek untuk mengunci jawaban.':'Isi huruf pada kotak berwarna.')
  draw()
 }
 async function check(){
  const guess=current().cells.map(p=>state.inks[p]||draft[p]||'').join('')
  if(guess.length!==current().cells.length){msg('Lengkapi kata ini terlebih dahulu.');x.fx('miss');return}
  pending=true;draw();msg('Memeriksa…')
  const ok=await x.send({index:idx,guess})
  if(!el.isConnected)return
  pending=false
  if(!ok)msg('Periksa koneksi lalu tekan Cek lagi.')
  draw()
 }
 function cmd(op){
  if(pending)return
  if(op==='list'||op==='close'){all.hidden=op==='close';return}
  if(!all.hidden)return
  if(op==='next'||op==='prev'){shift(op==='next'?1:-1);msg('Pilih huruf untuk mengisi jawaban.')}
  else if(op==='send')check()
  else if(op==='erase')type('erase')
 }
 el.onclick=e=>{
  if(pending||!el.isConnected)return
  const b=e.target.closest('button')
  if(!b){if(e.target===all)cmd('close');return}
  const {op,letter,clue,cell}=b.dataset
  if(op)cmd(op)
  if(letter)type(letter)
  if(clue!=null){all.hidden=true;focus(+clue);msg('Isi huruf pada kotak berwarna.')}
  if(cell!=null){
   const p=+cell,opts=links[p].filter(i=>!state.solved.includes(i))
   if(!opts.length){msg('Kotak ini sudah terisi.');return}
   focus(opts.includes(idx)&&cursor!==p?idx:opts[(opts.indexOf(idx)+1)%opts.length],p)
   msg('Isi huruf pada kotak berwarna.')
  }
 }
 game={
  sync(next,sound){
   state=next
   if(sound&&state.last){
    if(state.last.hit){msg('Tepat! Lanjutkan ke kata berikutnya.');x.fx('perfect');shift(1)}
    else{
     msg('Belum tepat. Coba lagi.');x.fx('miss')
     if(state.last.index===idx){for(const p of free())delete draft[p];cursor=free()[0]}
    }
   }
   draw()
  },
  key(e){
   if(pending||!all.hidden)return
   if(e.key==='Enter'){e.preventDefault();check()}
   else if(e.key==='Backspace'||e.key==='Delete'){e.preventDefault();type('erase')}
   else if(/^[a-zA-Z]$/.test(e.key)){e.preventDefault();type(e.key.toUpperCase())}
   else if(e.key.startsWith('Arrow')){e.preventDefault();shift(['ArrowLeft','ArrowUp'].includes(e.key)?-1:1)}
  }
 }
 msg('Pilih petunjuk atau ketuk kotak.');draw()
}
export function update({g},sound){game.sync(g,sound)}
export const key=e=>game.key(e)

export function frame({c,ms,remaining,set,$}){
 const sec=Math.max(0,c.up?Math.floor(ms/1000):Math.ceil(remaining/1000))
 set('#direction',c.up?'Waktu':'Sisa waktu')
 set('#clockface',String(Math.floor(sec/60)).padStart(2,'0')+':'+String(sec%60).padStart(2,'0'))
 const clock=$('#clockface')
 if(clock&&clock.classList.contains('hurry')!==(remaining<=5000))clock.classList.toggle('hurry',remaining<=5000)
}

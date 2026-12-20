import { prefs } from '../../../arcade/device.mjs'
import {lobby} from '/arcade/lobby.mjs'
import {assetURLs} from './link.mjs'
import {srtAsk,srtValidate} from './notice.mjs'
const qrSVG=()=>'<b>DEMO</b>'
import {connect,state as S,now,dispatch,asset,lan,esc,timer,toast,reason} from './link.mjs'
import {active,left,elapsed,rankings,scenes,score,inPlace,rack,target} from './engine.mjs'
import {icon,sprite,word,sceneArt} from './art.mjs'
import {fx,muted,toggle,unlock} from './audio.mjs'
import {geometry,imageFor,paint,paintTile,looseAt} from './pieces.mjs'
const $=q=>document.querySelector(q),app=$('#app'),bar=$('#bar'),pop=$('#popup')
let dialog='',chosen=0,lastCount='',lastWarn=0,priorFocus,lastInteraction=Date.now()
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
const limited=!!navigator.connection?.saveData||(navigator.deviceMemory||8)<=2||(navigator.hardwareConcurrency||8)<=2
let slowFrames=false
// Measure rendering load independently of the game clock.
function measureFrames(){
 if(document.hidden||limited||slowFrames||localPerf()!==null)return
 let prev=0,count=0,slow=0
 function frame(t){
  if(document.hidden)return
  if(prev&&t-prev>34)slow++
  prev=t
  if(++count<80)return requestAnimationFrame(frame)
  if(slow>=30){slowFrames=true;applyPerf()}
 }
 requestAnimationFrame(frame)
}
setTimeout(measureFrames,1400)
document.addEventListener('visibilitychange',()=>{if(!document.hidden)setTimeout(measureFrames,350)})

const localPerf=()=>prefs.getItem('srt-jigsaw-perf')
const lite=()=>!!S?.c.perf||(localPerf()==null?(limited||slowFrames):localPerf()==='1')
const motion=()=>S?.c.motion&&!lite()&&!reduce.matches
function applyPerf(){
  document.body.classList.toggle('lite',lite())
 document.body.classList.toggle('still',!motion())
 if(!motion())document.querySelectorAll('.confetti').forEach(n=>n.remove())
}
reduce.addEventListener?.('change',applyPerf)
let offlineReady=false
const installerPage=location.hostname==='127.0.0.1'&&location.port==='3231'
function showCacheInfo(){
 const button=bar.querySelector('[data-a="install"]')
 if(button&&offlineReady)button.title='Pasang aplikasi · Siap offline'
}
let installPrompt,installed=matchMedia('(display-mode: standalone)').matches||navigator.standalone
const webApp=false
if(webApp&&!lan){
 addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e})
 addEventListener('appinstalled',()=>{installed=true;installPrompt=null;if(S)header();toast('Aplikasi berhasil dipasang.')})
 if(isSecureContext&&'serviceWorker' in navigator){
  navigator.serviceWorker.register('/sw.js').then(()=>navigator.serviceWorker.ready).then(()=>{
   offlineReady=!window.EVENT_SERVER
   showCacheInfo()
   if(offlineReady&&installerPage)toast('Game siap dimainkan offline.')
  }).catch(()=>{if(installerPage)toast('Belum siap offline. Muat ulang halaman saat terminal masih aktif.')})
 }
}
async function install(){
 if(installerPage&&!offlineReady){toast('Aset sedang disiapkan. Biarkan terminal terbuka sampai game siap offline.');return}
 if(installPrompt){
  const nativeInstall=installPrompt;installPrompt=null
  try{await nativeInstall.prompt();await nativeInstall.userChoice;return}catch{}
 }
 const instructions=!isSecureContext?'<p>Buka game melalui HTTPS. Di laptop yang menjalankan game, gunakan alamat localhost dari terminal.</p>':
 '<p><b>Chrome atau Edge</b><br>Buka menu browser dan pilih Pasang aplikasi atau Instal halaman sebagai aplikasi.</p><p><b>iPhone atau iPad</b><br>Di Safari, ketuk Bagikan, pilih Tambah ke Layar Utama lalu Tambah.</p><p>Jika menu belum ada, tunggu sampai game selesai dimuat lalu coba lagi di tab browser biasa.</p>'
 show('<h2>Pasang aplikasi</h2>'+instructions+(window.EVENT_SERVER?'<p>Untuk mode acara, server laptop harus tetap aktif.</p>':'')+b('close','Mengerti','primaryGame wide'),'install')
 if(offlineReady)pop.querySelector('h2')?.insertAdjacentHTML('afterend','<small>Game siap dimainkan offline.</small>')
}
function img(key,def){return asset(key)?`<img class="sprite" alt="" src="${asset(key)}">`:sprite(def)}
const b=(act,text,cls='',attrs='')=>`<button data-a="${act}" type="button" class="btn ${cls}" ${attrs}>${text}</button>`
const sq=(act,ico,label)=>b(act,icon(ico),'square',`title="${label}" aria-label="${label}"`)
function header(){
 const pause=['count','peek','play'].includes(S.phase)&&!S.c.operator
 bar.innerHTML=`<a href="/games/jigsaw-puzzle" class="brand" aria-label="Kembali ke detail game"><img data-srt-mark src="/brand/logo.webp" alt=""><img data-srt-words src="/brand/tag.webp" alt="Sumber Rejeki Tech"></a><nav>
 ${!active(S)&&!S.c.kiosk&&!lan&&webApp&&!installed?b('install',icon('download')+'<span>Pasang</span>','install','title="Pasang aplikasi" aria-label="Pasang aplikasi"'):''}
 ${!active(S)&&!S.c.kiosk?b('perf',icon('gauge'),'square','title="Mode performa" aria-label="Mode performa" aria-pressed="'+lite()+'"'):''}
 ${pause?sq('pause','pause','Jeda'):''}${sq('sound',muted?'mute':'sound',muted?'Nyalakan suara':'Matikan suara')}
 ${document.fullscreenEnabled?sq('full',document.fullscreenElement?'small':'full','Layar penuh'):''}
 ${!active(S)&&!S.c.kiosk?'<a class="btn square" id="setupDemo" href="#atur" title="Pengaturan demo" aria-label="Pengaturan demo">'+icon('gear')+'</a>':''}</nav>`
 showCacheInfo()
}
function stars(){
 const points=[[5,34,4],[10,16,6],[7,57,3],[47,19,6],[55,28,3],[69,12,4],[39,75,5],[78,69,3],[52,78,5],[96,56,6],[93,83,4],[8,75,6],[24,10,3],[70,83,6],[60,60,4]]
 $('#stars').innerHTML=points.map(([x,y,size],i)=>`<i style="left:${x}%;top:${y}%;width:${size+2}px;animation-delay:-${i*.39}s"></i>`).join('')
}
function home(){
 const c=S.c,ready=S.phase==='ready',wait=c.operator&&(ready||(!c.askName&&!c.idLimit))
 return lobby('jigsaw-puzzle',S.policy.format.kind,inEnglish(),`<div class="menuBtns">${S.admissionClosed?'<div class="empty-stock">Hadiah sesi ini habis. Silakan hubungi panitia.</div>':wait?`<div class="waiting">${ready?esc(S.g.name)+' · ':''}Menunggu operator…</div>`:b('new',icon('play')+(c.operator?'Masuk Game':'Mulai Main'),'primaryGame mainBtn')}
 <div class="inline">${b('help',icon('help')+'Cara Main')}${b('rankings',icon('trophy')+'Peringkat')}</div></div>`)
}

function show(html,name){
 if(!pop.open)priorFocus=document.activeElement
 dialog=name;lastInteraction=Date.now()
 pop.innerHTML=`<div class="panel">${sq('close','close','Tutup')}${html}</div>`
 if(!pop.open)pop.showModal()
 pop.querySelector('input')?.focus({preventScroll:true})
}
function close(){if(pop.open){pop.close();priorFocus?.focus()}dialog=''}

const picture=l=>esc(sceneArt(l,asset(l.key)))
const levelName=l=>asset(l.key)?l.name:scenes[l.scene]
const prizeTime=l=>S.c.prizes&&l.prize?Math.min(S.c.timer?l.time:Infinity,l.prize):0
function setup(){
 const c=S.c
 chosen=c.first
 show(`<h2>${c.operator?'Daftar Peserta':'Siap Main?'}</h2>
 <form id="join"><p class="mission">Letakkan potongan pada posisi yang tepat sampai seluruh gambar laut lengkap.</p>${c.askName?'<label for="player">Nama contoh</label><input id="player" placeholder="Masukkan nama panggilan" required maxlength="24" autocomplete="off">':''}
 ${c.idLimit?'<label for="ticket">ID contoh, misalnya SRT01</label><input id="ticket" maxlength="25" required autocomplete="off" placeholder="Contoh A012" aria-describedby="idHelp"><small id="idHelp">Maksimal '+c.idLimit+' ronde per ID di sesi ini.</small>':''}
 ${c.operator?'<p>Setelah kamu siap, tunggu operator memilih level dan memulai permainan.</p>':c.choose?`<label>Pilih level</label><div class="levels">${c.levels.map((l,i)=>`<button type="button" class="level" data-a="level" data-n="${i}" aria-pressed="${i===chosen}"><span class="thumbnail" style="background-image:${picture(l)}"></span><span><b>${esc(l.name)}</b><small>${l.cols} × ${l.rows}${c.timer?' · '+timer(l.time):''}</small></span></button>`).join('')}</div>`:''}
 <p id="levelNote"></p>${runFields()}<button class="btn primaryGame wide">${icon('play')}${c.operator?'Saya Siap':'Mulai'}</button></form>`,'setup')
 levelNote()
}
function levelNote(){
 if(S.c.operator)return
 const l=S.c.levels[chosen],target=prizeTime(l)
 $('#levelNote').textContent=levelName(l)+' · '+(l.rows*l.cols)+' keping · '+(S.c.timer?'Waktu '+timer(l.time):'Tanpa batas waktu')+(target?' · Hadiah ≤ '+timer(target)+' dengan maksimal '+S.c.prizeHints+' petunjuk':'')
}
function help(){
 const c=S.c
 show(`<h2>Cara Main</h2><div class="steps">
 <div>${icon('puzzle')}<p>Seret kepingan dari rak ke papan. Kamu juga bisa mengetuk kepingan lalu mengetuk tempatnya. Mulai dari sudut atau tepi.</p></div>
 <div>${icon('layers')}<p>Kepingan yang cocok akan terkunci. Kepingan yang belum pas bisa digeser atau dikembalikan ke rak dengan tombol Rapikan.</p></div>
 <div>${icon('image')}<p>Gunakan panah di rak untuk melihat kepingan lain. ${c.hints?'Petunjuk menandai satu kepingan dan tempatnya dengan warna kuning.':''}</p></div>
 <div>${icon('clock')}<p>Waktu mulai setelah aba-aba dan pratinjau. ${c.timer?'Selesaikan sebelum waktu habis.':'Timer maju tanpa batas.'}</p></div>
 <div>${icon('star')}<p>Skor berkurang ${c.perSec} poin per detik${c.perMiss?', '+c.perMiss+' per salah pasang':''}${c.hints?' dan '+c.penalty+' per petunjuk':''}. Skor terendah 100.</p></div>
 ${c.prizes?`<div>${icon('gift')}<p>Kejar target hadiah di level bertanda hadiah. Gunakan maksimal ${c.prizeHints} petunjuk dan tunjukkan kode ke panitia.</p></div>`:''}</div>
 ${c.prizes?`<div class="tiers"><b>Hadiah berdasarkan skor</b>${c.rewards.filter(r=>r.stock>0).map(r=>'<div><span>'+esc(r.name)+'</span><b>'+r.min+' poin</b></div>').join('')}<small>Menangkan ronde dan penuhi syarat hadiah. Kode terbit selama stok dan kuota tersedia.</small></div>`:''}
 ${b('close','Mengerti','primaryGame wide')}`,'help')
}
const duration=ms=>timer(ms/1000)+','+String(Math.floor(ms%1000/10)).padStart(2,'0')
function ranks(level=S.c.levels[S.c.first].name,screen=false){
 const levels=[...new Set([...S.c.levels.map(l=>l.name),...S.history.filter(r=>r.session===S.session).map(r=>r.level)])]
 if(runSetting(S))return showFormatScores(level,screen)
 const rows=rankings(S,level).slice(0,10)
 const html=`<h2>${icon('trophy')} Peringkat</h2><p>${esc(S.c.event)}</p>
 <select id="rankingLevel" aria-label="Level peringkat" ${screen&&S.c.operator?'disabled':''}>${levels.map(n=>`<option ${n===level?'selected':''}>${esc(n)}</option>`).join('')}</select>
 ${rows.length?`<table><thead><tr><th>#</th><th>Pemain</th><th>Waktu</th><th>Skor</th></tr></thead><tbody>${rows.map((r,i)=>`<tr><td>${i+1}</td><td>${esc(r.name)}</td><td>${duration(r.ms)}</td><td>${r.score}</td></tr>`).join('')}</tbody></table>`:'<p class="empty">Belum ada pemenang di level ini.</p>'}`
 if(screen)app.innerHTML='<section class="panel rank">'+html+(S.c.operator?'':b('home','Beranda','wide'))+'</section>'
 else show(html,'ranking')
}
const metric=(id,title,ico)=>`<div class="metric">${icon(ico)}<div><small>${title}</small><strong id="${id}"></strong></div></div>`
let geo,art,selected=null,press=null,page=0,perPage=6,focus=null,flash=null,loading=false,paintKey='',fitClock
const currentLevel=()=>S.c.levels[S.g.index]
const canPlay=()=>S?.phase==='play'&&!!art&&!(S.g.viewEnd>now())&&!loading&&!pop.open
const liveHint=()=>S.phase==='play'&&S.g.hint!=null&&S.g.hintEnd>now()?S.g.hint:null
const previewing=()=>S.phase==='peek'||(S.phase==='play'&&S.g.viewEnd>now())||S.phase==='result'&&S.g.won
const set=(q,val)=>{const el=$(q);if(el&&el.textContent!==String(val))el.textContent=val}
function board(){
 const {g,c}=S,l=currentLevel()
 endDrag()
 selected=focus=flash=art=null;page=0;paintKey='';loading=true
 geo=geometry(l,g.seed)
 const tools=[c.preview&&b('view',icon('eye')+'Contoh'),c.guides&&b('guides',icon('layers')+'Bayangan'),c.hints&&b('hint',icon('hint')+'Petunjuk <span id="quota"></span>')].filter(Boolean)
 app.innerHTML=`<section class="playArea">
 <div class="playStack">
 <div class="tray"><div id="puzzle">
 <canvas id="ocean" tabindex="0" width="1500" height="1000" role="application" aria-label="Papan jigsaw ${l.cols} kolom ${l.rows} baris. Pilih keping lalu ketuk papan atau gunakan tombol panah dan Enter."></canvas>
 <div id="blanket"></div><span id="loadMsg">Menyiapkan gambar…</span>
 </div></div>
 <div id="rack" role="group" aria-label="Rak kepingan">
 ${sq('backPage','before','Rak sebelumnya')}<div id="loose"></div>${sq('nextPage','after','Rak berikutnya')}
 <span id="rackPage"></span></div></div>
 <div class="dashboard">
 <div class="runner"><span class="playerIcon">${esc(Array.from(g.name)[0].toUpperCase())}</span><div><small>${esc(l.name)} · ${l.cols*l.rows} keping</small><strong>${esc(g.name)}</strong></div></div>
 <div class="statsGame">${metric('time',c.timer?'Sisa waktu':'Waktu','clock')}${metric('score','Skor','star')}${metric('moves','Langkah','puzzle')}${metric('fit','Terpasang','check')}</div>
 <div class="progressTrack"><div id="progressFill"></div></div>
 <div id="tip" aria-live="polite"></div>
 <div class="tools">${tools.join('')}${b('tidy',icon('undo')+'Rapikan','tidy','title="Kembalikan semua kepingan lepas ke rak"')}</div>
 <small id="goal"></small></div></section><div id="idleWarn" hidden></div>`
 layout()
 imageFor(l,asset(l.key)).then(im=>{
  if(S.g?.id!==g.id||!active(S)||!$('#ocean'))return
  art=im;loading=false;$('#loadMsg').hidden=true
  redraw();fillRack();clocks()
 }).catch(e=>{if($('#loadMsg'))$('#loadMsg').textContent=e.message})
}
function layout(){
 const tray=$('.tray')
 if(!tray)return
 const width=Math.min(tray.clientWidth,tray.clientHeight*1.5)
 $('#puzzle').style.width=Math.floor(width)+'px'
 $('#puzzle').style.height=Math.floor(width/1.5)+'px'
 const narrow=matchMedia('(max-aspect-ratio:11/10)').matches
 const count=narrow?(innerWidth>540?10:8):Math.min(8,Math.max(4,Math.floor(($('#rack').clientWidth-104)/Math.max(58,innerHeight*.128))))
 perPage=Math.min(count,S.g.pieces.length)
 if(narrow&&perPage%2)perPage++
 $('#rack').style.setProperty('--count',narrow?perPage/2:perPage)
 if(selected!=null)page=Math.max(0,Math.floor(rack(S.g).indexOf(selected)/perPage))
 fillRack();redraw()
}
function redraw(){
 const canvas=$('#ocean')
 if(!canvas||!art||!S.g?.pieces)return
 paint(canvas,art,geo,S.g,{full:previewing(),hint:liveHint(),selected,focus,flash,hide:press?.drag?press.i:null,lite:lite()})
}
function fillRack(){
 if(!$('#rack')||!art)return
 const g=S.g,free=rack(g),pages=Math.max(1,Math.ceil(free.length/perPage))
 page=Math.min(Math.max(0,page),pages-1)
 const list=free.slice(page*perPage,(page+1)*perPage)
 $('#loose').innerHTML=list.map(i=>`<button class="piece" type="button" data-piece="${i}" aria-label="Kepingan ${g.order.indexOf(i)+1}" aria-pressed="false"><canvas></canvas></button>`).join('')||'<small>Semua keping ada di papan</small>'
 for(const btn of document.querySelectorAll('.piece'))paintTile(btn.firstElementChild,art,geo,+btn.dataset.piece)
 set('#rackPage',pages>1?(page+1)+' / '+pages:'')
 $('#rack').classList.toggle('single',pages===1)
 $('[data-a="backPage"]').disabled=page===0
 $('[data-a="nextPage"]').disabled=page===pages-1
 markSelection()
}
function markSelection(){
 const hint=liveHint()
 for(const el of document.querySelectorAll('.piece')){
  el.classList.toggle('hinted',+el.dataset.piece===hint)
  el.setAttribute('aria-pressed',String(+el.dataset.piece===selected))
 }
}
function choose(i,keyboard=false){
 selected=i;focus=keyboard?0:null
 if(keyboard)$('#ocean').focus({preventScroll:true})
 markSelection();redraw();clocks()
}
function refresh(old){
 const {g,c,phase:p}=S,prev=old?.g
 const first=g.id!==prev?.id||!$('#puzzle')
 if(first){board();fx('shuffle');lastWarn=0}
 if(!first&&old.phase!==p)endDrag()
 if(!first&&p==='play'&&old.phase==='play'){
  if(g.moves!==prev.moves){
   if(inPlace(g)>inPlace(prev)){
    fx('fit')
    flash=g.pieces.findIndex((v,i)=>v===true&&prev.pieces[i]!==true)
    clearTimeout(fitClock);fitClock=setTimeout(()=>{flash=null;redraw()},360)
    if(motion())$('#fit').animate([{transform:'scale(1.3)',color:'#06976a'},{transform:'scale(1)'}],350)
   }else fx('miss')
  }else if(g.stack.length<prev.stack.length)fx('return')
  if(g.hints!==prev.hints){
   fx('hint');selected=g.hint;focus=null
   const n=rack(g).indexOf(g.hint)
   if(n>=0)page=Math.floor(n/perPage)
  }
 }
 if(selected!=null&&g.pieces[selected]===true)selected=focus=null
 set('#moves',g.moves);set('#fit',inPlace(g)+'/'+g.pieces.length)
 $('#progressFill').style.width=inPlace(g)*100/g.pieces.length+'%'
 set('#quota',c.maxHints?'('+(c.maxHints-g.hints)+')':'')
 $('[data-a="guides"]')?.setAttribute('aria-pressed',String(g.guide))
 const l=currentLevel()
 set('#goal',prizeTime(l)?'Hadiah ≤ '+timer(prizeTime(l))+' · Maks. '+c.prizeHints+' petunjuk':levelName(l))
 if(first||old.phase!==p){
  const veil=$('#blanket');veil.className=p
  veil.innerHTML=p==='count'?'<b id="counter"></b>':p==='paused'?`<div><h2>Game Dijeda</h2>${c.operator?'<p>Menunggu operator melanjutkan.</p>':b('resume',icon('play')+'Lanjut','primaryGame wide')+b('confirmRestart','Ulangi ronde','wide')+b('confirmHome','Ke beranda','wide')}</div>`:''
  if(p==='paused')fx('pause');else if(old?.phase==='paused')fx('resume');else if(p==='play')fx('go')
 }
 fillRack();redraw();clocks()
}
function clocks(){
 const {g,c,phase:p}=S,t=now()
 if(p==='result'&&!c.operator&&c.auto)set('#resetTime','Kembali ke beranda dalam '+Math.max(0,Math.ceil((g.end+c.auto*1000-t)/1000))+' detik')
 if(!active(S)||!$('#puzzle'))return
 const at=g.paused??t,rem=left(S,at),n=Math.max(1,Math.ceil((g.until-at)/1000))
 const viewing=previewing(),hint=liveHint()
 const nextKey=[viewing,hint,p,!!art].join('/')
 if(nextKey!==paintKey){
  paintKey=nextKey;redraw();markSelection()
  $('#rack').inert=p!=='play'||viewing||!art
  $('#rack').classList.toggle('waitingRack',p!=='play'||viewing)
 }
 const tip=p==='count'?'Bersiap untuk bermain':p==='peek'?'Ingat gambarnya · '+n:p==='paused'?'Waktu dihentikan':viewing?'Gambar contoh · '+Math.ceil((g.viewEnd-t)/1000):hint!=null?'Pasang keping di bagian kuning':selected!=null?'Ketuk tempat yang cocok':g.stack.length?'Geser keping lepas atau rapikan rak':'Seret keping dari rak ke papan'
 set('#tip',tip);set('#score',score(S,at));set('#time',timer(c.timer?rem:elapsed(S,at)/1000))
 $('#time').classList.toggle('red',c.timer&&rem<=10)
 if(p==='count'){
  set('#counter',n)
  if(lastCount!==g.id+n){lastCount=g.id+n;fx('count')}
 }
 for(const el of document.querySelectorAll('.tools button')){
  const disabled=p!=='play'||viewing||!art||(el.dataset.a==='hint'&&(hint!=null||!!(c.maxHints&&g.hints>=c.maxHints)))||(el.dataset.a==='tidy'&&!g.stack.length)
  if(el.disabled!==disabled)el.disabled=disabled
 }
 if(c.timer&&rem<=5&&p==='play'&&rem>0&&lastWarn!==rem){fx('warn');lastWarn=rem}
 const idle=Math.ceil((g.last+c.idle*1000-t)/1000)
 $('#idleWarn').hidden=!(c.kiosk&&!c.operator&&['play','paused'].includes(p)&&idle<=10)
 if(!$('#idleWarn').hidden)set('#idleWarn','Kembali ke beranda dalam '+Math.max(idle,0)+' detik')
}
function confetti(){
 if(!motion())return
 for(let i=0;i<48;i++){
  const el=document.createElement('i');el.className='confetti'
  el.style.cssText=`left:${Math.random()*100}%;background:${['#ff5845','#ffda60','#53f0b3','#fff','#61caff'][i%5]};animation-duration:${1.6+Math.random()*2}s;animation-delay:${Math.random()*.9}s;`
  document.body.append(el);setTimeout(()=>el.remove(),4700)
 }
}
function result(){
 const {g,c}=S,l=c.levels[g.index],next=g.won&&c.choose&&g.index<c.levels.length-1
 app.innerHTML=`<section class="panel result ${g.code?'ticketed':''}">
 <div class="wonpic" role="img" aria-label="${esc(levelName(l))}" style="background-image:${picture(l)}"></div>
 ${g.won?'<div class="stars" aria-label="'+g.stars+' bintang">'+[1,2,3].map(i=>'<span class="'+(i<=g.stars?'gold':'')+'">'+icon('star')+'</span>').join('')+'</div>':''}
 <h2>${g.won?'Puzzle Selesai!':reason[g.why]}</h2>
 <p>${esc(g.name)} · ${esc(l.name)} · ${inPlace(g)}/${g.pieces.length} keping</p><strong class="big">${g.score} poin</strong>
 <div class="metrics"><div><b>${duration(elapsed(S,now()))}</b>Waktu</div><div><b>${g.moves}</b>Langkah</div><div><b>${g.hints}</b>Petunjuk</div></div>
 ${g.code?`<div class="voucher ${g.claimed?'given':''}">
 ${g.claimed?'':qrSVG()}
 <div><small>${g.claimed?'Hadiah sudah ditukar':'Hadiah kamu'}</small><strong>${esc(g.prize)}</strong><code>${esc(g.code)}</code>
 ${g.claimed?'':'<small>Simulasi tanpa hadiah asli.</small>'}</div></div>`:g.note?'<p class="noPrize">'+esc(g.note)+'</p>':''}
 ${g.won&&l.note?'<p class="levelTip">'+esc(l.note)+'</p>':''}
 ${c.operator?'<small>Menunggu operator untuk ronde berikutnya.</small>':(c.idLimit?'':b('again',next&&!runSetting(S)?'Level Berikutnya':'Main Lagi','wide primaryGame','data-n="'+(next?g.index+1:g.index)+'"'))+'<div class="inline">'+b('home','Beranda')+b('rankings','Peringkat')+'</div><small id="resetTime"></small>'}</section>`
}
let reveal
function render(s,old){
 clearTimeout(reveal)
 if(!active(s))endDrag()
 if(s.phase==='home'&&s.configRev!==old?.configRev)for(const l of s.c.levels)imageFor(l,asset(l.key)).catch(()=>{})
 const changed=s.admissionClosed!==old?.admissionClosed||s.phase!==old?.phase||s.g?.id!==old?.g?.id
 if(changed||s.phase==='home'){
  close();header();applyPerf()
  document.title=s.c.title+' · '+s.c.brand
  $('#scene').style.backgroundImage=asset('bg')?'url("'+asset('bg')+'")':''
  document.body.classList.toggle('playing',active(s)||!!(changed&&s.g?.won&&old?.phase==='play'&&$('#puzzle')&&motion()))
  document.body.classList.toggle('isMenu',['home','ready'].includes(s.phase))
 }
 if(active(s))refresh(old)
 else if(s.phase==='rank')ranks(S.rankLevel,true)
 else if(s.phase==='result'){
  if(!changed)document.body.classList.remove('playing')
  if(changed){fx(s.g.won?'victory':'fail');if(s.g.won)confetti()}
  if(changed&&s.g.won&&old?.phase==='play'&&$('#puzzle')&&motion()){
   const field=$('#puzzle')
   redraw();$('#rack').inert=true
   field.classList.add('viewing','complete')
   set('#tip','Puzzle selesai!');set('#fit',s.g.pieces.length+'/'+s.g.pieces.length);set('#moves',s.g.moves);set('#score',s.g.score)
   $('#progressFill').style.width='100%'
   for(const el of document.querySelectorAll('.tools button'))el.disabled=true
   reveal=setTimeout(()=>{if(S.phase==='result'&&S.g.id===s.g.id){document.body.classList.remove('playing');result();clocks()}},1100)
  }else result()
 }else app.innerHTML=home()
 clocks()
}


function coords(x,y){
 const r=$('#ocean').getBoundingClientRect()
 const l=currentLevel()
 return [(x-r.left)/r.width*l.cols,(y-r.top)/r.height*l.rows]
}
function endDrag(){
 if(press){press.float?.remove();press.el?.classList.remove('lifting');press=null}
}
function place(i,x,y){
 if(!canPlay()||i==null)return
 selected=focus=null
 const l=currentLevel(),id=S.g.id
 if(x>=0&&x<=l.cols&&y>=0&&y<=l.rows){
  dispatch('place',{id,piece:i,x,y})
 }else if(Array.isArray(S.g.pieces[i]))dispatch('return',{id,piece:i})
 markSelection();redraw()
}
function floatAt(e){
 const f=press.float
 f.style.transform='translate3d('+(e.clientX-press.w/2)+'px,'+(e.clientY-press.h/2)+'px,0)'
}
document.addEventListener('pointerdown',e=>{
 unlock()
 if(!canPlay()||!e.isPrimary||e.button!==0||press)return
 const btn=e.target.closest('.piece'),field=e.target.id==='ocean'
 if(!btn&&!field)return
 const [x,y]=coords(e.clientX,e.clientY)
 const loose=field?looseAt($('#ocean'),geo,S.g,x,y):null
 const i=btn?+btn.dataset.piece:loose
 const el=btn||$('#ocean')
 if(i==null&&selected==null)return
 if(i!=null)fx('slide')
 press={x:e.clientX,y:e.clientY,ptr:e.pointerId,id:S.g.id,i,el,btn,drag:false,previous:selected}
 el.setPointerCapture(e.pointerId)
})
document.addEventListener('pointermove',e=>{
 if(!press||press.ptr!==e.pointerId||press.i==null||!canPlay())return
 if(!press.drag){
  if(Math.hypot(e.clientX-press.x,e.clientY-press.y)<6)return
  press.drag=true;selected=press.i;focus=null
  const floating=document.createElement('canvas'),rect=$('#ocean').getBoundingClientRect()
  paintTile(floating,art,geo,press.i)
  const padding=Math.min(geo.w,geo.h)*.255
  press.w=(geo.w+2*padding)*rect.width/1500
  press.h=(geo.h+2*padding)*rect.height/1000
  floating.className='floating';floating.style.width=press.w+'px';floating.style.height=press.h+'px'
  document.body.append(floating);press.float=floating;press.btn?.classList.add('lifting')
  markSelection();redraw()
 }
 floatAt(e)
},{passive:true})
for(const type of ['lostpointercapture','pointercancel'])document.addEventListener(type,e=>{
 if(e.pointerId===press?.ptr){endDrag();redraw()}
})
document.addEventListener('pointerup',e=>{
 if(!press||e.pointerId!==press.ptr)return
 const {i,id,drag,previous,btn}=press;endDrag()
 if(!canPlay()||S.g.id!==id)return
 if(drag){place(i,...coords(e.clientX,e.clientY));return}
 if(!btn&&previous!=null&&previous!==i){place(previous,...coords(e.clientX,e.clientY));return}
 if(i!=null)choose(previous===i&&liveHint()!==i?null:i)
})
document.addEventListener('click',e=>{
 const el=e.target.closest('.piece')
 if(el&&e.detail===0&&canPlay())choose(+el.dataset.piece,true)
})
for(const type of ['input','pointerdown','keydown'])document.addEventListener(type,()=>lastInteraction=Date.now(),{passive:true})
document.addEventListener('keydown',e=>{
 unlock()
 if(!S||pop.open||e.metaKey||e.ctrlKey||e.altKey)return
 if(e.key==='Escape'&&active(S)){
  e.preventDefault()
  if(selected!=null||press){endDrag();choose(null);return}
  if(!S.c.operator)dispatch(S.phase==='paused'?'resume':'pause')
  return
 }
 if(!canPlay()||selected==null)return
 const l=currentLevel()
 if(e.key.startsWith('Arrow')){
  e.preventDefault()
  const delta={ArrowUp:-l.cols,ArrowDown:l.cols,ArrowRight:1,ArrowLeft:-1}[e.key]
  focus=Math.min(S.g.pieces.length-1,Math.max(0,(focus??0)+delta))
  $('#ocean').focus({preventScroll:true});redraw()
 }else if(e.target.id==='ocean'&&(e.key==='Enter'||e.key===' ')&&focus!=null){
  e.preventDefault();place(selected,...target(l,focus))
 }
})
document.addEventListener('submit',e=>{
 if(e.target.id!=='join')return
 e.preventDefault();if(e.target.dataset.pending)return;const name=$('#player')?.value.trim()||''
 if(S.c.askName&&!name){$('#player').value='';srtAsk('Nama belum diisi','Masukkan nama pemain.','Perbaiki','','warn').then(()=>$('#player')?.focus());return}
 e.target.dataset.pending='1'
 dispatch(S.c.operator?'ready':'start',{...entryPlus(),name,ticket:$('#ticket')?.value,index:chosen}).finally(()=>{delete e.target.dataset.pending}).then(ok=>{
  if(!ok&&pop.open){
   let error=$('#joinError')
   if(!error){error=document.createElement('p');error.id='joinError';error.setAttribute('role','alert');$('#join').append(error)}
   error.textContent='Periksa data peserta dan coba lagi.'
  }
 })
})
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-a]')
 if(!el)return
 const a=el.dataset.a,i=+el.dataset.n
 if(a!=='sound')fx('click')
 switch(a){
 case 'install':install();break
 case 'perf':
 if(S.c.perf){toast('Mode performa aktif untuk semua layar. Buka pengaturan demo untuk mengubahnya.');break}
 prefs.setItem('srt-jigsaw-perf',lite()?'0':'1');applyPerf();header()
 toast(lite()?'Mode performa aktif. Efek visual dikurangi.':'Mode performa nonaktif.');break
 case 'full':(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>toast('Layar penuh tidak tersedia.'));break
 case 'sound':toggle();header();fx('click');break
 case 'help':tutor();break
 case 'miniMore':extraRules();break
 case 'rankings':ranks(S.c.levels[S.g?.index??S.c.first].name);break
 case 'new':if(!S.c.idLimit&&!S.c.askName&&!S.c.choose&&!S.c.operator)dispatch('start');else setup();break
 case 'level':chosen=i;document.querySelectorAll('.level').forEach((v,n)=>v.setAttribute('aria-pressed',String(n===i)));levelNote();break
 case 'close':close();break
 case 'nextPage':case 'backPage':
  if(canPlay()){page+=a==='nextPage'?1:-1;selected=focus=null;fillRack();redraw()}break
 case 'tidy':if(canPlay()){selected=focus=null;page=0;dispatch('tidy',{id:S.g.id})}break
 case 'hint':{
 const l=S.c.levels[S.g.index]
 if(prizeTime(l)&&elapsed(S,now())<=prizeTime(l)*1000&&S.g.hints===S.c.prizeHints){
  show('<h2>Gunakan petunjuk?</h2><p>Petunjuk ini akan melewati batas hadiah. Waktu tetap berjalan selama kamu memilih.</p><div class="inline">'+b('close','Batal')+b('useHint','Pakai','primaryGame')+'</div>','hint');break
 }
 dispatch('hint',{id:S.g.id,piece:selected});break
 }
 case 'useHint':close();if(S.phase==='play')dispatch('hint',{id:S.g.id,piece:selected});break
 case 'guides':case 'view':if(S.phase==='play')dispatch(a,{id:S.g.id});break
 case 'confirmHome':case 'confirmRestart':
 show('<h2>'+(a==='confirmHome'?'Kembali ke beranda?':'Ulangi ronde?')+'</h2><p>Progres ronde ini akan hilang.</p><div class="inline">'+b('close','Batal')+b(a==='confirmHome'?'home':'restart','Ya','primaryGame')+'</div>','confirm');break
 case 'again':dispatch('start',{name:S.g.name,index:runSetting(S)&&!S.c.choose?S.c.first:i});break
 case 'pause':case 'resume':case 'restart':case 'home':dispatch(a);break
 }
})
document.addEventListener('change',e=>{if(e.target.id==='rankingLevel')ranks(e.target.value,S.phase==='rank')})
pop.addEventListener('cancel',close)
document.addEventListener('fullscreenchange',header)
window.addEventListener('resize',()=>{layout();requestAnimationFrame(layout)})
window.visualViewport?.addEventListener('resize',layout)
if(matchMedia('(pointer:fine) and (prefers-reduced-motion:no-preference)').matches){
 window.addEventListener('pointermove',e=>{
  if(!document.body.classList.contains('isMenu')||pop.open||!motion())return
  const box=$('.illustration')
  if(!box)return
  box.style.setProperty('--mx',((e.clientX/innerWidth-.5)*20).toFixed(2)+'px')
  box.style.setProperty('--my',((e.clientY/innerHeight-.5)*14).toFixed(2)+'px')
 },{passive:true})
}

// Presentation layer. None of these demo gestures submits a scoring action.
const stageNo=3,lesson=["Cocokkan bentuk dan posisi potongan.", "Pick a piece and place it in its matching slot to complete the ocean scene.", "\u25c6|\u25cf|\u25a0|\u25c7", "03", "Pilih wajik dan tempatnya", "Pick the diamond and its slot"]
let changedAt=Date.now(),slideIndex=0,lastSlide=0,lastSignal=0,pulseBusy=false,lit=false,choice='',tutorFrame=0
const inEnglish=()=> (choice||S?.look?.locale)==='en'
const langText=(id,en)=>inEnglish()?en:id
const stageArt=k=>assetURLs[S?.look?.art?.[k]]||''
const contrast=x=>[1,3,5].reduce((sum,pos,i)=>sum+parseInt(x.slice(pos,pos+2),16)*[.299,.587,.114][i],0)>148?'#0f3044':'white'
const dictionary={
"Masuk Game":"Join game","Mulai Main":"Play","Mulai main":"Play","Mulai Permainan":"Play","Mulai Kuis":"Start quiz","Cara Main":"How to play","Cara main":"How to play","Peringkat":"Leaderboard","Nama pemain":"Player name","Nama peserta":"Participant name","Daftar Pemain":"Register","Siap Main?":"Ready to play?","Siap bermain?":"Ready to play?","ID peserta dari panitia":"Participant ID from staff","ID peserta":"Participant ID","Ketik namamu":"Enter your name","Masukkan namamu":"Enter your name","Contoh A012":"Example A012","Pilih level":"Select level","Pilih Level":"Select level","Mulai":"Start","Mulai ronde":"Start round","Mulai Ronde":"Start round","Kirim ke operator":"Send to operator","Saya Siap":"I'm ready","Operator akan memulai ronde setelah kamu siap.":"The operator will start the round when you are ready.","Kamu Menang!":"You won!","Kamu menang!":"You won!","Selamat!":"Congratulations!","Belum berhasil":"Try again","Belum Berhasil":"Try again","Kesempatan Habis":"No attempts left","Target Belum Tercapai":"Target not reached","Waktu habis":"Time is up","Hadiah kamu":"Your prize","Hadiah sudah ditukar":"Prize collected","Simulasi tanpa hadiah asli.":"Take a photo of this QR or code and show it to staff to claim your prize.","Menunggu operator untuk ronde berikutnya.":"Waiting for the next round.","Main lagi":"Play again","Main Lagi":"Play again","Level Berikutnya":"Next level","Beranda":"Home","Pemain":"Player","Hasil":"Result","Waktu":"Time","Skor":"Score","Target belum tercapai":"Target not reached","Sudah ditukar":"Collected","Hadiah":"Prize","Tidak ada hadiah":"No prize","Belum ada pemenang di level ini.":"No winners at this level yet.","Tutup":"Close","Lanjutkan":"Resume","Jeda":"Pause","Dijeda":"Paused","Game Dijeda":"Game paused","Permainan dijeda":"Game paused","Menunggu operator melanjutkan permainan.":"Waiting for the operator to resume.","Menunggu operator melanjutkan.":"Waiting for the operator to resume.","Mengerti":"Got it","Batal":"Cancel","Ya":"Yes","Ulangi":"Retry","Ulangi ronde?":"Restart this round?","Kembali ke beranda?":"Return home?","Progres ronde ini akan hilang.":"This will end your current progress.","Layar penuh":"Full screen","Mode performa":"Performance mode","Matikan suara":"Mute","Nyalakan suara":"Enable sound","Pengaturan demo":"Admin panel","Pasang":"Install","Waktu habis sebelum menekan STOP":"Time ran out before STOP","Tepat sekali!":"Right on time!","Terlambat":"Too late","Terlalu cepat":"Too early","Hitung dalam hati":"Count in your head","Tepat":"Correct","Petunjuk":"Hints","Langkah":"Moves","Kesalahan":"Mistakes","Pasangan":"Pairs","Lihat gambar":"Show picture","Nomor":"Numbers","Acak":"Shuffle","Susun":"Arrange","Keping":"Pieces","Putar":"Spin","PUTAR":"SPIN","Pilih":"Select","Periksa":"Check","Kirim":"Submit","Hapus":"Delete","Arah":"Direction","Mendatar":"Across","Menurun":"Down","Terisi":"Filled","Ditemukan":"Found","Geser di peta atau gunakan panah":"Swipe or use the arrows","Madu ditemukan":"Honey found","Atas":"Up","Bawah":"Down","Kiri":"Left","Kanan":"Right","Benar!":"Correct!","Coba lagi":"Try again","Bermain":"Playing","Selesai":"Done","Batas bermain ID ini sudah tercapai di sesi ini.":"This participant has reached the session limit.","Jadwal bermain belum dimulai.":"The booth is not open yet.","Jadwal bermain telah selesai.":"The booth is closed.","Stok atau kuota sesi habis. Silakan hubungi panitia.":"No prizes left. Please contact event staff.","Booth dihentikan sementara oleh panitia.":"The booth is temporarily on hold.","Skor belum mencapai ambang hadiah.":"The score did not reach the prize threshold.","Kuota hadiah sesi ini sudah penuh.":"The session prize quota has been reached.","Stok hadiah untuk skor ini sudah habis.":"There are no more prizes for this score.","Periksa isian":"Check your entry","Perbaiki":"Edit","Nama pemain wajib diisi.":"Enter your name.","ID peserta dari panitia wajib diisi.":"Enter your participant ID.","Menyambungkan kembali ke server…":"Reconnecting to server…","Kembali":"Back","ID belum terdaftar untuk permainan ini. Hubungi panitia.":"Participant ID not registered. Ask the staff for help.","Nama dan ID tidak sesuai daftar. Minta bantuan panitia.":"The name and ID do not match the roster. Ask staff for help."
}

const translateLine=str=>{
 const v=str.trim()
 if(!v||v.length>360||!/[a-z]/i.test(v)||v===S?.g?.name||v===S?.c?.brand||v===S?.c?.title||v===S?.c?.event||v===S?.g?.prize||S?.c?.levels.some(l=>l.name===v))return str
 if(Object.hasOwn(dictionary,v))return str.replace(v,dictionary[v])
 return str.replace(/Siap, (.+)\?/g,'Ready, $1?').replace(/Menunggu operator…/g,'Waiting for the operator…').replace(/Kembali dalam/g,'Returning in').replace(/\bdetik\b/gi,'seconds').replace(/\bpoin\b/gi,'points').replace(/\blangkah\b/gi,'steps').replace(/\bkartu\b/gi,'cards').replace(/\bpasangan\b/gi,'pairs').replace(/\bpetunjuk\b/gi,'hints').replace(/\bsoal\b/gi,'questions').replace(/\bSkor\b/g,'Score').replace(/\bSelisih\b/g,'Difference').replace(/\bSisa waktu\b/gi,'Time left').replace(/\bterisi\b/gi,'filled').replace(/\bKata\b/g,'Words').replace(/\bBenar\b/g,'Correct').replace(/\bSalah\b/g,'Incorrect').replace(/\bGol\b/g,'Goals').replace(/\bBola\b/g,'Balls').replace(/\bSisa\b/g,'Left').replace(/\bWaktu\b/g,'Time')
}
function localizeStage(el){
 if(!inEnglish()||!el||!el.isConnected)return
 if(el.nodeType===3){
  if(!el.parentElement?.closest('svg,style,script,code,textarea,.no-i18n,.letter,[data-cell],[data-word],.question,#question,.clue,.answerText')){
   const next=translateLine(el.data);if(next!==el.data)el.data=next
  }
  return
 }
 if(el.nodeType!==1||el.closest('svg,style,script,code,textarea,.no-i18n'))return
 if(el.classList.contains('mission')){if(el.textContent!==lesson[1])el.textContent=lesson[1];return}
 for(const attr of ['placeholder','aria-label','title'])if(el.hasAttribute(attr)){
  const value=el.getAttribute(attr),next=translateLine(value);if(next!==value)el.setAttribute(attr,next)
 }
 for(const ch of [...el.childNodes])localizeStage(ch)
}
function stageSound(up=true){
 if(muted||document.hidden||!window.AudioContext)return
 try{
  const ac=stageSound.ctx??=new AudioContext()
  if(ac.state==='suspended')ac.resume().catch(()=>{})
  for(const [i,f] of (up?[523,659,784]:[392,330]).entries()){
   const o=ac.createOscillator(),gain=ac.createGain(),t=ac.currentTime+i*.08
   o.type='sine';o.frequency.value=f;gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime((S.c.effects||0)*.00065,t+.012);gain.gain.exponentialRampToValueAtTime(.00001,t+.23)
   o.connect(gain).connect(ac.destination);o.start(t);o.stop(t+.25)
  }
 }catch{}
}
function tutor(){
 cancelAnimationFrame(tutorFrame)
 const [id,en,keys,seq,task,taskEn]=lesson
 const cols=keys.split('|')
 let step=0,start=0,done=false
 const practice=`<div id="miniLab" class="lab${stageNo}"><strong>${esc(inEnglish()?taskEn:task)}</strong><div id="miniMeter" class="miniMeter"></div>
 <div class="miniRow">${cols.map((x,i)=>`<button type="button" data-mini="${i}">${esc(x==='PUTAR'?langText(x,'SPIN'):x)}</button>`).join('')}</div>
 <div id="miniHint" role="status">${langText('Simulasi tanpa skor atau hadiah','Practice without scores or prizes')}</div></div>`
 show(`<h2>${langText('Cara bermain','How to play')}</h2><p>${esc(inEnglish()?en:id)}</p>${practice}
 <div class="inline">${b('miniMore',langText('Aturan','Rules'))}${b('close',langText('Mengerti','Got it'),'primaryGame')}</div>`,'tutor')
 const mini=$('#miniLab'),msg=$('#miniHint'),meter=$('#miniMeter')
 const buttons=[...mini.querySelectorAll('[data-mini]')]
 function pointer(){
  buttons.forEach((el,i)=>el.classList.toggle('cue',!done&&+seq[step]===i))
 }
 function reset(){
  step=0;start=0;done=false
  buttons.forEach(x=>{x.disabled=false;x.classList.remove('picked')})
  if(stageNo===8){buttons[0].textContent=langText('MULAI','START');meter.textContent='0.00 s'}
  if(stageNo===14)meter.textContent='✦'
  if(stageNo===4)meter.textContent='▰'
  if(stageNo===17)meter.textContent='●  ─  ┐'
  pointer()
 }
 reset()
 const tickMini=()=>{
  if(!mini.isConnected||!pop.open||!start)return
  meter.textContent=((performance.now()-start)/1000).toFixed(2)+' s'
  tutorFrame=requestAnimationFrame(tickMini)
 }
 mini.onclick=e=>{
  const x=e.target.closest('button');if(!x)return
  if(done){reset();msg.textContent=langText('Coba lagi','Try again');return}
  let right=Number(x.dataset.mini)===Number(seq[step])
  if(stageNo===8){
   if(!start){start=performance.now();x.textContent='STOP';tickMini();return}
   const d=(performance.now()-start)/1000;right=Math.abs(2-d)<=.5;meter.textContent=d.toFixed(2)+' s';start=0;cancelAnimationFrame(tutorFrame)
  }
  if(!right){stageSound(false);msg.textContent=langText('Coba lagi. Ikuti petunjuk di atas.','Try again. Follow the hint above.');if(stageNo===8)x.textContent=langText('MULAI','START');return}
  x.classList.add('picked');step++;fx('click')
  if(stageNo===2){x.textContent='□';buttons[3].textContent='3'}
  if(stageNo===4||stageNo===5||stageNo===7)meter.textContent='↓'
  if(stageNo===17)meter.textContent=step===1?'─ ─ ●':'─ ─ ┐   ✓'
  if(stageNo===14&&motion())meter.animate([{transform:'rotate(0)'},{transform:'rotate(1080deg)'}],{duration:1150,easing:'ease-out'})
  if(step>=seq.length){
   done=true;msg.textContent=langText('Berhasil! Ketuk lagi untuk mengulang.','Nice! Tap again to practise.')
   stageSound();if(stageNo===2){x.textContent='3';buttons[3].textContent='□'}
  }else msg.textContent=langText('Lanjutkan…','Keep going…')
  pointer()
 }
 mini.onpointermove=e=>{
  if(stageNo!==4)return
  const r=mini.getBoundingClientRect()
  meter.style.transform='translateX('+Math.max(-r.width*.35,Math.min(r.width*.35,e.clientX-r.left-r.width*.5))+'px)'
 }
}
function extraRules(){
 if(!inEnglish()){help();return}
 const c=S.c
 show(`<h2>Rules</h2><p>${esc(lesson[1])}</p><p>${c.operator?'Enter your details and wait for the operator to start.':'Choose a level if available, then start playing.'}</p>
 ${c.prizes&&!S.policy.training?'<p>Prizes depend on the winning rules, remaining stock and quota. Save a photo of your QR and show it to the staff with your participant ID.</p>':''}
 <div class="prizeList">${c.prizes&&!S.policy.training?c.rewards.map(r=>'<div>'+esc(r.name)+' <b>'+(stageNo===14?'Wheel segment':r.min+' points')+'</b></div>').join(''):''}</div>${b('close','Got it','primaryGame wide')}`,'help')
}
const attract=document.createElement('dialog')
attract.id='showtime';attract.setAttribute('aria-label','Promosi acara')
document.body.append(attract)
function wakeStage(){
 changedAt=Date.now()
 if(attract.open){attract.close();attract.replaceChildren();unlock()}
}
attract.addEventListener('click',wakeStage)
attract.addEventListener('cancel',()=>{changedAt=Date.now()})
function promoSlideSRT(nowMs){
 const v=S.look,slots=v.sponsors.map((name,i)=>({name,img:stageArt('sponsor'+i)})).filter(d=>d.name||d.img)
 const current=slots[slideIndex%Math.max(1,slots.length)]
 const banner=stageArt('banner'),image=current?.img
 attract.innerHTML=`<div class="stageCard">
 <div class="stagePic" ${banner?'style="background-image:url('+banner+')"':''}>${banner?'':'<div class="mascot" '+(asset('mascot')?'style="background-image:url('+asset('mascot')+')"':'')+'></div>'}</div>
 <div class="stageWords"><div class="stageName">${esc(S.c.brand)}</div>
 <h2>${esc(v.welcome||S.c.title)}</h2><p>${esc(v.promo||S.c.event)}</p>
 ${current?`<div class="stageSponsor">${image?'<img alt="" src="'+image+'">':''}<strong>${esc(current.name)}</strong></div>`:''}
 <button type="button">${langText('Sentuh untuk bermain','Tap to play')}</button></div></div>`
 lastSlide=nowMs;slideIndex++
 if(!attract.open)attract.showModal()
}
const stageFlag=document.createElement('div');stageFlag.id='stageFlag';document.body.append(stageFlag)
const stopStage=document.createElement('div');stopStage.id='stopStage';stopStage.hidden=true;stopStage.setAttribute('role','status');document.body.append(stopStage)
function applyBrand(s){
 const v=s.look,root=document.documentElement
 root.style.setProperty('--event-color',v.accent);root.style.setProperty('--event-ink',contrast(v.accent))
 root.lang=inEnglish()?'en':'id'
 document.body.classList.toggle('customAccent',v.accent!=='#007961')
 document.body.classList.toggle('rehearsal',s.policy.training)
 stopStage.hidden=!s.halted
 if(s.halted){
  if(pop.open)close()
  wakeStage()
  stopStage.innerHTML='<div><strong>'+langText('Permainan dihentikan sementara','Game temporarily on hold')+'</strong><p>'+langText('Tunggu arahan panitia.','Please wait for the event staff.')+'</p></div>'
 }
 stageFlag.textContent=s.policy.training?langText('LATIHAN · TANPA HADIAH','PRACTICE · NO PRIZES'):s.autoHold?langText('Jeda pelindung','Connection pause'):''
 stageFlag.hidden=!stageFlag.textContent
}
function decorateResult(){
 const panel=app.querySelector('.result,.ticketed')
 if(!panel||!S?.g||S.phase!=='result')return
 const g=S.g,v=S.look,head=panel.querySelector('h2')
 const title=g.won?v.victory:v.lost
 if(head&&title&&head.textContent!==title){head.textContent=title;head.classList.add('no-i18n')}
 panel.classList.toggle('eventWin',!!g.won);panel.classList.toggle('eventLoss',!g.won)
 const ticket=panel.querySelector('.coupon,.voucher')
 if(!ticket)return
 if(g.cancelledAt||g.voucherState==='Dibatalkan'||!g.claimed&&g.expiresAt&&now()>=g.expiresAt){
  const m=g.cancelledAt?langText('Kode dibatalkan','Voucher cancelled'):langText('Masa berlaku QR berakhir','QR expired')
  if(ticket.textContent!==m)ticket.textContent=m
  return
 }
 if(ticket.dataset.enhanced)return
 ticket.dataset.enhanced='1'
 if(g.verify&&!g.claimed){
  const line=ticket.querySelector('code')?.nextElementSibling
  if(line)line.textContent=langText('Foto QR ini. Tunjukkan foto dan tiket ber-ID ke panitia.','Photograph this QR. Show your photo and participant ID to staff.')
 }
 const label=ticket.querySelector('strong'),picture=stageArt('gift'+g.rewardId)
 if(label&&picture){const image=document.createElement('img');image.src=picture;image.alt='';image.className='presentPic';label.before(image)}
 if(!g.claimed&&g.expiresAt){
  const t=document.createElement('small');t.className='expLabel';t.textContent=langText('Berlaku hingga ','Valid until ')+new Date(g.expiresAt).toLocaleString(inEnglish()?'en-GB':'id-ID',{timeZone:'Asia/Jakarta',day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit',second:'2-digit'})+' WIB'
  ;(ticket.querySelector('code')?.parentElement||ticket).append(t)
 }
}
function menuStamp(){
 const menu=app.querySelector('.menu')
 if(!menu)return
 const closed=menu.querySelector('.empty-stock')
 if(closed)closed.textContent=inEnglish()?translateLine(S.closedReason):S.closedReason
 const wait=menu.querySelector('.waiting')
 if(wait){
  wait.dataset.base??=wait.textContent
  wait.textContent=wait.dataset.base+(S.queueSize?' · '+S.queueSize+langText(' mengantre',' waiting'):'')
 }
 const welcome=S.look.welcome
 if(welcome){
  const host=menu.querySelector('.eyebrow,.welcomeText')
  if(host){host.textContent=welcome;host.classList.add('welcomeText')}
  else{const line=document.createElement('div');line.className='welcomeText';line.textContent=welcome;menu.querySelector('.console')?.prepend(line)}
 }
 if(!menu.querySelector('#languageButton')){
  const button=document.createElement('button')
  button.id='languageButton';button.type='button';button.textContent=inEnglish()?'ID':'EN'
  button.setAttribute('aria-label',langText('Switch to English','Ganti ke Indonesia'))
  button.onclick=()=>{choice=inEnglish()?'id':'en';render(S,null);applyBrand(S);menuStamp();runDecor();localizeStage(app);wakeStage()}
  menu.append(button)
 }
}
const fitting=new ResizeObserver(()=>{if(S?.g&&active(S))layout()})
function observeField(){
 fitting.disconnect()
 const field=$('.tray')
 if(field)fitting.observe(field)
}
function eventRender(s,old){
 const viewChanged=!old||s.phase!==old.phase||s.rankLevel!==old.rankLevel||s.configRev!==old.configRev||s.halted!==old.halted||s.g?.id!==old?.g?.id||s.closedReason!==old.closedReason
 if(viewChanged){if(s.look.locale!==old?.look?.locale)choice='';wakeStage();applyBrand(s)}
 if(old&&!viewChanged&&s.g?.claimed===old.g?.claimed&&s.g?.cancelledAt===old.g?.cancelledAt&&s.queueSize===old.queueSize&&s.logRev===old.logRev&&(!active(s)||s.pulse!==old.pulse&&s.lastPlay===old.lastPlay))return
 render(s,viewChanged&&s.phase==='home'?undefined:old)
 if(viewChanged)observeField()
 if(s.phase==='home'||s.phase==='ready')menuStamp()
 if(s.phase==='result')decorateResult()
 runDecor()
 if(viewChanged&&s.phase==='play'){stageSound();lit=true}
 if(viewChanged&&s.phase==='result'&&!s.g.won)stageSound(false)
 if(viewChanged&&s.phase==='result'&&s.g.won&&s.g.code)setTimeout(()=>{if(S?.phase==='result')stageSound(true)},520)
 if(viewChanged&&['play','count','peek'].includes(s.phase))setTimeout(pingStage,30)
 localizeStage(app);localizeStage(bar)
}
async function pingStage(){
 if(!S||pulseBusy||document.hidden||document.body.classList.contains('disconnected')||S.halted)return
 pulseBusy=true;lastSignal=Date.now()
 try{await dispatch('pulse',{id:S.g?.id,width:innerWidth,height:innerHeight,sound:!muted&&navigator.userActivation?.hasBeenActive,lite:lite()})}
 finally{pulseBusy=false}
}
for(const ev of ['pointerdown','keydown'])document.addEventListener(ev,e=>{
 if(attract.open){if(ev==='keydown'){e.preventDefault();wakeStage();e.stopImmediatePropagation()}return}
 changedAt=Date.now()
 if(S?.halted&&e.key!=='Escape'){e.preventDefault();e.stopImmediatePropagation()}
},true)
document.addEventListener('visibilitychange',()=>{if(!document.hidden){wakeStage();setTimeout(pingStage,300)}})
new MutationObserver(records=>{
 if(!S)return
 for(const r of records){
  if(r.target.id==='counter'&&motion()&&r.target.animate)r.target.animate([{opacity:.55,scale:'.76'},{opacity:1,scale:'1.07'},{opacity:1,scale:'1'}],{duration:320})
  for(const el of r.addedNodes)if(inEnglish())localizeStage(el)
  if(r.target===app&&S.phase==='result')decorateResult()
 }
}).observe(document.body,{subtree:true,childList:true})
setInterval(()=>{
 if(!S||document.hidden)return
 const ms=Date.now()
 if(ms-lastSignal>(active(S)?2600:11000))pingStage()
 if(S.phase==='result')decorateResult()
 if(S.phase!=='home'||S.halted||pop.open||S.admissionClosed||!S.look.attract){if(attract.open)wakeStage();return}
 if(ms-changedAt>S.look.attract*1000&&(!attract.open||ms-lastSlide>5000))promoSlideSRT(ms)
},450)

stars();connect(eventRender).catch(e=>toast(e.message));function tick(){if(S?.g)clocks();if(S?.c.kiosk&&pop.open&&!active(S)&&Date.now()-lastInteraction>S.c.idle*1000)close();setTimeout(tick,document.body.classList.contains('lite')?250:120)}tick()


import {formats as runLabels,canShowBoard as showScores,currentFormat as runSetting} from './engine.mjs'
function runInstructions(){
 const f=runSetting(S)
 if(S.policy.training)return 'Latihan · Tidak ada hadiah, peringkat, atau pemakaian jatah.'
 if(!f)return ''
 return ({
  competition:'Skor terbaik per ID masuk peringkat, termasuk ronde yang selesai di bawah target.',
  registration:'Nama panggilan dan ID digunakan panitia untuk mencatat hasil permainan.',
  challenge:f.target?'Selesaikan permainan dan raih minimal '+f.target+' poin.':'Penuhi target level untuk menuntaskan tantangan.',
  stage:'Daftar, lalu tunggu aba-aba operator untuk mulai.',
  team:'Bermain bergantian. Skor terbaik dari '+f.slots+' anggota berbeda dijumlahkan per tim.',
  mission:'Gunakan ID yang sama di setiap booth. Menang untuk mendapat satu stempel di sini.',
  redeem:'Menang untuk mendapat QR jika stok, kuota, dan syarat hadiah terpenuhi.'
 })[f.kind]||''
}
function runFields(){
 const f=runSetting(S)
 if(!f)return ''
 const text='<p class="fx-message">'+esc(runInstructions())+(stageNo===14&&f.kind!=='redeem'?' Hasil roda bersifat acak dan tidak menerbitkan voucher.':'')+'</p>'
 if(S.policy.training)return text
 if(f.kind==='team')return text+'<label for="fxTeam">Tim kamu</label><select id="fxTeam" name="team" required><option value="">Pilih tim</option>'+f.teams.map(x=>'<option>'+esc(x)+'</option>').join('')+'</select>'
 if(f.kind!=='registration')return text
 return text+`<label class="fx-tick"><input type="checkbox" id="fxConsent" required><span>Saya setuju ${esc(f.issuer||S.c.brand)} mencatat ID, nama panggilan, dan hasil untuk kegiatan ini.</span></label>
 ${f.contact?`<label class="fx-tick"><input type="checkbox" id="fxPromo"><span>Opsional · Saya setuju dihubungi ${esc(f.issuer)} melalui WhatsApp untuk promosi. Saya tetap bisa bermain tanpa memilih ini.</span></label>
 <div id="fxPhoneGroup" hidden><label for="fxPhone">Nomor WhatsApp</label><input type="tel" id="fxPhone" maxlength="20" placeholder="08…" autocomplete="off" disabled></div>`:''}`
}
document.addEventListener('change',e=>{
 if(e.target.id!=='fxPromo')return
 const on=e.target.checked,phone=$('#fxPhone')
 $('#fxPhoneGroup').hidden=!on;phone.disabled=!on;phone.required=on
 if(on)phone.focus();else phone.value=''
})
function entryPlus(){
 return {team:$('#fxTeam')?.value,accepted:!!$('#fxConsent')?.checked,marketing:!!$('#fxPromo')?.checked,phone:$('#fxPromo')?.checked?$('#fxPhone')?.value:''}
}
function runDecor(){
 const f=runSetting(S),p=app.querySelector('.result')
 if(!showScores(S))app.querySelectorAll('[data-a="rankings"]').forEach(el=>el.remove())
 if(!f)return
 const line=app.querySelector('.menu .eyebrow,.menu .welcomeText')
 if(line&&!line.querySelector('.fx-tag')){
  const tag=document.createElement('span');tag.className='fx-tag';tag.textContent=' · '+(S.policy.training?'Latihan':runLabels[f.kind]);line.append(tag)
 }
 if(!p||p.querySelector('.fx-result')||S.policy.training)return
 const g=S.g
 const txt=({team:'Tim '+g.team+' · '+f.slots+' anggota terbaik dihitung',mission:g.won?(g.stamp?'Stempel berhasil dicatat':'Stempel sudah tercatat')+' · '+f.route:'Belum mendapat stempel',
 registration:'Terima kasih sudah berpartisipasi.',challenge:g.won?'Tantangan tuntas!':'Tantangan belum tuntas'+(f.target?' · Minimum '+f.target+' poin':''),
 competition:'Skor terbaik per ID masuk peringkat.'})[f.kind]
 if(txt&&['win','timeout','goal','limit'].includes(g.why)){
  const info=document.createElement('p');info.className='fx-result';info.textContent=txt
  p.querySelector('h2')?.after(info)
 }
}
function showFormatScores(level,screen){
 const f=runSetting(S),rows=rankings(S,level).slice(0,10),team=f.kind==='team'
 let html='<h2>Peringkat '+(team?'tim':'')+'</h2><p>'+esc(S.c.event)+' · Sesi '+S.session+'</p><select id="rankingLevel" aria-label="Level peringkat" '+(S.c.operator&&screen?'disabled':'')+'>'+S.c.levels.map(l=>'<option '+(l.name===level?'selected':'')+'>'+esc(l.name)+'</option>').join('')+'</select>'
 html+=rows.length?'<table><thead><tr><th>#</th><th>'+(team?'Tim':'Pemain')+'</th><th>Poin</th></tr></thead><tbody>'+rows.map((r,i)=>'<tr><td>'+(team&&r.count<r.slots?'–':i+1)+'</td><td>'+esc(r.name)+(team?' · '+r.count+'/'+r.slots:'')+'</td><td>'+r.score+'</td></tr>').join('')+'</tbody></table>':'<p>Belum ada hasil di level ini.</p>'
 if(team)html+='<p>Tim yang belum lengkap tidak mendapat nomor peringkat.</p>'
 if(screen)app.innerHTML='<section class="panel rank">'+html+(S.c.operator?'':b('home','Beranda','wide'))+'</section>'
 else show(html,'ranking')
}

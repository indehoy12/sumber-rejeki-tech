import { prefs } from '../../../arcade/device.mjs'
import {lobby} from '/arcade/lobby.mjs'
import {assetURLs} from './link.mjs'
import {srtAsk,srtValidate} from './notice.mjs'
const qrSVG=()=>'<b>DEMO</b>'
import {connect,state as S,now,dispatch,asset,esc,timer,toast,reason} from './link.mjs'
import {active,left,elapsed,rankings,labels} from './engine.mjs'
import {icon,sprite,word} from './art.mjs'
import {fx,muted,toggle,unlock} from './audio.mjs'
const $=q=>document.querySelector(q),app=$('#app'),bar=$('#bar'),pop=$('#popup')
let dialog='',chosen=0,lastCount='',lastWarn=0,priorFocus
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

const localPerf=()=>prefs.getItem('srt-perf')
const lite=()=>!!S?.c.perf||(localPerf()==null?(limited||slowFrames):localPerf()==='1')
const motion=()=>S?.c.motion&&!lite()&&!reduce.matches
function applyPerf(){
 document.body.classList.toggle('lite',lite())
 document.body.classList.toggle('still',!motion())
 if(!motion())document.querySelectorAll('.confetti,.burst').forEach(n=>n.remove())
}
reduce.addEventListener?.('change',applyPerf)
let offlineReady=false
const installerPage=location.hostname==='127.0.0.1'&&location.port==='3211'
function showCacheInfo(){
 const button=bar.querySelector('[data-a="install"]')
 if(button&&offlineReady)button.title='Pasang aplikasi · Siap offline'
}
let installPrompt,installed=matchMedia('(display-mode: standalone)').matches||navigator.standalone
const webApp=false
if(webApp){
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
 bar.innerHTML=`<a href="/games/memory-match" class="brand" aria-label="Kembali ke detail game"><img data-srt-mark src="/brand/logo.webp" alt=""><img data-srt-words src="/brand/tag.webp" alt="Sumber Rejeki Tech"></a><nav>
 ${!active(S)&&webApp&&!installed?b('install',icon('download')+'<span>Pasang</span>','install','title="Pasang aplikasi" aria-label="Pasang aplikasi"'):''}
 ${!active(S)?b('perf',icon('gauge'),'square','title="Mode performa" aria-label="Mode performa" aria-pressed="'+lite()+'"'):''}
 ${pause?sq('pause','pause','Jeda'):''}${sq('sound',muted?'mute':'sound',muted?'Nyalakan suara':'Matikan suara')}
 ${document.fullscreenEnabled?sq('full',document.fullscreenElement?'small':'full','Layar penuh'):''}
 ${!active(S)&&!S.c.kiosk?'<a class="btn square" id="setupDemo" href="#atur" title="Pengaturan demo" aria-label="Pengaturan demo">'+icon('gear')+'</a>':''}</nav>`
 showCacheInfo()
}
function stars(){
 const points=[[5,34,4],[10,16,6],[7,57,3],[47,19,6],[55,28,3],[69,12,4],[39,75,5],[78,69,3],[52,78,5],[96,56,6],[93,83,4],[8,75,6],[24,10,3],[70,83,6],[60,60,4]]
 $('#stars').innerHTML=points.map(([x,y,size],i)=>`<i style="left:${x}%;top:${y}%;width:${size}px;animation-delay:-${i*.39}s"></i>`).join('')
}
function home(){
 const c=S.c,ready=S.phase==='ready',wait=c.operator&&(ready||(!c.askName&&!c.idLimit))
 return lobby('memory-match',S.policy.format.kind,inEnglish(),`<div class="menuBtns">${S.admissionClosed?'<div class="empty-stock">Hadiah sesi ini habis. Silakan hubungi panitia.</div>':wait?`<div class="waiting">${ready?esc(S.g.name)+' · ':''}Menunggu operator…</div>`:b('new',icon('play')+(c.operator?'Masuk Game':'Mulai Main'),'primaryGame mainBtn')}
 <div class="inline">${b('help',icon('help')+'Cara Main')}${b('rankings',icon('trophy')+'Peringkat')}</div></div>`)
}

function show(html,name){
 if(!pop.open)priorFocus=document.activeElement
 dialog=name
 pop.innerHTML=`<div class="panel">${sq('close','close','Tutup')}${html}</div>`
 if(!pop.open)pop.showModal()
 pop.querySelector('input')?.focus({preventScroll:true})
}
function close(){if(pop.open){pop.close();priorFocus?.focus()}dialog=''}
function setup(){
 const c=S.c
 chosen=c.first
 show(`<h2>${c.operator?'Daftar Pemain':'Siap Main?'}</h2><form id="join"><p class="mission">Buka dua kartu setiap giliran. Temukan semua pasangan hewan dan raih target skor.</p>
 ${c.askName?'<label for="player">Nama contoh</label><input id="player" placeholder="Masukkan namamu" required maxlength="24" autocomplete="off">':''}
 ${c.idLimit?'<label for="ticket">ID contoh, misalnya SRT01</label><input id="ticket" maxlength="25" required autocomplete="off" placeholder="Contoh A012" aria-describedby="idHelp"><small id="idHelp">Maksimal '+c.idLimit+' ronde per ID di sesi ini.</small>':''}
 ${c.operator?'<p>Operator akan memulai ronde setelah kamu siap.</p>':c.choose?`<label>Pilih level</label><div class="levels">${c.levels.map((l,i)=>`<button type="button" class="level" data-a="level" data-n="${i}" aria-pressed="${i===chosen}"><span class="difficulty">${[1,2,3,4].map(n=>`<i class="${n<=Math.min(i+1,4)?'lit':''}"></i>`).join('')}</span><b>${esc(l.name)}</b><small>${l.pairs*2} kartu · ${c.timer?timer(l.time):'Tanpa batas'}</small></button>`).join('')}</div>`:`<p>${esc(c.levels[chosen].name)} · ${c.levels[chosen].pairs*2} kartu ${c.timer?'· '+timer(c.levels[chosen].time):''}</p>`}
 ${runFields()}<button class="btn primaryGame wide">${icon('play')}${c.operator?'Saya Siap':'Mulai'}</button></form>`,'setup')
}
function help(){
 const c=S.c
 show(`<h2>Cara Main</h2><div class="steps">
 <div>${sprite(0)}<p>${c.peek?'Hafalkan posisi kartu selama '+c.peek+' detik. ':''}Buka dua kartu untuk mencari gambar yang sama.</p></div>
 <div>${sprite(3)}<p>Pasangan cocok mendapat <b>${c.points} poin</b>. ${c.penalty?'Jika salah, skor berkurang '+c.penalty+' poin.':'Tidak ada pengurangan poin.'}</p></div>
 ${c.comboStep?`<div>${sprite(5)}<p><b>Combo</b> menambah ${c.comboStep} poin lagi setiap kali kamu cocok berturut-turut. Kalau salah, combo mulai dari awal.</p></div>`:''}
 <div>${sprite(10)}<p>${c.timer?'':'Timer maju mulai dari 00:00 tanpa batas waktu. '}Temukan semua pasangan${c.timer?' sebelum waktu habis':''}. ${c.timer&&c.bonus?'Setiap detik tersisa bernilai '+c.bonus+' poin.':''} ${c.limit?'Ronde berakhir setelah '+c.limit+' kesalahan.':''} ${c.goal?'Skor minimum untuk menang adalah '+c.goal+'.':''}</p></div></div>
 ${c.prizes?`<div class="tiers"><b>Hadiah berdasarkan skor</b>${c.rewards.filter(r=>r.stock>0).map(r=>'<div><span>'+esc(r.name)+'</span><b>'+r.min+' poin</b></div>').join('')}<small>Menangkan ronde dan penuhi syarat hadiah. Kode terbit selama stok dan kuota tersedia.</small></div>`:''}
 ${b('close','Mengerti','primaryGame wide')}`,'help')
}
function ranks(level=S.c.levels[S.c.first].name,screen=false){
 const levels=[...new Set([...S.c.levels.map(l=>l.name),...S.history.filter(r=>r.session===S.session).map(r=>r.level)])]
 if(runSetting(S))return showFormatScores(level,screen)
 const rows=rankings(S,level).slice(0,10)
 const html=`<h2>${icon('trophy')} Peringkat</h2><select id="rankingLevel" aria-label="Level peringkat">${levels.map(n=>`<option ${n===level?'selected':''}>${esc(n)}</option>`).join('')}</select>
 ${rows.length?`<table><thead><tr><th>#</th><th>Pemain</th><th>Waktu</th><th>Skor</th></tr></thead><tbody>${rows.map((r,i)=>`<tr><td>${i+1}</td><td>${esc(r.name)}</td><td>${timer(r.ms/1000)}</td><td>${r.score}</td></tr>`).join('')}</tbody></table>`:'<p class="empty">Belum ada pemenang di level ini.</p>'}`
 if(screen)app.innerHTML='<div class="panel">'+html+(S.c.operator?'':b('home','Beranda','wide'))+'</div>'
 else show(html,'ranking')
}
function board(){
 const g=S.g,c=S.c
 const status=(id,label,value,mark)=>`<div class="scoreGroup" aria-label="${label}">${icon(mark)}<div><small>${label}</small><strong id="${id}">${value}</strong></div></div>`
 app.innerHTML=`<section class="arena"><div id="hud">
 <div class="who"><span class="avatar">${esc(Array.from(g.name)[0].toUpperCase())}</span><div><small>${esc(c.levels[g.index].name)}</small><b>${esc(g.name)}</b></div></div>
 ${status('score','Skor',0,'star')}${status('pairs','Pasangan',0,'pairs')}${c.comboStep&&!g.legacy?status('combo','Combo','0×','combo'):''}${c.limit?status('lives','Nyawa',c.limit,'heart'):''}${status('time',c.timer?'Sisa waktu':'Waktu maju',timer(c.timer?g.time:0),'clock')}
 <i id="progress"></i><b id="memorize"></b></div>
 <div id="field"><div id="grid">${g.deck.map((_,i)=>`<button data-a="flip" data-n="${i}" class="card" aria-label="Kartu ${i+1}" style="--delay:${i*.01}s"><span class="faces"><span class="back ${asset('back')?'customBack':''}">${img('back',20)}</span><span class="front"></span></span></button>`).join('')}</div>
 <div id="cover"></div></div></section>`
 layout()
}

function layout(){
 const grid=$('#grid');if(!grid)return
 const f=$('#field'),n=S.g.deck.length,w=f.clientWidth-6,h=f.clientHeight-10,gap=Math.min(24,Math.max(6,Math.min(w,h)*.026))
 let best=-1,cols=2,size=0
 for(let i=2;i<=Math.min(10,n);i++){
 const rows=Math.ceil(n/i),fit=Math.min((w-(i-1)*gap)/i,(h-(rows-1)*gap)/rows*.84,Math.min(305,innerWidth*.158+70))
 const quality=fit*(n%i===0?1.12:1)*(rows===1?.72:1)
 if(quality>best){best=quality;cols=i;size=fit}
 }
 grid.style.cssText=`grid-template-columns:repeat(${cols},${size}px);grid-auto-rows:${size/.84}px;gap:${gap}px;--cs:${size}px`
}
function setText(q,text){const el=$(q);if(el&&el.textContent!==String(text))el.textContent=text}
function refreshBoard(old){
 const g=S.g,p=S.phase,c=S.c,prev=old?.g
 if(!$('#grid')||g.id!==prev?.id){board();fx('shuffle');lastWarn=0}
 setText('#score',g.score);setText('#combo',g.combo+'×');setText('#pairs',g.found.length/2+'/'+g.deck.length/2);setText('#lives',c.limit-g.errors)
 const cover=$('#cover')
 $('#hud').classList.toggle('isPeek',p==='peek')
 if(p!==old?.phase||g.id!==prev?.id){
 cover.className=p
 cover.innerHTML=p==='paused'?`<div class="panel"><h2>Game Dijeda</h2>${c.operator?'<p>Menunggu operator melanjutkan permainan.</p>':b('resume',icon('play')+'Lanjut','primaryGame wide')+b('confirmRestart','Ulangi ronde','wide')+b('confirmHome','Ke beranda','wide')}</div>`:p==='count'?'<b id="counter"></b>':''
 if(p==='paused')fx('pause');else if(old?.phase==='paused')fx('resume');else if(p==='play')fx('go')
 }
 if(prev&&p==='play'&&old.phase==='play'&&g.id===prev.id){
 if(g.shuffled!==prev.shuffled){fx('shuffle');$('#grid').animate([{transform:'scale(.83) rotate(-2deg)'},{transform:'scale(1)'}],{duration:motion()?420:0})}
 else if(g.found.length>prev.found.length){const combo=g.combo>1&&g.lastGain>c.points;fx(combo?'combo':'match');burst('+'+g.lastGain+(combo?'  ·  Combo '+g.combo+'×':''))}
 else if(g.errors>prev.errors)fx('wrong')
 else if(g.open.length>prev.open.length)fx('flip')
 }
 document.querySelectorAll('.card').forEach((card,i)=>{
 const v=g.deck[i],open=v!=null&&p!=='paused',matched=g.found.includes(i),bad=g.hide&&g.open.includes(i)
 if(open&&card.dataset.val!==String(v)){card.lastElementChild.lastElementChild.innerHTML=img('card'+v,v);card.dataset.val=v}
 card.classList.toggle('open',open);card.classList.toggle('matched',matched&&open);card.classList.toggle('bad',!!bad)
 card.setAttribute('aria-label','Kartu '+(i+1)+(open?' · '+(asset('card'+v)?'Gambar '+(v+1):labels[v]):'')+(matched?' · cocok':''))
 card.disabled=p!=='play'||matched||open
 })
 clocks()
}
function burst(text){
 if(!motion())return
 const el=document.createElement('div');el.className='burst';el.textContent=text;app.append(el);setTimeout(()=>el.remove(),680)
}
function victory(){
 if(!motion())return
 for(let i=0;i<64;i++){
 const el=document.createElement('i');el.className='confetti'
 el.style.cssText=`left:${Math.random()*100}%;background:${['#36e1f1','#ffda60','#53f0b3','#ffffff','#916bff'][i%5]};animation-duration:${1.6+Math.random()*2}s;animation-delay:${Math.random()*.9}s;`
 document.body.append(el);setTimeout(()=>el.remove(),4700)
 }
}
function result(){
 const g=S.g,c=S.c,level=c.levels[g.index].name,next=g.won&&c.choose&&g.index<c.levels.length-1
 app.innerHTML=`<section class="panel result ${g.code?'ticketed':''}">${sprite(g.won?0:g.why==='timeout'?2:4)}
 <h2>${g.won?'Kamu Menang!':g.why==='goal'?'Target Belum Tercapai':g.why==='limit'?'Kesempatan Habis':reason[g.why]}</h2>
 <p>${esc(g.name)} · ${esc(level)}</p><strong class="big">${g.score} poin</strong>
 <small>${[c.comboStep&&!g.legacy?'Combo terbaik '+g.maxCombo+'× · Bonus combo +'+g.comboBonus:'',g.extra?'Bonus waktu +'+g.extra:'',c.goal?'Target '+c.goal+' poin':''].filter(Boolean).join(' · ')}</small>
 <div class="metrics"><div><b>${g.found.length/2}/${g.deck.length/2}</b>Pasangan</div><div><b>${timer(elapsed(S,now())/1000)}</b>Waktu</div><div><b>${g.errors}</b>Salah</div></div>
 ${g.code?`<div class="voucher ${g.claimed?'given':''}">
 ${g.claimed?'':qrSVG()}
 <div><small>${g.claimed?'Hadiah sudah ditukar':'Hadiah kamu'}</small><strong>${esc(g.prize)}</strong><code>${esc(g.code)}</code>
 ${g.claimed?'':'<small>Simulasi tanpa hadiah asli.</small>'}</div></div>`:g.note?'<p class="noPrize">'+esc(g.note)+'</p>':''}
 ${c.operator?'<small>Menunggu operator…</small>':(c.idLimit?'':b('again',next&&!runSetting(S)?'Level Berikutnya':'Main Lagi','wide primaryGame','data-n="'+(next?g.index+1:g.index)+'"'))+'<div class="inline">'+b('home','Beranda')+b('rankings','Peringkat')+'</div><small id="resetTime"></small>'}</section>`
 if(g.won&&!g.claimed)victory()
}
function clocks(){
 const g=S?.g,p=S?.phase,t=now()
 if(!g)return
 if(p==='count'||p==='peek'){
 const n=Math.max(1,Math.ceil((g.until-t)/1000))
 if(lastCount!==p+g.id+n&&p==='count'){fx('count');$('#counter')?.animate([{transform:'scale(1.35)'},{transform:'scale(1)'}],{duration:motion()?300:0})}
 lastCount=p+g.id+n;setText('#counter',n);setText('#memorize','Hafalkan · '+n)
 }
 if(active(S)){
 const rem=left(S,t)
 setText('#time',timer(S.c.timer?rem:elapsed(S,t)/1000))
 const bar=$('#progress'),width=(S.c.timer?Math.max(0,100-elapsed(S,t)/g.time/10):100*g.found.length/g.deck.length)+'%'
 if(bar.style.width!==width)bar.style.width=width
 $('#hud').classList.toggle('urgent',S.c.timer&&rem<=5)
 if(p==='play'&&S.c.timer&&rem<=5&&rem>0&&lastWarn!==rem){lastWarn=rem;fx('warn')}
 }else if(p==='result'&&S.c.auto&&!S.c.operator)setText('#resetTime','Kembali ke beranda dalam '+Math.max(0,Math.ceil((g.end+S.c.auto*1000-t)/1000))+' detik')
}
function render(s,old){
 const changed=s.admissionClosed!==old?.admissionClosed||s.phase!==old?.phase||s.g?.id!==old?.g?.id
 if(changed||s.phase==='home'){
 close();header()
 document.title=s.c.title+' · '+s.c.brand
 $('#scene').style.backgroundImage=asset('bg')?'url("'+asset('bg')+'")':''
 applyPerf()
 document.body.classList.toggle('playing',active(s))
 document.body.classList.toggle('isMenu',['home','ready'].includes(s.phase))
 }
 if(active(s))refreshBoard(old)
 else if(s.phase==='rank')ranks(S.rankLevel||undefined,true)
 else if(s.phase==='result'){
 if(changed)fx(s.g.won?'victory':'fail')
 result()
 }else app.innerHTML=home()
}
document.addEventListener('pointerdown',unlock,{passive:true})
document.addEventListener('keydown',e=>{
 unlock()
 if(e.key==='Escape'&&!pop.open&&!S.c.operator&&active(S)){e.preventDefault();dispatch(S.phase==='paused'?'resume':'pause')}
 if(e.target.matches?.('.card')&&e.key.startsWith('Arrow')){
 e.preventDefault();const cols=getComputedStyle($('#grid')).gridTemplateColumns.split(' ').length,delta={ArrowUp:-cols,ArrowDown:cols,ArrowRight:1,ArrowLeft:-1}[e.key]
 const cards=[...document.querySelectorAll('.card')];for(let n=+e.target.dataset.n+delta;n>=0&&n<cards.length;n+=delta)if(!cards[n].disabled){cards[n].focus();break}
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
 if(a!=='flip'&&a!=='sound')fx('click')
 switch(a){
 case 'install':install();break
 case 'perf':
 if(S.c.perf){toast('Mode performa aktif untuk semua layar. Buka pengaturan demo untuk mengubahnya.');break}
 prefs.setItem('srt-perf',lite()?'0':'1');applyPerf();header()
 toast(lite()?'Mode performa aktif. Efek visual dikurangi.':'Mode performa nonaktif.');break
 case 'full':(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>toast('Layar penuh tidak tersedia.'));break
 case 'sound':toggle();header();fx('click');break
 case 'help':tutor();break
 case 'miniMore':extraRules();break
 case 'rankings':ranks(S.c.levels[S.g?.index??S.c.first].name);break
 case 'new':if(!S.c.idLimit&&!S.c.askName&&!S.c.choose&&!S.c.operator)dispatch('start');else setup();break
 case 'level':chosen=i;document.querySelectorAll('.level').forEach((v,n)=>v.setAttribute('aria-pressed',String(n===i)));break
 case 'close':close();break
 case 'flip':if(S.phase==='play'&&!S.g.hide)dispatch(a,{i,id:S.g.id});break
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
const stageNo=1,lesson=["Buka dua kartu bergambar sama.", "Turn over two matching cards. Find every pair to win.", "\u25b2|\u25cf|\u25b2|\u25a0", "02", "Cocokkan dua segitiga", "Match the two triangles"]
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
 const field=$('#field')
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

stars();connect(eventRender).catch(e=>toast(e.message));function tick(){if(S?.g)clocks();setTimeout(tick,document.body.classList.contains('lite')?250:120)}tick()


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

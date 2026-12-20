import { prefs } from '../../../arcade/device.mjs'
import {lobby} from '/arcade/lobby.mjs'
import {assetURLs} from './link.mjs'
import {srtAsk,srtValidate} from './notice.mjs'
import {connect,state as S,now,dispatch,asset,lan,esc,timer,toast,reason} from './link.mjs'
import {active,elapsed,left,rankings,labels,CONTACT,DELIVERY,clampX,predict} from './engine.mjs'
import {icon,sprite,word} from './art.mjs'
import {paint,preload,plushIcon} from './items.mjs'
const qrSVG=()=>'<b>DEMO</b>'
import {fx,muted,toggle,unlock} from './audio.mjs'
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

const localPerf=()=>prefs.getItem('srt-claw-perf')
const lite=()=>!!S?.c.perf||(localPerf()==null?(limited||slowFrames):localPerf()==='1')
const motion=()=>S?.c.motion&&!lite()&&!reduce.matches
function applyPerf(){
  document.body.classList.toggle('lite',lite())
 document.body.classList.toggle('still',!motion())
 if(!motion())document.querySelectorAll('.confetti').forEach(n=>n.remove())
}
reduce.addEventListener?.('change',applyPerf)
let offlineReady=false
const installerPage=location.hostname==='127.0.0.1'&&location.port==='3251'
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
 const pause=['count','play'].includes(S.phase)&&!S.c.operator
 bar.innerHTML=`<a href="/games/claw-machine" class="brand" aria-label="Kembali ke detail game"><img data-srt-mark src="/brand/logo.webp" alt=""><img data-srt-words src="/brand/tag.webp" alt="Sumber Rejeki Tech"></a><nav>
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
 const c=S.c,ready=S.phase==='ready',wait=c.operator&&(ready||(!c.askName&&!c.limit))
 return lobby('claw-machine',S.policy.format.kind,inEnglish(),`<div class="menuBtns">${S.admissionClosed?'<div class="empty-stock">Hadiah sesi ini habis. Silakan hubungi panitia.</div>':wait?`<div class="waiting">${ready?esc(S.g.name)+' · ':''}Menunggu operator…</div>`:b('new',icon('play')+(c.operator?'Masuk Game':'Mulai Main'),'primaryGame mainBtn')}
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



function legend(g=null){
 return '<div class="legend">'+labels.map((label,i)=>`<div>${plushIcon(i)}<span>${g?'×'+g.loot[i]:label}<b>+${S.c.points[i]}</b></span></div>`).join('')+'</div>'
}
function setup(){
 const c=S.c;chosen=c.first
 show(`<h2>Siap bermain?</h2><form id="join"><p class="mission">Arahkan capit ke boneka, lalu turunkan. Capai target sebelum kesempatanmu habis.</p>
 ${c.askName?'<label for="player">Nama contoh</label><input name="player" id="player" maxlength="26" autocomplete="off" placeholder="Ketik namamu" required>':''}
 ${c.limit?'<label for="ticket">ID contoh, misalnya SRT01</label><input id="ticket" maxlength="25" autocomplete="off" required placeholder="Contoh A012">':''}
 ${c.choose?'<label>Pilih level</label><div class="levels">'+c.levels.map((l,i)=>b('level','<span><b>'+esc(l.name)+'</b><small>'+l.time+' detik</small></span>','level',`data-n="${i}" aria-pressed="${i===chosen}"`)).join('')+'</div>':''}
 <p id="levelNote"></p>${runFields()}<button class="btn primaryGame wide">${icon('play')}${c.operator?'Kirim ke operator':'Mulai ronde'}</button></form>`,'join')
 levelNote()
}
function levelNote(){
 const l=S.c.levels[chosen]
 $('#levelNote').textContent=l.name+' · '+l.time+' detik · '+l.tries+' kesempatan · Target '+l.goal+' poin'
}

function help(){
 const c=S.c
 show(`<h2>Cara main</h2><p>Geser capit di dalam mesin atau tahan tombol kiri dan kanan. Di keyboard, gunakan tombol panah atau A dan D.</p>
 <p>Tekan <b>Capit!</b> atau spasi sebelum boneka sampai di bawah capit. Capit menutup setelah 0,9 detik. ${c.guide?'Saat garis berubah hijau, posisi sudah pas.':''}</p>
 ${legend()}<p>${c.exact?'Tepat di tengah memberi bonus '+c.exact+' poin. ':''}${c.combo?'Setiap dua tangkapan beruntun memberi '+c.extra+' poin ekstra. ':''}Ronde selesai saat waktu atau kesempatan habis.</p>
 ${c.prizes?'<p>Capai target level dan skor hadiah. Kode terbit selama stok dan kuota tersedia.</p><div class="prizeList">'+c.rewards.map(r=>'<div>'+esc(r.name)+' <b>'+r.min+' poin</b></div>').join('')+'</div>':''}
 ${b('close','Mengerti','primaryGame wide')}`,'help')
}
function ranks(level=S.c.levels[S.c.first].name,screen=false){
 const levels=[...new Set([...S.c.levels.map(l=>l.name),...S.history.filter(r=>r.session===S.session).map(r=>r.level)])]
 if(runSetting(S))return showFormatScores(level,screen)
 const rows=rankings(S,level).slice(0,10)
 const html=`<h2>${icon('trophy')} Peringkat</h2><p>${esc(S.c.event)}</p>
 <select id="rankingLevel" aria-label="Level peringkat" ${screen&&S.c.operator?'disabled':''}>${levels.map(n=>`<option ${n===level?'selected':''}>${esc(n)}</option>`).join('')}</select>
 ${rows.length?`<table><thead><tr><th>#</th><th>Pemain</th><th>Combo</th><th>Skor</th></tr></thead><tbody>${rows.map((r,i)=>`<tr><td>${i+1}</td><td>${esc(r.name)}</td><td>${r.best}</td><td>${r.score}</td></tr>`).join('')}</tbody></table>`:'<p class="empty">Belum ada pemenang di level ini.</p>'}`
 if(screen)app.innerHTML='<section class="panel rank">'+html+(S.c.operator?'':b('home','Beranda','wide'))+'</section>'
 else show(html,'ranking')
}

const set=(q,v)=>{const el=$(q);if(el&&el.textContent!==String(v))el.textContent=v}

let held=0,x=.55,frameTime=0,sentAt=0,sent=.55,inflight=false,dropping=false,lastSound=''
function board(){
 const g=S.g,l=S.c.levels[g.index],c=S.c
 x=sent=g.x;held=0;lastCount='';lastWarn=0;lastSound='';dropping=false
 app.innerHTML=`<section class="playArea">
 <section class="cabinet">
 <div class="bulbs" aria-hidden="true"></div>
 <div class="field" id="field"><canvas id="arena" role="application" aria-label="Geser capit, lalu tekan spasi atau tombol Capit" tabindex="0"></canvas>
 <div id="blanket"></div></div>
 <div class="deck"><div class="drive">
 ${b('left',icon('before'),'moveKey','aria-label="Geser kiri"')+b('right',icon('after'),'moveKey','aria-label="Geser kanan"')}
 </div><div class="led" id="machineText" role="status">Siap</div>
 ${b('drop','Capit!','dropKey','id="go"')}</div>
 </section>
 <div class="hud"><div class="runner"><span>${esc(l.name)}</span><b>${esc(g.name)}</b></div>
 <div class="metricsGame">
 <div><small>${icon('clock')}${c.up?'Waktu':'Sisa waktu'}</small><strong id="timer">00:00</strong></div>
 <div><small>${icon('star')}Skor</small><strong id="score">0</strong></div>
 <div><small>${icon('layers')}Sisa capit</small><strong id="tries">0</strong></div></div>
 <div class="target"><div><b>Target ${l.goal}</b><span id="targetLabel"></span></div><div class="progress"><i></i></div></div>
 <div class="prizeTray"><div class="collection"><b>Koleksi</b><span id="chain"></span></div><div id="collection"></div></div>
 <small class="guidance">Geser capit, lalu tekan <b>Capit!</b> atau spasi. ${c.guide?'Garis hijau menandai saat yang tepat.':'Perhitungkan waktu turun 0,9 detik.'}</small></div></section>`
}
function phaseUI(){
 const paused=S.phase==='paused',cover=$('#blanket')
 cover.hidden=S.phase==='play'
 cover.innerHTML=paused?`<div><h2>Permainan dijeda</h2>${S.c.operator?'Menunggu operator…':b('resume',icon('play')+'Lanjutkan','primaryGame wide')+b('confirmRestart','Ulangi ronde','wide')+b('confirmHome','Beranda','wide')}</div>`:'<div id="counter"></div>'
}

function updateStats(){
 const g=S.g,l=S.c.levels[g.index],a=g.arm,paid=a?.hit&&elapsed(S,now())>=a.at+DELIVERY
 const points=g.score+(paid?a.value:0)
 set('#score',points);set('#tries',l.tries-g.used)
 set('#targetLabel',points>=l.goal?'Tercapai':l.goal-points+' lagi')
 set('#chain','Combo '+(g.combo+(paid?1:0))+'×')
 $('.progress i').style.width=Math.min(100,points/l.goal*100)+'%'
 const loot=g.loot.slice();if(paid)loot[a.hit.kind]++
 $('#collection').innerHTML=legend({loot})
 for(const el of document.querySelectorAll('.deck button'))el.disabled=S.phase!=='play'||!!a
}
function clocks(){
 if(S.phase==='result'&&S.c.auto&&!S.c.operator){set('#backIn',Math.max(0,Math.ceil(S.c.auto-(now()-S.g.end)/1000)));return}
 if(!active(S))return
 const t=now(),g=S.g,sec=Math.ceil(left(S,t)/1000)
 if(S.phase==='count'){
  const n=Math.max(1,Math.ceil((g.start-t)/1000))
  if(n!==lastCount){lastCount=n;set('#counter',n);fx('count');if(motion())$('#counter').animate([{scale:1.32},{scale:1}],250)}
 }
 set('#timer',timer(S.c.up?Math.min(g.time,elapsed(S,t)/1000):sec))
 $('#timer').classList.toggle('urgent',sec<=5)
 if(S.phase==='play'&&!g.arm&&sec<=5&&sec>0&&lastWarn!==sec){lastWarn=sec;fx('warn')}
}
const aimable=()=>S?.phase==='play'&&!S.g.arm&&!dropping&&!pop.open&&left(S,now())>0
async function drop(){
 if(!aimable())return
 const g=S.g
 held=0;dropping=true
 try{await dispatch('drop',{id:g.id,x,turn:g.used})}finally{dropping=false}
}
function frame(t){
 requestAnimationFrame(frame)
 if(!S||!active(S)||t-frameTime<(lite()?32:10))return
 const dt=Math.min(t-frameTime,60);frameTime=t
 if(aimable()){
  if(held)x=clampX(x+held*dt*.00052)
  if(!inflight&&Math.abs(sent-x)>.0001&&t-sentAt>=55){
   sentAt=t;inflight=true;sent=x
   dispatch('aim',{id:S.g.id,x,turn:S.g.used}).then(ok=>{inflight=false;if(!ok)sent=-1})
  }
 }
 const ms=elapsed(S,now()),g=S.g,a=g.arm,age=a?ms-a.at:0
 const target=!a&&S.c.guide&&predict(S,ms,x)
 const status=S.phase==='count'?'Bersiap':S.phase==='paused'?'Jeda':a?age<CONTACT?'Turun…':!a.hit?'Luput!':age<DELIVERY?'Dapat!':'+'+a.value+' poin':target?'Posisi pas!':'Bidik boneka'
 set('#machineText',status)
 $('#machineText').classList.toggle('lit',!!target||!!(a?.hit&&age>=CONTACT))
 if(a&&S.phase==='play'){
  const k=age<CONTACT?'drop':!a.hit?'miss':age<DELIVERY?'grab':a.combo?'combo':'delivery'
  if(lastSound!==g.used+k){lastSound=g.used+k;fx(k);if(age>=DELIVERY)updateStats()}
 }
 paint($('#arena'),S,ms,x,lite()||!motion())
}
requestAnimationFrame(frame)
function confetti(){
 if(!motion())return
 for(let i=0;i<48;i++){
  const el=document.createElement('i');el.className='confetti'
  el.style.cssText=`left:${Math.random()*100}%;background:${['#ff5845','#ffda60','#53f0b3','#fff','#61caff'][i%5]};animation-duration:${1.6+Math.random()*2}s;animation-delay:${Math.random()*.9}s;`
  document.body.append(el);setTimeout(()=>el.remove(),4700)
 }
}

function result(){
 const g=S.g,c=S.c,complete=['win','timeout'].includes(g.why)
 const label=g.won?'Target tercapai!':complete?'Belum mencapai target':reason[g.why]
 const prize=g.code?`<div class="coupon">${g.claimed?'<b>Hadiah sudah ditukar</b>':qrSVG()}
 <div><small>Hadiah kamu</small><strong>${esc(g.prize)}</strong><code>DEMO</code>${g.claimed?'':'<small>Simulasi tanpa hadiah asli.</small>'}</div></div>`:''
 app.innerHTML=`<section class="panel result"><h2>${icon(g.won?'trophy':'clock')}${label}</h2>
 <p>${esc(g.name)} · ${esc(c.levels[g.index].name)} · ${timer(g.ms/1000)}</p>
 <div class="big">${g.score} poin</div>
 <div class="metrics">${[[g.caught,'Boneka'],[g.used,'Percobaan'],[g.perfect,'Presisi'],[g.best+'×','Combo']].map(([v,k])=>'<div><b>'+v+'</b>'+k+'</div>').join('')}</div>
 ${prize}${g.note?'<p>'+esc(g.note)+'</p>':''}
 ${c.operator?'<small>Menunggu operator untuk ronde berikutnya.</small>':'<div class="inline">'+b('home','Beranda')+(c.limit?b('rankings','Peringkat'):b('again','Main lagi','primaryGame','data-n="'+g.index+'"'))+'</div>'}
 ${!c.operator&&c.auto?'<small>Kembali dalam <span id="backIn"></span> detik</small>':''}</section>`
}
function render(s,old){
 const phase=s.phase,changed=s.admissionClosed!==old?.admissionClosed||phase!==old?.phase||s.rankLevel!==old?.rankLevel||s.g?.id!==old?.g?.id||s.configRev!==old?.configRev
 if(changed){
  if(pop.open)close();preload()
  document.title=s.c.title+' · '+s.c.brand
  $('#scene').style.backgroundImage=asset('bg')?'url('+asset('bg')+')':''
  document.body.classList.toggle('playing',active(s));document.body.classList.toggle('isMenu',['home','ready'].includes(phase));applyPerf();header()
  if(phase==='home'||phase==='ready')app.innerHTML=home()
  if(phase==='rank')ranks(s.rankLevel||s.c.levels[s.c.first].name,true)
  if(active(s)){
   if(!$('#field')||s.g.id!==old?.g?.id)board()
   held=0;phaseUI()
   if(phase==='play')fx(old?.phase==='paused'?'resume':'go')
   if(phase==='paused')fx('pause')
  }
 }
 if(phase==='result'&&(changed||s.g.claimed!==old?.g?.claimed||s.g.cancelledAt!==old?.g?.cancelledAt)){
  result()
  if(changed&&old){fx(s.g.won?'victory':'fail');if(s.g.won)confetti()}
 }
 if(active(s)&&(changed||s.g.used!==old?.g?.used||!!s.g.arm!==!!old?.g?.arm))updateStats()
 clocks()
}

let drag=null
function point(e){
 if(!aimable())return
 const r=$('#arena').getBoundingClientRect()
 x=clampX((e.clientX-r.left)/r.width)
}
document.addEventListener('pointerdown',e=>{
 lastInteraction=Date.now();unlock()
 if(!aimable())return
 const key=e.target.closest('.moveKey')
 if(key){
  key.setPointerCapture(e.pointerId);held=key.dataset.a==='left'?-1:1
  x=clampX(x+.025*held)
 }else if(e.target.id==='arena'){
  drag=e.pointerId;e.target.setPointerCapture(e.pointerId);point(e)
 }
})
document.addEventListener('pointermove',e=>{if(drag===e.pointerId)point(e)})
for(const k of ['pointerup','pointercancel','lostpointercapture'])document.addEventListener(k,e=>{if(drag===e.pointerId)drag=null;held=0})
document.addEventListener('input',()=>lastInteraction=Date.now())
document.addEventListener('keydown',e=>{
 lastInteraction=Date.now();unlock()
 if(!S||pop.open)return
 if(e.key==='Escape'&&active(S)&&!e.repeat&&!S.c.operator){e.preventDefault();dispatch(S.phase==='paused'?'resume':'pause');return}
 if(S.phase!=='play')return
 if(e.code==='Space'||(e.code==='Enter'&&!e.target.closest('button'))){e.preventDefault();if(!e.repeat)drop();return}
 const direction={ArrowLeft:-1,ArrowRight:1,KeyA:-1,KeyD:1}[e.code]
 if(direction&&aimable()){e.preventDefault();held=direction;if(!e.repeat)x=clampX(x+direction*.025)}
})
document.addEventListener('keyup',e=>{if(['ArrowLeft','ArrowRight','KeyA','KeyD'].includes(e.code))held=0})
window.addEventListener('blur',()=>held=0)
document.addEventListener('submit',e=>{
 if(e.target.id!=='join')return
 e.preventDefault();if(e.target.dataset.pending)return;const name=$('#player')?.value.trim()||''
 if(S.c.askName&&!name){$('#player').value='';srtAsk('Nama belum diisi','Masukkan nama pemain.','Perbaiki','','warn').then(()=>$('#player')?.focus());return}
 e.target.dataset.pending='1'
 dispatch(S.c.operator?'ready':'start',{...entryPlus(),name,index:chosen,ticket:$('#ticket')?.value}).finally(()=>{delete e.target.dataset.pending})
})
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-a]')
 if(!el)return
 const a=el.dataset.a,i=+el.dataset.n
 if(!['sound','left','right','drop'].includes(a))fx('click')
 switch(a){
 case 'drop':drop();break
 case 'left':case 'right':if(!e.detail&&aimable())x=clampX(x+(a==='left'?-.04:.04));break
 case 'install':install();break
 case 'perf':
 if(S.c.perf){toast('Mode performa aktif untuk semua layar. Buka pengaturan demo untuk mengubahnya.');break}
 prefs.setItem('srt-claw-perf',lite()?'0':'1');applyPerf();header()
 toast(lite()?'Mode performa aktif. Efek visual dikurangi.':'Mode performa nonaktif.');break
 case 'full':(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>toast('Layar penuh tidak tersedia.'));break
 case 'sound':toggle();header();fx('click');break
 case 'help':tutor();break
 case 'miniMore':extraRules();break
 case 'rankings':ranks(S.c.levels[S.g?.index??S.c.first].name);break
 case 'new':if(!S.c.limit&&!S.c.askName&&!S.c.choose&&!S.c.operator)dispatch('start');else setup();break
 case 'level':chosen=i;document.querySelectorAll('.level').forEach((v,n)=>v.setAttribute('aria-pressed',String(n===i)));levelNote();break
 case 'close':close();break
 case 'confirmHome':case 'confirmRestart':
 show('<h2>'+(a==='confirmHome'?'Kembali ke beranda?':'Ulangi ronde?')+'</h2><p>Progres ronde ini akan hilang.</p><div class="inline">'+b('close','Batal')+b(a==='confirmHome'?'home':'restart','Ya','primaryGame')+'</div>','confirm');break
 case 'again':dispatch('start',{name:S.g.name,index:runSetting(S)&&!S.c.choose?S.c.first:i});break
 case 'pause':case 'resume':case 'restart':case 'home':dispatch(a);break
 }
})
document.addEventListener('change',e=>{if(e.target.id==='rankingLevel')ranks(e.target.value,S.phase==='rank')})
pop.addEventListener('cancel',close)
document.addEventListener('fullscreenchange',header)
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
const stageNo=5,lesson=["Arahkan capit ke boneka lalu turunkan.", "Line up the claw and drop it above a toy to score points.", "\u00b7|\u00b7|\u2605|\u00b7", "2", "Ketuk kolom dengan boneka bintang", "Pick the column with the star"]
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
function eventRender(s,old){
 const viewChanged=!old||s.phase!==old.phase||s.rankLevel!==old.rankLevel||s.configRev!==old.configRev||s.halted!==old.halted||s.g?.id!==old?.g?.id||s.closedReason!==old.closedReason
 if(viewChanged){if(s.look.locale!==old?.look?.locale)choice='';wakeStage();applyBrand(s)}
 if(old&&!viewChanged&&s.g?.claimed===old.g?.claimed&&s.g?.cancelledAt===old.g?.cancelledAt&&s.queueSize===old.queueSize&&s.logRev===old.logRev&&(!active(s)||s.pulse!==old.pulse&&s.lastPlay===old.lastPlay))return
 render(s,viewChanged&&s.phase==='home'?undefined:old)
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

stars();connect(eventRender).catch(e=>toast(e.message));function tick(){if(S?.g)clocks();if(S?.c.kiosk&&pop.open&&!active(S)&&Date.now()-lastInteraction>S.c.idle*1000)close();setTimeout(tick,document.body.classList.contains('lite')?180:60)}tick()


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

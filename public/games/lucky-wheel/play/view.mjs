const colors=['#d61152','#5331b6','#007e94','#d75a13','#b01085','#1855b2','#037451','#9c306e']
let lastTick=0
const star='M0 -37L11 -12L39 -10L19 9L24 35L0 22L-24 35L-19 9L-39 -10L-11 -12Z'
function wheel(g,esc){
 const n=g.wedges.length,d=360/n,half=d/2*Math.PI/180,dx=258*Math.sin(half),dy=-258*Math.cos(half)
 const bulb=Array.from({length:36},(_,j)=>`<circle class="lamp" cx="0" cy="-274" r="8" fill="url(#lamp)" transform="rotate(${j*10})"/>`).join('')
 const segments=g.wedges.map((w,j)=>{
  const label=Array.from(w.name),caption=esc(label.length>14?label.slice(0,12).join('')+'…':w.name)
  const size=Math.max(14,Math.min(28,220/Math.min(14,Math.max(4,label.length)),420/n))
  return `<g transform="rotate(${d*j})">
  <path d="M0 0 L${-dx} ${dy} A258 258 0 0 1 ${dx} ${dy}Z" fill="${w.id?colors[j%8]:'#35254d'}" stroke="url(#gold)" stroke-width="4"/>
  <path d="${star}" transform="translate(0 -235) scale(.31)" fill="url(#gold)"/>
  <text transform="rotate(-90)" x="149" y="${size*.33}" text-anchor="middle" font-size="${size}" textLength="${Math.min(143,size*.61*caption.replace(/&.*?;/g,'X').length)}" lengthAdjust="spacingAndGlyphs" fill="#fff" font-weight="900">${caption}</text></g>`
 }).join('')
 return `<svg viewBox="-300 -300 600 600" role="img" aria-label="Roda hadiah">
 <defs>
 <linearGradient id="gold" x1="0" x2=".48" y2="1"><stop stop-color="#fff3a8"/><stop offset=".22" stop-color="#ffa709"/><stop offset=".42" stop-color="#ffef82"/><stop offset=".64" stop-color="#ff8e09"/><stop offset=".87" stop-color="#ffda45"/><stop offset="1" stop-color="#fff5ab"/></linearGradient>
 <radialGradient id="lamp"><stop offset=".6" stop-color="#fffefa"/><stop offset="1" stop-color="#ffd322"/></radialGradient>
 <radialGradient id="gloss"><stop stop-color="#21031f" stop-opacity=".52"/><stop offset=".4" stop-color="#26011a" stop-opacity="0"/><stop offset=".84" stop-color="#fff" stop-opacity=".12"/><stop offset="1" stop-color="#390c1c" stop-opacity=".29"/></radialGradient>
 <radialGradient id="ruby" cx=".36" cy=".25" r=".8"><stop stop-color="#ff6b77"/><stop offset=".55" stop-color="#e20a45"/><stop offset="1" stop-color="#870129"/></radialGradient></defs>
 <circle r="295" fill="url(#gold)" stroke="#8e370d" stroke-width="3"/>
 <circle r="285" fill="#b24d0f" stroke="#fff8b9" stroke-width="2"/>
 ${bulb}<circle r="261" fill="url(#gold)" stroke="#ffdf43" stroke-width="2"/>
 <g id="ring">${segments}</g><circle r="258" fill="url(#gloss)"/>
 <circle cy="3" r="68" fill="#52142877"/><circle r="65" fill="url(#gold)" stroke="#ffe69d" stroke-width="3"/><circle r="54" fill="url(#ruby)"/>
 <path d="${star}" stroke="#fff69c" stroke-width="2" fill="url(#gold)"/></svg>`
}

export function mount({g,l,c,el,b,esc}){
 lastTick=0
 el.innerHTML=`<p id="instruction"></p><div class="spinner">${wheel(g,esc)}<i></i></div>${b('place','PUTAR','press primaryGame','id="spin"')}<p class="hint">${c.prizes?l.empty?'Setiap bidang memiliki peluang sama':'Semua bidang berhadiah':'Simulasi tanpa hadiah'}</p>`
}
export function frame({g,ms,remaining,l,$,set,fx,motion}){
 const btn=$('#spin')
 btn.disabled=!!g.locked
 if(!g.locked){set('#instruction','Tekan PUTAR dalam '+Math.ceil(remaining/1000)+' detik');return}
 const p=Math.min(1,Math.max(0,(ms-g.at)/(l.spin*1000)))
 const d=360/g.wedges.length
 const angle=((motion?l.loops:1)*360+(360-g.picked*d)%360)*(1-(1-p)**3.4)
 $('#ring').setAttribute('transform','rotate('+angle+')')
 set('#instruction','Roda berputar…');set('#spin','Tunggu…')
 const tick=Math.floor((angle+d/2)/d)
 if(tick!==lastTick){
  lastTick=tick;fx('click')
  if(motion){
   $('.spinner').classList.add('spinning')
   $('.spinner i').animate([{rotate:'-13deg'},{rotate:'4deg'},{rotate:'0deg'}],{duration:115})
  }
 }
}
export function update(x,sound){frame(x);if(sound)x.fx('stack')}
export function press(e,x){if(e.target.closest('#spin,.spinner')&&!x.g.locked){e.preventDefault();x.send()}}
export function key(e,x){if(e.key==='Enter'||e.code==='Space'){e.preventDefault();if(!x.g.locked)x.send()}}

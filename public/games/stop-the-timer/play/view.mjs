import {fmt} from './rules.mjs'
let last=0
export function mount({el,l,b}){
 last=0
 el.innerHTML=`<div class="target">Target <b>${fmt(l.target*1000)}</b> detik</div>
 <div class="dial"><svg viewBox="0 0 420 420" aria-hidden="true">
 <defs><radialGradient id="crystal" cx=".4" cy=".3" r=".79"><stop stop-color="#483199"/><stop offset=".65" stop-color="#190f58"/><stop offset="1" stop-color="#080632"/></radialGradient>
 <linearGradient id="mint"><stop stop-color="#28a7ff"/><stop offset=".64" stop-color="#03ffe9"/><stop offset="1" stop-color="#dcffd3"/></linearGradient></defs>
 <circle cx="210" cy="210" r="202" stroke="#fff09a" stroke-width="2" fill="url(#crystal)"/>
 <circle cx="210" cy="210" r="194" stroke="#514980" stroke-width="10" fill="none"/>
 <circle class="run" cx="210" cy="210" r="194" pathLength="100" stroke="url(#mint)" transform="rotate(-90 210 210)" stroke-linecap="round" stroke-width="10" fill="none" stroke-dasharray="0 100"/>
 <circle cx="210" cy="210" r="151" fill="none" stroke="#8c91ff" stroke-dasharray="2 5" opacity=".54"/>
 ${Array.from({length:60},(_,i)=>`<path d="M210 31 v${i%5===0?21:10}" transform="rotate(${i*6} 210 210)" stroke="${i%5===0?'#fff7e3':'#aea8ff'}" stroke-width="${i%5===0?5:3}" stroke-linecap="round"/>`).join('')}
 <g class="needle"><circle cx="210" cy="16" r="10" fill="#ffb31d" stroke="#fff9bf" stroke-width="3"/><path d="M201 26H219L210 44Z" fill="#ffda37"/></g></svg>
 <div><span>DETIK</span><strong id="readout">0,000</strong><span id="delta">±${l.tolerance} ms</span></div></div>
 ${b('place','STOP','stopper press primaryGame')}<p class="hint">Sentuh STOP atau tekan spasi</p>`
}
export function frame({ms,l,set,$,fx}){
 const hidden=l.hide&&ms>=l.hide*1000,progress=ms/(l.target*1000)
 set('#readout',hidden?'—,———':fmt(ms))
 if(hidden)set('#delta','Hitung dalam hati')
 const sec=Math.floor(ms/1000)
 if(sec!==last){last=sec;if(sec>0&&!hidden&&sec<l.target)fx('click')}
 $('.run').setAttribute('stroke-dasharray',hidden?'0 100':Math.min(100,progress*100)+' 100')
 $('.needle').style.transform='rotate('+(hidden?0:progress*360)+'deg)'
 $('.needle').style.visibility=hidden?'hidden':'visible'
}
export function press(e,x){if(e.target.closest('.stopper')){e.preventDefault();x.send()}}
export function key(e,x){if(e.code==='Space'||e.key==='Enter'){e.preventDefault();x.send()}}

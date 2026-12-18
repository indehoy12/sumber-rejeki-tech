import {pattern} from './rules.mjs'
const shortcuts='1234qwerasdf'
const labels={good:'Sasaran',extra:'Bintang',bad:'Silang'}
function shape(k,asset){
 const url=asset(k)
 return url?'<img alt="" src="'+url+'">':'<i class="'+k+'"></i>'
}
export function mount({el,l,asset}){
 el.innerHTML=`<div class="hud"><div>Skor <b id="points">0</b></div><div><b id="time">${l.time}</b> dtk</div><div>Combo <b id="series">0×</b></div></div>
 <div class="orbit">${[...shortcuts].map((k,i)=>`<button data-pad="${i}" aria-label="Lubang ${i+1}"><span>${k.toUpperCase()}</span><div></div></button>`).join('')}</div>
 <div class="legend">${shape('good',asset)} +${l.points} ${shape('extra',asset)} +${l.special} ${shape('bad',asset)} −${l.penalty}</div><p class="hint">Target ${l.goal} poin · Bonus tiap 5 tepat +${l.extra}</p>`
}
export function frame({g,l,ms,set,remaining,c,asset,$,el}){
 const field=$('.orbit'),r=Math.floor(ms/l.speed)
 set('#time',c.up?Math.floor(ms/1000):Math.ceil(remaining/1000))
 if(+field.dataset.seq===r&&+field.dataset.turn===g.turn)return
 field.dataset.seq=r;field.dataset.turn=g.turn
 const cells=pattern(g.seed,r)
 el.querySelectorAll('[data-pad]').forEach((button,i)=>{
  const v=r===g.round&&g.used.includes(i)?'':cells[i]
  if(button.dataset.kind===v)return
  button.dataset.kind=v
  button.setAttribute('aria-label',(labels[v]||'Kosong')+' '+(i+1))
  button.querySelector('div').innerHTML=v?shape(v,asset):''
 })
}
export function update(x,sound){
 const {g,set,fx,$,motion}=x
 set('#points',g.score);set('#series',g.combo+'×');frame(x)
 if(!sound||!g.last)return
 const {index,hit,points,bonus}=g.last
 fx(hit?bonus?'combo':points>x.l.points?'perfect':'stack':'miss')
 const pad=$('[data-pad="'+index+'"]')
 if(motion){
  pad.dataset.pulse=hit?'hit':'miss'
  setTimeout(()=>delete pad.dataset.pulse,320)
  if(bonus)$('#series').animate([{scale:1},{scale:1.4},{scale:1}],{duration:350})
 }
 const msg=document.createElement('b');msg.className=hit?'hit':'oops';msg.textContent=(bonus?'Combo ':'')+(points>0?'+':'')+points
 pad.append(msg);setTimeout(()=>msg.remove(),480)
}
function tap(n,x){x.send({index:n,round:+x.$('.orbit').dataset.seq})}
export function press(e,x){const pad=e.target.closest('[data-pad]');if(pad){e.preventDefault();tap(+pad.dataset.pad,x)}}
export function key(e,x){const n=shortcuts.indexOf(e.key.toLowerCase());if(n>=0){e.preventDefault();tap(n,x)}}

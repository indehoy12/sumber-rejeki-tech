// Markers are rendered at the same normalized positions used for hit testing.
import {spots} from './rules.mjs'
const layouts=[
 ['daisy','butterfly','apple','heart'],
 ['orb','seagull','fish','star','flower'],
 ['moon','button','cherry','heart','leaf','star']
]
const forms={
 daisy:'<g fill="#fffaf1">'+Array.from({length:8},(_,k)=>'<ellipse rx="8" ry="15" cy="-15" transform="rotate('+k*45+')"/>').join('')+'<circle r="12" fill="url(#IDgold)"/> </g>',
 butterfly:'<g fill="url(#IDblue)" stroke="#303f80" stroke-width="2"><path d="M0 8Q-6-27-25-22Q-37-15-14 6Q-23 22-8 21Q0 20 0 8M0 8Q6-27 25-22Q37-15 14 6Q23 22 8 21Q0 20 0 8"/></g><ellipse rx="3" ry="14" fill="#3c2523"/><g fill="#fff4bc"><circle cx="-16" cy="-11" r="4"/><circle cx="16" cy="-11" r="4"/></g>',
 apple:'<path fill="#472310" d="M-3-10L1-32L6-32L3-10"/><path fill="#7ac52c" d="M1-19Q-18-12-22-30Q-4-33 1-19"/><path fill="url(#IDred)" d="M0-16C-37-30-27 29-6 24Q0 22 6 24C27 29 37-30 0-16"/><ellipse cx="-12" cy="-6" rx="4" ry="7" fill="white" opacity=".65" transform="rotate(25)"/>',
 heart:'<path d="M0 26C-9 16-40-1-24-17C-18-24-6-23 0-12C6-23 18-24 24-17C40-1 9 16 0 26" fill="url(#IDred)" stroke="#ffedac" stroke-width="3"/><ellipse rx="6" ry="3" cx="-13" cy="-13" fill="#fff9eb" transform="rotate(-20)"/>',
 orb:'<circle cy="2" r="27" fill="url(#IDgold)"/><path d="M-26 9Q-18-8 5-10Q14-19 8-24Q-2-28-13-21Q-31-10-26 9M5-10Q21-2 20 20Q6 36-14 24Q-25 18-26 9Q-5 25 5-10" fill="url(#IDblue)"/><ellipse cx="-5" cy="-12" rx="11" ry="6" fill="#fff" opacity=".8"/>',
 seagull:'<path d="M-35-14Q-18-19 0-2Q13-17 35-12Q16-10 0 10Q-20-11-35-14" fill="#fffef4" stroke="#425374" stroke-width="2.3"/>',
 fish:'<path d="M-16 0L-32-18L-31 16Z" fill="#ed7e0b"/><ellipse cx="3" rx="24" ry="15" fill="url(#IDgold)"/><path d="M-4-14Q-11 0-4 14M7-14Q0 0 7 14" stroke="white" stroke-width="6" fill="none"/><circle cx="16" cy="-3" r="4" fill="#170e32"/>',
 star:'<path fill="url(#IDgold)" stroke="#ffe29a" stroke-width="2.2" stroke-linejoin="round" d="M0-28L9-10L30-7L15 7L18 27L0 17L-19 27L-15 6L-30-7L-9-10Z"/><path d="M0-24L-4-6L-22-6L-7-10Z" fill="#fff"/>',
 flower:'<g fill="url(#IDred)">'+Array.from({length:6},(_,i)=>'<circle cy="-15" r="13" transform="rotate('+i*60+')"/>').join('')+'<circle r="9" fill="#ffda28"/></g>',
 moon:'<path d="M13-26A27 27 0 1 0 19 25Q-18 5 13-26" fill="#fffbb5" stroke="#ffda4c" stroke-width="2"/>',
 button:'<circle r="21" fill="url(#IDgold)" stroke="#6f3811" stroke-width="3"/><circle r="16" stroke="#fff2a7" stroke-width="3" fill="none"/><circle r="3" cx="-5" fill="#7c360e"/><circle r="3" cx="5" fill="#7c360e"/>',
 cherry:'<path d="M-13 8Q-14-7 5-28Q5-18 14 6" stroke-width="4" fill="none" stroke="#5f9211"/><circle cx="-13" cy="7" r="16" fill="url(#IDred)"/><circle cx="13" cy="9" r="16" fill="url(#IDred)"/>',
 leaf:'<path fill="#8bd71e" d="M-24 22Q-26-19 25-24Q27 13-24 22"/><path d="M-24 22L12-12" fill="none" stroke="#426e00" stroke-width="3"/>'
}
export function scene(l,right){
 const pic='puzzle'+l.preset,id=right?'picB':'picA'
 const src=globalThis.gallery?.[pic]||({"puzzle2": "/arcade/art/fb8d539a154a.webp", "puzzle0": "/arcade/art/1b15983ac1ff.webp", "panda": "/arcade/art/e55eebc8b58f.webp", "puzzle1": "/arcade/art/de31aa1caf06.webp", "sky": "/arcade/art/a5757872f9c1.webp"})[pic]
 const colors={red:['#ff9471','#f71735','#9d0024'],gold:['#fff590','#ffc625','#e86b06'],blue:['#8dffff','#0ab1f9','#163cba']}
 const defs=Object.entries(colors).map(([key,c])=>`<radialGradient id="${id}${key}" cx=".33" cy=".28" r=".8"><stop stop-color="${c[0]}"/><stop offset=".56" stop-color="${c[1]}"/><stop offset="1" stop-color="${c[2]}"/></radialGradient>`).join('')
 const marks=spots(l).map(([x,y],k)=>{
  if(!!(k%2)!==right)return ''
  const size=[1.02,.92,.80][l.preset]
  return `<g transform="translate(${x} ${y}) scale(${size}) rotate(${[0,-17,6,-9,12,3][k]})" data-detail="${k}">${forms[layouts[l.preset][k]].replaceAll('ID',id)}</g>`
 }).join('')
 return `<img src="${src}" draggable="false" alt="${['Piknik di kebun','Istana pasir','Toko roti'][l.preset]}"><svg aria-hidden="true" class="pic" viewBox="0 0 800 600" preserveAspectRatio="none"><defs>${defs}</defs>${marks}</svg>`
}

export function mount({el,g,l,asset}){
 const panel=(k,b)=>`<div class="picture" data-pic="${k}">${asset(k+l.slot)?'<img src="'+asset(k+l.slot)+'" draggable="false" alt="Gambar puzzle">':scene(l,b)}<div class="marks"></div></div>`
 el.innerHTML=`<div class="hud"><div>Temuan <b id="found"></b></div><div>Waktu <b id="time"></b></div><div>Salah <b id="wrong"></b></div></div><div class="pair">${panel('left',false)}${panel('right',true)}</div><p class="hint">Sentuh bagian yang berbeda di salah satu gambar · <span id="score"></span> poin</p>`
}
export function frame({set,c,ms,remaining}){set('#time',(c.up?Math.floor(ms/1000):Math.ceil(remaining/1000))+'s')}
export function update(x,sound){
 const {g,l,el,set,fx}=x,all=spots(l)
 set('#score',g.score);set('#found',g.found.length+'/'+all.length);set('#wrong',g.miss+'/'+l.hearts);frame(x)
 for(const row of el.querySelectorAll('.marks')){
  row.innerHTML=g.found.map(j=>`<i style="left:${all[j][0]/8}%;top:${all[j][1]/6}%;width:${l.radius/4}%"></i>`).join('')
  if(sound&&!g.last.hit)row.insertAdjacentHTML('beforeend',`<b style="left:${g.last.x/8}%;top:${g.last.y/6}%">×</b>`)
 }
 if(sound){
  fx(g.last.hit?'stack':'miss')
  if(x.motion&&g.last.hit)for(const mark of el.querySelectorAll('.marks i:last-child'))mark.animate([{scale:1.18,opacity:.5},{scale:1,opacity:1}],{duration:260})
 }
}
export function press(e,x){
 const hit=e.target.closest('.picture');if(!hit)return
 e.preventDefault()
 const r=hit.getBoundingClientRect()
 x.send({x:Math.round(800*(e.clientX-r.left)/r.width),y:Math.round(600*(e.clientY-r.top)/r.height)})
}

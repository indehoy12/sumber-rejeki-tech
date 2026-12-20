import {keeper,bonusZone,flight,wait} from './rules.mjs'
let pos=[.5,.46],drag=null,played=-1
const ballSvg=`<svg viewBox="0 0 100 100"><defs><radialGradient id="leather" cx=".36" cy=".25" r=".85"><stop stop-color="white"/><stop offset=".55" stop-color="#f0f4ff"/><stop offset="1" stop-color="#7293c9"/></radialGradient></defs><circle cx="50" cy="50" r="49" fill="url(#leather)"/><g stroke="#1f2546" stroke-width="1.5" fill="#152043"><path d="M47 29L67 42 60 65 36 65 29 42Z M12 20L30 6 42 9 29 22Z M4 67L12 59 25 75 21 88Q12 82 4 67M69 79L86 64 95 68Q90 83 70 94Z M74 10Q90 19 94 36L80 32 71 20Z M36 96L46 88 63 97Q46 100 36 96"/><path d="M47 29L29 22M67 42L80 32M60 65L69 79M36 65L25 75M29 42L12 59M46 88L25 75M69 79L46 88M12 20L1 45 12 59M42 9L71 20M94 36L86 64" fill="none" opacity=".5"/></g></svg>`
function aim(x,y){
 pos=[x,y];const cross=document.querySelector('#cross')
 if(!cross)return
 cross.style.left=x*100+'%';cross.style.top=y*100+'%'
}
function coords(e){
 const r=document.querySelector('.goalbox').getBoundingClientRect()
 return [(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height]
}
export function mount({el,l,g,send,asset}){
 const goalie=`<img draggable="false" src="${asset('goalie')||globalThis.gallery?.keeper||'/arcade/art/9aef1ff970f0.webp'}" alt="Kiper">`
 const ballArt=asset('ballArt')?'<img alt="" draggable="false" src="'+asset('ballArt')+'">':ballSvg
 drag=null;played=-1
 el.innerHTML=`<div class="hud"><div>Gol <b id="score"></b></div><div>Waktu <b id="time"></b></div><div>Bola <b id="balls"></b></div></div>
 <div class="pitch"><div class="kickdots" aria-hidden="true">${Array.from({length:l.shots},(_,j)=>`<i class="${j<g.turn?((g.kicks?.[j]??g.details?.[j]?.goal)?'yes':'no'):''}"></i>`).join('')}</div><div class="goalbox"><div class="net"></div><i id="mark"></i><div id="keeper">${goalie}</div><div id="cross"></div></div>
 <div class="spot"></div><div id="shadow"></div><button aria-label="Bola" id="ball">${ballArt}</button><div id="cheer" role="status"></div></div>
 <p class="hint">Bidik gawang · Lingkaran kuning +${l.bonus} poin · Target ${l.goal} gol</p>`
 aim(.5,.46)
 el.addEventListener('pointermove',e=>{if(!drag&&e.pointerType!=='mouse')return
 const [x,y]=coords(e);if(drag||x>=0&&x<=1&&y>=0&&y<=1)aim(x,y)
 })
 const release=()=>{drag=null;aim(.5,.46)}
 el.addEventListener('pointercancel',release)
 el.addEventListener('lostpointercapture',release)
 // A simple tap also works without dragging from the ball.
 if(!window.PointerEvent){
  el.querySelector('.goalbox').addEventListener('click',e=>{
   const [x,y]=coords(e)
   send({x,y})
  })
 }
 el.addEventListener('pointerup',e=>{
  if(drag!==e.pointerId)return
  drag=null;const [x,y]=coords(e)
  if(y<1.44&&x>=-.3&&x<=1.3&&y>=-.6)send({x,y})
  aim(.5,.46)
 })
}
export function press(e,x){
 if(x.ms<x.g.since||x.g.due!=null)return
 if(e.target.closest('#ball')){e.preventDefault();drag=e.pointerId
  try{x.el.setPointerCapture?.(drag)}catch{drag=null}
  return}
 if(e.target.closest('.goalbox')){e.preventDefault();const [a,b]=coords(e);x.send({x:a,y:b})}
}
export function key(e,x){
 if(e.code==='Space'||e.key==='Enter'){e.preventDefault();x.send({x:pos[0],y:pos[1]})}
 if(e.key.startsWith('Arrow')){
  e.preventDefault()
  const k=e.key.slice(5)
  aim(Math.min(.96,Math.max(.04,pos[0]+(k==='Right'?.055:k==='Left'?-.055:0))),Math.min(.9,Math.max(.1,pos[1]+(k==='Down'?.14:k==='Up'?-.14:0))))
 }
}
export function update(x,sound){if(sound)x.fx('stack');frame(x)}
export function frame({g,l,c,ms,remaining,$,set,fx,motion}){
 const shot=g.last,dt=shot?ms-shot.at:Infinity,flying=dt<wait,arrived=dt>=flight
 const k=$('#keeper'),ball=$('#ball'),shade=$('#shadow'),mark=$('#mark')
 const [u,v]=bonusZone(Math.max(0,g.turn-(flying?1:0)))
 mark.style.left=u*100+'%';mark.style.top=v*100+'%'
 const t=flying?Math.max(0,Math.min(dt/flight,1)):0
 const x=flying?50+84*(shot.x-.5)*t:50,y=flying?82+(9+44*shot.y-82)*t-26*t*(1-t):82
 const rebound=flying&&arrived&&shot.saved?Math.min(1,(dt-flight)/600):0
 const scale=1-.61*t+rebound*.5
 ball.style.left=(x+rebound*(shot?.x<.5?-9:9))+'%';ball.style.top=(y+(85-y)*rebound*rebound)+'%'
 ball.style.transform=`translate(-50%,-50%) scale(${scale}) rotate(${t*410}deg)`
 shade.style.left=x+'%';shade.style.top=(88-37*t)+'%';shade.style.transform='translate(-50%,-50%) scale('+scale+')'
 k.style.left=100*(flying&&arrived?shot.k:keeper(l,ms))+'%'
 const dive=flying&&motion?Math.sin(Math.min(1,dt/1250)*Math.PI):0
 k.style.transform=`translate(-50%,-${dive*(shot?.y<.4?18:3)}%) rotate(${(shot?.x<shot?.k?-1:1)*dive*24}deg)`
 $('#cross').hidden=flying
 if(flying&&arrived&&played!==g.turn){played=g.turn
  const dot=$('.kickdots i:nth-child('+g.turn+')')
  if(dot)dot.className=shot.goal?'yes':'no'
  if(motion){
   $('#cheer').animate([{translate:'0 16px',opacity:.15},{translate:'0 0',opacity:1}],{duration:175})
   if(shot.goal)$('.net').animate([{translate:'0 0'},{translate:'0 -2%'},{translate:'0 1%'},{translate:'0 0'}],{duration:380})
  }
  fx(shot.goal?shot.bonus?'goal':'perfect':'miss')}
 set('#cheer',flying&&arrived?shot.label:'')
 set('#score',(g.goals-(flying&&!arrived&&shot.goal?1:0))+'/'+l.goal)
 set('#balls',Math.min(l.shots,g.turn+(flying?0:1))+'/'+l.shots)
 set('#time',(c.up?Math.floor(ms/1000):Math.ceil(remaining/1000))+'s')
}

import { prefs } from '../../../arcade/device.mjs'
import {state,asset} from './link.mjs'
const game=8
const defaultMusic=()=>globalThis.gallery?.theme||'/arcade/art/7c2ae11c3000.mp3'
export let muted=prefs.getItem('srt-tts18-silent')==='1'
let track,clip,url='',context,watch,noise,canPlay=false
const gainOf=n=>Math.max(0,Math.min(1,n/100))
function background(){
 if(!state||!canPlay)return
 const wanted=asset('music')||defaultMusic()
 const v=muted||document.hidden||state.phase==='paused'?0:gainOf(state.c.music)
 if(wanted!==url){track?.pause();track=null;url=wanted}
 if(!v){track?.pause();return}
 if(!track){track=new Audio(url);track.loop=true}
 track.volume=v*(state.phase==='play'?.78:state.phase==='result'?.46:1)
 if(track.paused&&!track.error)track.play().catch(()=>{})
}
function wake(){
 if(!window.AudioContext)return
 context??=new AudioContext()
 if(context.state==='suspended')context.resume().catch(()=>{})
}
export function unlock(){
 if(muted)return
 canPlay=true
 wake()
 if(!watch){
  watch=setInterval(background,250)
  document.addEventListener('visibilitychange',background)
 }
 background()
}
export function toggle(){
 muted=!muted;prefs.setItem('srt-tts18-silent',muted?'1':'0')
 if(muted){background();context?.suspend().catch(()=>{})}else unlock()
}
export function stopClip(){
 clip?.pause();clip=null
 if(context&&!watch){context.close().catch(()=>{});context=null;noise=null}
}
function tone(f,dt,len,amp,shape='sine',end=f){
 const start=context.currentTime+dt,osc=context.createOscillator(),gain=context.createGain()
 osc.type=shape;osc.frequency.setValueAtTime(f,start);osc.frequency.exponentialRampToValueAtTime(end,start+len*.84)
 gain.gain.setValueAtTime(.00001,start);gain.gain.linearRampToValueAtTime(amp,start+.005)
 gain.gain.exponentialRampToValueAtTime(.00001,start+len)
 osc.connect(gain).connect(context.destination);osc.start(start);osc.stop(start+len+.015)
}
function rush(f,len,amp,attack=.009){
 if(!noise){
  const rate=context.sampleRate;noise=context.createBuffer(1,rate*2,rate)
  const samples=noise.getChannelData(0)
  for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
 }
 const source=context.createBufferSource(),filter=context.createBiquadFilter(),gain=context.createGain(),t=context.currentTime
 source.buffer=noise;filter.type='bandpass';filter.frequency.value=f;filter.Q.value=.84
 gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(amp,t+attack);gain.gain.exponentialRampToValueAtTime(.0001,t+len)
 source.connect(filter).connect(gain).connect(context.destination);source.start(t);source.stop(t+len+.01)
}
const pitch={8:294,9:349,10:262,16:293.66,14:349.23}[game]
const themes={
 8:[0,7,12,16,19,24],9:[0,4,12,7,16,19,24],10:[4,7,9,12,16,19],16:[7,7,12,16,14,16,19],14:[0,4,7,12,16,19,24,28]
}
const sounds={click:[14],perfect:[7,12,16],goal:[0,7,12,19],combo:[7,11,14,19],count:[0],go:[7,19],pause:[7,2],resume:[2,7],warn:[14],victory:themes[game],fail:[7,5,2,-5],miss:[0,-5]}
export function fx(kind,preview=null){
 if(document.hidden)return
 if((muted&&!preview)||!state)return
 const v=gainOf(preview?preview.volume:state.c.effects)
 if(!v)return
 const custom=preview?preview.url:asset(kind)
 if(custom||kind==='music'){
  const sound=new Audio(custom||defaultMusic());sound.volume=v
  sound.play().catch(()=>{})
  if(preview)clip=sound
  return sound
 }
 if(preview)wake()
 if(!context)return
 if(kind==='stack'){
  if(game===16){rush(560,.21,v*.49);tone(175,0,.32,v*.48,'sine',42);return}
  if(game===9){tone(407,0,.155,v*.30,'sine',1300);tone(1050,.034,.11,v*.11,'triangle',1600);return}
  if(game===10){tone(784,0,.41,v*.25);tone(1175,.076,.49,v*.22);return}
  if(game===14){rush(1800,.78,v*.19,.16);tone(262,0,.68,v*.23,'triangle',1047);return}
  rush(1350,.11,v*.18);tone(285,0,.115,v*.27,'triangle',182);return
 }
 if(kind==='click'&&game===14){tone(830,0,.09,v*.18,'triangle',485);rush(2400,.045,v*.1);return}
 if(kind==='click'&&game===8){tone(1310,0,.056,v*.1,'triangle',800);return}
 if(game===16&&kind==='go'){tone(1720,0,.32,v*.11,'sine',2150);tone(2134,.08,.24,v*.09);return}
 if(game===16&&['goal','perfect','victory'].includes(kind)){rush(665,1.9,v*.53,.14);rush(1550,1.74,v*.18,.20)}
 if(kind==='miss'){tone(225,0,.29,v*.24,'triangle',58);return}
 const short=['warn','click','count'].includes(kind)
 const win=['perfect','goal','combo','victory'].includes(kind)
 ;(sounds[kind]||[]).forEach((n,i)=>{
  const at=i*(game===14?.078:.106),freq=pitch*2**(n/12)
  tone(freq,at,short?.135:win?.61:.34,v*.20,game===9||game===16?'triangle':'sine')
  if(win){tone(freq*2,at,.24,v*.041);tone(freq*.5,at+.12,.47,v*.064,'triangle')}
 })
}

import { prefs } from '../../../arcade/device.mjs'
import {state,asset} from './link.mjs'
let clip
export function stopClip(){clip?.pause();clip=null;if(ac&& !loop){ac.close().catch(()=>{});ac=null}}
let ac,loop,tick=0,customMusic,src=''
export let muted=prefs.getItem('srt-tower-silent')==='1'
const patterns={click:[780],stack:[294,440],perfect:[659,988,1319],goal:[523,659,784,1047,1319],combo:[784,988,1175,1568],miss:[350,277,208],count:[523],go:[659,988],pause:[494,330],resume:[330,494],warn:[880],victory:[523,659,784,1047,784,1047,1319],fail:[494,440,349,294]}
function note(hz,dt,duration,amp,type='sine',attack=.014){
 if(!ac||!amp)return
 const start=ac.currentTime+dt,osc=ac.createOscillator(),gain=ac.createGain()
 osc.type=type;osc.frequency.value=hz
 gain.gain.setValueAtTime(.00001,start);gain.gain.linearRampToValueAtTime(amp,start+attack);gain.gain.exponentialRampToValueAtTime(.0001,start+duration)
 osc.connect(gain).connect(ac.destination);osc.start(start);osc.stop(start+duration+.01)
}
// A short marimba phrase with muted plucks underneath.
const hz=n=>440*Math.pow(2,(n-69)/12)
const harmony=[[50,57,66,69],[47,54,62,66],[43,50,59,62],[45,52,61,64]]
const line=[74,78,81,0,86,0,81,0,83,81,78,0,74,0,71,0,79,0,83,0,86,83,81,79,76,0,81,0,73,0,76,0]
function beat(v,idx=tick++,at=0){
 const i=idx%32,c=harmony[Math.floor(i/8)]
 if(i%4===0)note(hz(c[i%8?1:0]),at,.73,v*.26,'sine',.026)
 if(i%4===2)c.slice(2).forEach((n,j)=>note(hz(n),at+j*.025,.27,v*.075,'triangle',.012))
 if(line[i]){
 const f=hz(line[i])
 note(f,at,.65,v*.16,'sine',.009);note(2*f,at,.13,v*.028)
 }
}
function background(){
 if(!state||!ac)return
 const v=muted||document.hidden||state.phase==='paused'?0:state.c.music/100*(state.phase==='play'?.78:state.phase==='result'?.48:1)
 const url=asset('music')
 if(src!==url){customMusic?.pause();customMusic=null;src=url;if(url){customMusic=new Audio(url);customMusic.loop=true}}
 if(customMusic){customMusic.volume=v;if(v&&customMusic.paused)customMusic.play().catch(()=>{});if(!v)customMusic.pause();return}
 if(v&&ac.state==='running')beat(v)
}
export function unlock(){
 if(!window.AudioContext||muted)return
 ac??=new AudioContext();if(ac.state==='suspended')ac.resume().catch(()=>{})
 if(!loop){loop=setInterval(background,210);background()}
}
export function toggle(){
 muted=!muted;prefs.setItem('srt-tower-silent',muted?'1':'0');if(!muted)unlock();background()
 if(muted)ac?.suspend()
}
export function fx(k,preview=null){
 if(document.hidden)return
 if((muted&&!preview)||!state)return
 const v=(preview?preview.volume:state.c.effects)/100
 if(!v)return
 const url=preview?preview.url:asset(k)
 if(url){const audio=new Audio(url);audio.volume=v;audio.play().catch(()=>{});if(preview)clip=audio;return audio}
 if(preview){ac??=new AudioContext();ac.resume().catch(()=>{})}
 if(!ac)return
 if(k==='stack')note(123,0,.21,v*.39,'triangle',.004)
 if(k==='music'){for(let i=0;i<16;i++)beat(v,i,i*.25);return}
 const fast=['warn','click','stack'].includes(k)
 const good=k==='perfect'||k==='goal'||k==='combo'||k==='victory'
 ;(patterns[k]||[]).forEach((f,i)=>{
 const at=i*(fast?.031:.105)
 note(f,at,fast?.105:good?.71:.3,v*.21)
 if(good){note(2*f,at,.22,v*.041);note(f,at+.2,.5,v*.055)}
 else if(fast)note(f*.5,at,.09,v*.12)
 })
}

document.addEventListener('visibilitychange',()=>{
 if(document.hidden){clip?.pause();customMusic?.pause();ac?.suspend().catch(()=>{})}
 else if(!muted&&loop){ac?.resume().catch(()=>{});background()}
})

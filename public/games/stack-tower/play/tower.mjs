import {predict,SETTLE} from './engine.mjs'
// Orthographic projection in world units. A floor spans one unit before trimming.
const H=.305,SLOPE=.403,LIFT=.14
const palettes=[[195,11,40,171,207,260,326,358,24,48,153],[234,268,319,350,21,36,12,330,287,250],[222,201,184,161,138,178,193,207]]
export const colors=['Kota Pelangi','Langit Senja','Laguna']
const clamp=x=>Math.max(0,Math.min(1,x))
const mix=(a,b,p)=>a+(b-a)*p
const curve=p=>1-(1-clamp(p))**3
const hue=(p,i)=>palettes[p][i%palettes[p].length]
const color=(h,l,s=90)=>'hsl('+h+' '+s+'% '+l+'%)'
const iso=(x,z,y)=>[x-z,(x+z)*SLOPE-y]
function plane(b,y){
 const x=b.x-b.w/2,z=b.z-b.d/2
 return [iso(x,z,y),iso(x+b.w,z,y),iso(x+b.w,z+b.d,y),iso(x,z+b.d,y)]
}
function shape(ctx,pts,fill,edge,thickness=.007){
 ctx.beginPath();ctx.moveTo(...pts[0])
 for(let k=1;k<pts.length;k++)ctx.lineTo(...pts[k])
 ctx.closePath()
 if(fill){ctx.fillStyle=fill;ctx.fill()}
 if(edge){ctx.strokeStyle=edge;ctx.lineWidth=thickness;ctx.stroke()}
}
function gradient(ctx,x1,y1,x2,y2,...values){
 const g=ctx.createLinearGradient(x1,y1,x2,y2)
 values.forEach((v,i)=>g.addColorStop(i/(values.length-1),v))
 return g
}
function pad(b,p){return {...b,w:b.w+p*2,d:b.d+p*2}}
function glass(ctx,len,h,lit,lite){
 const count=Math.min(4,Math.floor((len-.025)/.215))
 if(!count||h<.2||lite)return
 const w=Math.min(.142,len/count*.68)
 for(let i=0;i<count;i++){
  const mid=(i+.5)*len/count,x=mid-w/2,y=-h+.076
  ctx.fillStyle='#17366945';ctx.fillRect(x+.008,y+.019,w,.147)
  ctx.fillStyle=lit?'#fffdf0':'#d5edff'
  ctx.beginPath();ctx.roundRect(x,y,w,.154,.021);ctx.fill()
  ctx.fillStyle=gradient(ctx,x,y,x+w,y+.128,'#102f76','#1657a7',lit?'#58d9ff':'#329ff0')
  ctx.beginPath();ctx.roundRect(x+.012,y+.012,w-.024,.126,.014);ctx.fill()
  shape(ctx,[[x+.021,y+.127],[x+.052,y+.127],[x+w-.017,y+.049],[x+w-.017,y+.019]],'#b8ecff66')
  ctx.fillStyle=lit?'#ffe4b4':'#a1c8ed';ctx.fillRect(x-.008,y+.143,w+.016,.022)
  ctx.fillStyle=lit?'#fff':'#eaf8ff';ctx.fillRect(x-.008,y+.14,w+.016,.009)
 }
}
function slab(ctx,b,y,h,tint,lite,trim=false,foundation=false){
 const roof=plane(b,y+h),foot=plane(b,y)
 // Both façades share the corner but reflect different amounts of sky light.
 for(let side=0;side<2;side++){
  const a=side?2:3,wide=side?b.d:b.w,light=side?0:1
  ctx.save()
  ctx.transform(1,side?-SLOPE:SLOPE,0,1,...foot[a])
  ctx.fillStyle=gradient(ctx,0,-h,0,0,color(tint,36+light*13),color(tint,52+light*10),color(tint,43+light*8))
  ctx.fillRect(-.001,-h,wide+.002,h)
  ctx.fillStyle=gradient(ctx,0,0,wide,0,'#fff4','#ffffff00','#00000000','#13127b22')
  ctx.fillRect(0,-h,wide,h)
  ctx.fillStyle=light?'#ffedc3':'#a2cbef';ctx.fillRect(0,-h,wide,.032)
  ctx.fillStyle=light?'#fffdf2':'#e4f7ff';ctx.fillRect(0,-h,wide,.016)
  ctx.fillStyle='#1427633d';ctx.fillRect(0,-.021,wide,.021)
  if(!trim)glass(ctx,wide,h,light,lite)
  ctx.restore()
 }
 shape(ctx,roof,gradient(ctx,...roof[0],...roof[2],color(tint,79),color(tint,62),color(tint,56)),foundation?'#fffff1':'#fffeed',.011)
 if(Math.min(b.w,b.d)>.14&&!trim){
  shape(ctx,plane(pad(b,-.042),y+h),null,'#1d407a46',.008)
  shape(ctx,plane(pad(b,-.052),y+h),null,'#ffffff68',.006)
  if(foundation||Math.min(b.w,b.d)>.34){
   ctx.save();ctx.transform(1,SLOPE,-1,SLOPE,...iso(b.x,b.z,y+h))
   const radius=Math.min(.12,b.w/4,b.d/4)
   ctx.strokeStyle='#ffffffa6';ctx.lineWidth=.014
   ctx.beginPath();ctx.arc(0,0,radius,0,Math.PI*2);ctx.stroke()
   ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(0,0,.025,0,Math.PI*2);ctx.fill();ctx.restore()
  }
 }
}
function cloud(ctx,x,y,size){
 ctx.save();ctx.translate(x,y);ctx.scale(size,size)
 for(const [u,v,r] of [[-.59,.04,.38],[.56,.08,.39],[.18,-.06,.49],[-.18,.12,.59]]){
  const g=ctx.createRadialGradient(u-r*.25,v-r*.48,r*.24,u,v,r)
  g.addColorStop(0,'#ffffff');g.addColorStop(.6,'#eefaff');g.addColorStop(1,'#acd9ff')
  ctx.fillStyle=g;ctx.beginPath();ctx.arc(u,v,r,0,Math.PI*2);ctx.fill()
 }
 ctx.restore()
}
function base(ctx,lite){
 const platform={x:0,z:0,w:1.16,d:1.16}
 if(!lite){cloud(ctx,-.63,.48,.64);cloud(ctx,.55,.52,.68);cloud(ctx,.06,.76,.54)}
 slab(ctx,pad(platform,-.04),-.63,.24,222,lite,true)
 slab(ctx,platform,-.41,.115,40,lite,true)
}
// Detached material is rotated in 3D about its own centre, under gravity.
function fall(ctx,last,age,tint,lite){
 const b=last.trim
 if(!b||age>920)return
 const sec=age/1000,sign=Math.sign(last.offset),along=last.axis==='x'
 const rad=-sign*sec*3.2,co=Math.cos(rad),si=Math.sin(rad)
 const y=(last.height+(last.ok?0:1))*H-H/2+LIFT-5.4*sec*sec
 const v=[]
 for(let k=0;k<8;k++){
  let x=(k&1?.5:-.5)*b.w,z=(k&2?.5:-.5)*b.d,up=(k&4?.5:-.5)*H
  const horiz=along?x:z,receding=horiz*co-up*si+sign*sec*.56
  if(along)x=receding;else z=receding
  x+=b.x;z+=b.z;up=y+horiz*si+up*co
  v.push({pt:iso(x,z,up),depth:x+z+2*SLOPE*up})
 }
 ctx.save();ctx.globalAlpha=clamp((920-age)/300)
 const faces=[[0,1,3,2],[4,5,7,6],[0,1,5,4],[2,3,7,6],[0,2,6,4],[1,3,7,5]]
 faces.map((indices,i)=>({depth:indices.reduce((a,b)=>a+v[b].depth,0),pts:indices.map(k=>v[k].pt),i})).sort((a,b)=>a.depth-b.depth).forEach(f=>{
  shape(ctx,f.pts,color(tint,[33,67,41,51,56,43][f.i]),'#ffffff8a',.005)
 })
 ctx.restore()
}
function burst(ctx,b,y,age,perfect){
 const t=age/640
 if(t<0||t>=1)return
 ctx.save();ctx.globalAlpha=(1-t)**1.6
 shape(ctx,plane(pad(b,.05+t*.33),y),null,perfect?'#fff184':'white',.052*(1-t))
 if(perfect)for(let i=0;i<16;i++){
  const a=2*Math.PI*i/16,u=.52+t*(i%3*.13+.37)
  const [x,z]=iso(b.x+Math.sin(a)*u,b.z+Math.cos(a)*u,y+.46*Math.sin(t*3))
  const r=(1-t)*.068
  shape(ctx,[[x-r,z],[x-r*.24,z-r*.24],[x,z-r*1.32],[x+r*.24,z-r*.24],[x+r,z],[x+r*.24,z+r*.24],[x,z+r*1.32],[x-r*.24,z+r*.24]],i%2?'#fff':'#ffdc27','#ffffff',.005)
 }
 ctx.restore()
}
export function paint(canvas,s,ms,lite=false,still=false){
 const g=s.g,ctx=canvas.getContext('2d'),w=canvas.clientWidth,h=canvas.clientHeight
 if(!w||!h)return
 const ratio=Math.min(lite?1:2,window.devicePixelRatio||1,2600/w)
 if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)){
  canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio)
 }
 ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,w,h)
 ctx.lineJoin='round';ctx.lineCap='round'
 const last=g.last,age=last?ms-last.at:1e6,live=ms>=g.since&&!g.pending
 const prev=g.blocks.at(-1),prior=last?.ok?g.blocks.at(-2):prev,p=s.c.palette
 const ease=still?1:curve((age-105)/320),height=g.height-(last?.ok?1-ease:0)
 const x=mix(prior.x,prev.x,ease),z=mix(prior.z,prev.z,ease)
 const scale=Math.min(w/4.57,h/3.26)*Math.min(1.33,1+.27*(1-Math.max(prev.d,prev.w)))
 const anchor=h*(.57-.108*Math.min(1,height/3.5))
 const [dx,dy]=iso(x,z,height*H)
 ctx.translate(w/2-scale*dx,anchor-scale*dy)
 ctx.scale(scale,scale)
 if(height<6)base(ctx,lite)
 if(!still&&last?.trim&&last.offset<0)fall(ctx,last,age,hue(p,last.height+(last.ok?0:1)),lite)
 for(let i=Math.max(0,g.height-10);i<=g.height;i++){
  const obj=g.blocks[i],moving=i===g.height&&last?.ok&&age<115&&!still
  const shift=moving?LIFT*(1-(age/115)**2):0
  slab(ctx,obj,(i-1)*H+shift,H,hue(p,i),lite,false,i===0)
 }
 if(!still&&last?.ok)burst(ctx,prev,(g.height-1)*H,age-115,last.perfect)
 const hit=predict(s,ms)
 if(live){
  const y=g.height*H,quad=plane(prev,y)
  ctx.save()
  shape(ctx,quad,null);ctx.clip()
  shape(ctx,plane(hit.moving,y),'#10206959')
  ctx.restore()
  if(s.c.guide){
   const outline=hit.perfect?'#fffd8a':'#eeffff'
   shape(ctx,plane(pad(prev,.015),y),null,outline,hit.perfect?.036:.012)
   ctx.save();ctx.setLineDash([.047,.04]);ctx.lineWidth=.012;ctx.strokeStyle='#ffffffcf'
   ctx.beginPath()
   for(const direction of [-1,1]){
    const pt=iso(prev.x+(hit.axis==='x'?direction*hit.travel:0),prev.z+(hit.axis==='z'?direction*hit.travel:0),y)
    if(direction<0)ctx.moveTo(...pt);else ctx.lineTo(...pt)
   }
   ctx.stroke();ctx.restore()
  }
  const rise=still?0:.065*(1-curve((ms-g.since)/160))
  slab(ctx,hit.moving,y+LIFT+rise,H,hue(p,g.height+1),lite)
  if(hit.perfect&&s.c.guide)shape(ctx,plane(hit.moving,y+LIFT+rise+H),null,'#fffc94',.027)
 }
 if(!still&&last?.trim&&last.offset>=0)fall(ctx,last,age,hue(p,last.height+(last.ok?0:1)),lite)
 return {hit,live}
}

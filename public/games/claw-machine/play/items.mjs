import {kinds,labels,CONTACT,DELIVERY,toys,predict} from './engine.mjs'
import {asset,esc} from './link.mjs'

// Atlas source rectangles in the 1254 × 1254 illustration. The original PNG stays intact.
const frames=[[67,7,505,611],[594,20,660,598],[25,625,550,629],[647,616,573,638]]
const atlas=()=>window.clawPictures?.plush||'/arcade/art/4dec4cd2d816.webp'
const library=new Map()
function imageFor(url){
 if(!url)return
 if(!library.has(url)){const image=new Image();image.src=url;library.set(url,image)}
 const img=library.get(url);return img.naturalWidth?img:null
}
export function preload(){
 imageFor(atlas())
 for(const key of [...kinds.map(k=>'item'+k),'playBg'])imageFor(asset(key))
}
export function plushIcon(i,url=asset('item'+kinds[i])){
 if(url)return `<img class="plushIcon" src="${esc(url)}" alt="${labels[i]}">`
 const [x,y,w,h]=frames[i]
 return `<svg class="plushIcon" role="img" aria-label="${labels[i]}" viewBox="${x} ${y} ${w} ${h}" overflow="hidden"><image href="${atlas()}" width="1254" height="1254"/></svg>`
}
const clamp=n=>Math.max(0,Math.min(1,n))
const smooth=n=>{n=clamp(n);return n*n*(3-2*n)}
function gradient(p,x,y,w,h,...colors){
 const g=p.createLinearGradient(x,y,x+w,y+h)
 colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));return g
}
function rect(p,x,y,w,h,r,fill,border='',width=2){
 p.beginPath();p.roundRect(x,y,w,h,r)
 if(fill){p.fillStyle=fill;p.fill()}
 if(border){p.lineWidth=width;p.strokeStyle=border;p.stroke()}
}
function oval(p,x,y,w,h,fill){
 p.beginPath();p.ellipse(x,y,w,h,0,0,Math.PI*2);p.fillStyle=fill;p.fill()
}
function star(p,x,y,r,col){
 p.beginPath()
 for(let i=0;i<10;i++){
  const a=i*Math.PI/5-Math.PI/2,l=i%2?r*.55:r
  p.lineTo(x+l*Math.cos(a),y+l*Math.sin(a))
 }
 p.closePath();p.fillStyle=col;p.fill();p.lineWidth=r*.15;p.strokeStyle=col;p.stroke()
}
function write(p,text,x,y,size,fill,border=null){
 p.font=`900 ${Math.round(size)}px Mont, sans-serif`;p.textAlign='center';p.textBaseline='middle'
 if(border){p.strokeStyle=border;p.lineWidth=size*.15;p.strokeText(text,x,y)}
 p.fillStyle=fill;p.fillText(text,x,y)
}
function chrome(p,x,y,length,horizontal=true){
 return gradient(p,x,y,horizontal?length:0,horizontal?0:length,'#27336d','#7190b9','#fff','#d9faff','#789bc0','#435688','#d4ebff','#6074ab')
}
function plush(p,i,x,y,d,angle=0){
 const custom=imageFor(asset('item'+kinds[i])),im=custom||imageFor(atlas())
 if(!im)return
 const [sx,sy,w,h]=custom?[0,0,im.naturalWidth,im.naturalHeight]:frames[i],scale=d/Math.max(w,h)
 p.save();p.translate(x,y);p.rotate(angle)
 p.drawImage(im,sx,sy,w,h,-w*scale*.5,-h*scale*.5,w*scale,h*scale);p.restore()
}
const colors=['#fe83ac','#fff2ad','#62ffec','#acb4ff','#f8affd','#72e1ff']
function drawShell(p,H,belt,rail,im){
 p.lineJoin='round'
 const sky=gradient(p,0,0,0,H,'#2d2f91','#7263df','#a698f8','#67ccff','#b0fffa')
 p.fillStyle=sky;p.fillRect(0,0,1000,H)
 if(im){
  const scale=Math.max(1000/im.width,H/im.height)
  p.drawImage(im,(1000-im.width*scale)/2,(H-im.height*scale)/2,im.width*scale,im.height*scale)
 }else{
  for(let i=0;i<62;i++){
   const x=23+(i*137)%952,y=120+((i*271)%987)/987*(H-240)
   if(i%5===0)star(p,x,y,9+i%11,'#fffcfd50')
   else oval(p,x,y,4,4,'#ffffff61')
  }
  for(let i=0;i<6;i++){
   const x=34+i*196
   p.fillStyle='#ffffff11';p.beginPath();p.moveTo(x,0);p.lineTo(x+55,0);p.lineTo(x-120,H);p.lineTo(x-230,H);p.fill()
  }
  for(let i=0;i<53;i++){
   const x=(i*79)%1060-30,y=belt-44+Math.cos(i*4)*24+i*1.45,r=24+(i%5)*7
   const g=p.createRadialGradient(x-r*.4,y-r*.4,2,x,y,r)
   g.addColorStop(0,'#fffdff');g.addColorStop(.27,colors[i%6]);g.addColorStop(1,'#a37bcf')
   oval(p,x,y,r,r,g)
  }
 }
 rect(p,0,0,1000,H,6,null,'#41166660',21)
 for(let x of [15,985]){
  rect(p,x-5,55,10,belt-70,5,'#edffff','#70e3fc',5)
  for(let y=95;y<belt;y+=48)oval(p,x+(x<500?12:-12),y,4,4,'#fffbc9')
 }
 rect(p,0,0,1000,rail+18,0,gradient(p,0,0,0,rail+18,'#423783','#22205e'))
 rect(p,0,rail-11,1000,25,3,chrome(p,0,rail-11,25,false))
 for(let i=0;i<26;i++)rect(p,5+i*40,6,25,7,3,i%2?'#ff96ec':'#92fafb')
 rect(p,0,belt+9,1000,H-belt,0,gradient(p,0,belt,0,H-belt,'#33336e','#262452','#835eb3'))
 rect(p,0,belt+10,1000,8,3,'#faffff')
 rect(p,0,H-17,1000,7,3,'#b4fff7')
}
function claw(p,x,y,op,scale,rail,lit){
 p.save()
 rect(p,x-14,rail,28,Math.max(2,y-rail),5,chrome(p,x-14,0,28),'#24346d',3)
 for(let cy=rail+20;cy<y-14;cy+=12)rect(p,x-18,cy,36,5,2,'#344376')
 rect(p,x-66,rail-21,132,55,14,gradient(p,0,rail-20,0,56,'#fff8fa','#fe71b1','#b61875'),'#742a6a',4)
 rect(p,x-43,rail-10,86,12,5,'#843675')
 for(let i=-1;i<=1;i++)oval(p,x+24*i,rail-4,6,5,lit?'#66ffb7':'#ffed89')
 rect(p,x-27,rail+28,54,14,6,chrome(p,x-27,0,54),'#272452',2)
 p.translate(x,y);p.scale(scale,scale);p.lineJoin=p.lineCap='round'
 for(const side of [-1,1]){
  p.save();p.scale(side,1)
  const elbow=73+op*27,tip=36+op*73
  p.beginPath();p.moveTo(22,9);p.bezierCurveTo(43,19,elbow,56,elbow,90);p.quadraticCurveTo(elbow+2,114,tip,143)
  for(const [width,col] of [[26,'#2b245b'],[19,gradient(p,0,10,0,135,'#c8edff','#fff','#697ab7','#e7f6ff','#6492c5')],[5,'#fff9']]){
   p.lineWidth=width;p.strokeStyle=col;p.stroke()
  }
  oval(p,elbow,90,15,15,'#3a2869');oval(p,elbow,90,11,11,'#95dcff');oval(p,elbow,90,6,6,'#4273a2')
  oval(p,tip,143,13,12,'#9c286f');oval(p,tip,141,10,9,'#ff69a4')
  p.restore()
 }
 rect(p,-46,-22,92,47,13,chrome(p,-46,0,92),'#302b6d',4)
 rect(p,-51,-16,102,24,9,gradient(p,0,-15,0,27,'#ffd0ed','#ff4699','#c01868'),'#8e2966',3)
 oval(p,0,-4,22,22,'#913777');oval(p,0,-5,18,18,'#fff5ab');star(p,0,-5,13,'#ff9c13')
 p.restore()
}
function hatch(p,H,y){
 const yellow=gradient(p,0,y,0,H-y,'#fff9b9','#ffb726','#f07812','#f9ac25')
 rect(p,-25,y,223,H-y+12,23,yellow,'#82295c',5)
 rect(p,-5,y+10,188,H-y+5,15,gradient(p,0,y,0,H-y,'#8d297d','#fa3690','#ff8dba'),'#ffe89a',4)
 rect(p,7,y+24,160,H-y-37,12,'#391b65','#ffebbc',5)
 const d=Math.min(47,(H-y-62)/2)
 for(let i=0;i<2;i++){
  const cy=y+40+d*(i+.13)
  p.beginPath();p.moveTo(54,cy);p.lineTo(87,cy+d*.45);p.lineTo(120,cy);p.strokeStyle=i?'#fff48d':'#ffc067';p.lineWidth=10;p.stroke()
 }
}
const cached=new WeakMap()
export function paint(canvas,s,ms,aim,lite=false){
 if(!canvas||canvas.clientWidth<5||canvas.clientHeight<5)return
 const scale=Math.min(2,lite?1:devicePixelRatio||1),W=Math.round(canvas.clientWidth*scale),height=Math.round(canvas.clientHeight*scale)
 const H=Math.max(490,Math.min(1510,1000*height/W)),rail=34,belt=H-Math.min(98,H*.123),size=Math.min(186,H*.255)
 const custom=imageFor(asset('playBg'))
 let shell=cached.get(canvas)
 if(!shell||shell.width!==W||shell.height!==height||shell.bg!==custom){
  canvas.width=W;canvas.height=height
  shell=document.createElement('canvas');shell.width=W;shell.height=height;shell.bg=custom
  const context=shell.getContext('2d');context.scale(W/1000,height/H)
  drawShell(context,H,belt,rail,custom);cached.set(canvas,shell)
 }
 const p=canvas.getContext('2d')
 p.setTransform(1,0,0,1,0,0);p.drawImage(shell,0,0)
 p.setTransform(W/1000,0,0,height/H,0,0);p.lineJoin='round';p.lineCap='round'
 const g=s.g,c=s.c,a=g.arm,l=c.levels[g.index],dt=a?Math.max(0,ms-a.at):0
 const candidate=!a&&c.guide?predict(s,ms,aim):null
 const lift=rail+Math.max(82,H*.15),rest=belt-size*.49-12,low=rest-size*.48
 const grip=a?.hit&&dt>=CONTACT
 const travel=grip?smooth((dt-1640)/550)-smooth((dt-2630)/470):0
 const open=1-smooth((dt-720)/240)+smooth((dt-(a?.hit?2140:1300))/245)
 const y=lift+(low-lift)*(smooth(dt/740)-smooth((dt-990)/650))
 const x=1000*(a?.x??aim)*(1-travel)+94*travel
 const led=!!candidate||!!grip
 const motion=s.c.motion&&!lite
 if(!a&&ms<g.time*1000){
  p.save()
  const glow=candidate?'#83ffb7':'#fff'
  if(c.guide){
   const w=l.zone*10
   p.fillStyle=candidate?'#cbffd755':'#ffffff20';p.fillRect(x-w,lift+20,w*2,belt-lift-20)
   p.strokeStyle=glow;p.lineWidth=4;p.setLineDash([12,12]);p.beginPath();p.moveTo(x,lift+20);p.lineTo(x,belt);p.stroke();p.setLineDash([])
  }
  p.beginPath();p.moveTo(x-18,low-37);p.lineTo(x,low-18);p.lineTo(x+18,low-37);p.strokeStyle='#6b2f89';p.lineWidth=14;p.stroke();p.strokeStyle=glow;p.lineWidth=8;p.stroke()
  p.restore()
 }
 const chunk=ms*l.speed/100%47
 for(let i=0;i<24;i++){
  const px=47*i-chunk
  oval(p,px,belt+31,10,10,'#141944');oval(p,px,belt+31,5,5,'#6f6ba7')
 }
 p.save();p.beginPath();p.rect(174,0,826,H);p.clip()
 for(const toy of toys(s,ms)){
  const tx=toy.x*1000,focus=candidate?.id===toy.id,removed=grip&&a.hit.id===toy.id
  if(removed)continue
  p.globalAlpha=clamp(Math.min((tx-166)/72,(1085-tx)/105))
  const bg=focus?'#19e1a6':'#eeedff'
  oval(p,tx,belt,93,13,'#2f216680')
  rect(p,tx-93,belt-6,186,20,10,focus?'#00b57d':'#ad92ef','#4f3578',3)
  rect(p,tx-91,belt-9,182,14,7,bg)
  if(focus){oval(p,tx,rest,size*.56,size*.56,'#a9ffbd52')}
  plush(p,toy.kind,tx,rest,size,motion?.025*Math.sin(ms/405+toy.id):0)
  const tagH=Math.min(49,H-belt-22)
  rect(p,tx-67,belt+13,134,tagH,tagH/2,focus?'#156754':'#492579',bg,3)
  write(p,'+'+c.points[toy.kind],tx,belt+15+tagH/2,Math.min(tagH*.75,34),'#ffffea')
 }
 p.restore()
 const rim=belt-size*.28
 oval(p,90,rim,106,32,'#ffc052');oval(p,90,rim,95,22,'#301f5e')
 if(grip&&dt<DELIVERY){
  const fall=clamp((dt-2190)/(DELIVERY-2190)),mx=(a.hit.x*1000-x)*(1-smooth((dt-CONTACT)/260))
  const sway=motion?Math.sin(travel*Math.PI)*.15:0
  plush(p,a.hit.kind,x+mx,y+size*.48+fall*fall*(H-y),size,sway)
 }
 claw(p,x,y,open,size/182,rail,led)
 hatch(p,H,rim)
 if(a&&((a.hit&&dt>=DELIVERY)||(!a.hit&&dt>=1070))){
  const delta=dt-(a.hit?DELIVERY:1070)
  const msg=a.hit?((a.hit.perfect?'Presisi! ':a.combo?'Combo! ':'')+'+'+a.value):'Luput!'
  write(p,msg,500,H*.46-(motion?delta*.03:0),Math.min(66,H*.085),a.hit?'#fff79c':'#fff','#611053')
  if(motion&&a.hit)for(let i=0;i<12;i++){
   const deg=i*.52,dist=75+delta*.38
   star(p,120+Math.cos(deg)*dist,rim+Math.sin(deg)*dist-delta*.11,8+i%6,colors[i%6])
  }
 }
}

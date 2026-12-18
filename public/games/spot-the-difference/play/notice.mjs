// Accessible, non-blocking notices. No native JavaScript confirmation boxes.
function srtAsk(title,detail,accept='Mengerti',back='',tone='info'){
 return new Promise(resolve=>{
  const d=document.createElement('dialog')
  d.className='srtDialog';d.setAttribute('aria-modal','true')
  d.innerHTML='<div class="srtCap"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v6m0 4v-.3"/></svg></div><h2></h2><p></p><div class="srtChoices"></div>'
  d.dataset.kind=tone
  if(tone==='ok')d.querySelector('path').setAttribute('d','M7.8 12.1l2.8 3 5.8-6.3')
  d.querySelector('h2').textContent=title
  d.setAttribute('aria-label',title)
  d.querySelector('p').textContent=detail
  const done=answer=>{if(!d.isConnected)return;d.close();d.remove();resolve(answer)}
  for(const [str,flag] of [[back,false],[accept,true]])if(str){
   const b=document.createElement('button');b.type='button';b.textContent=str;b.dataset.ok=flag
   b.onclick=()=>done(flag);d.lastElementChild.append(b)
  }
  d.oncancel=e=>{e.preventDefault();done(false)}
  d.addEventListener('keydown',e=>e.stopPropagation())
  d.addEventListener('pointerdown',e=>e.stopPropagation())
  document.body.append(d);d.showModal()
  d.querySelector('button').focus({preventScroll:true})
 })
}
function srtValidate(root=document){
 let pending=false
 root.addEventListener('invalid',e=>{
  e.preventDefault()
  if(pending)return
  pending=true
  const f=e.target
  const label=f.labels?.[0]?.firstChild?.textContent?.trim()?.slice(0,64)||f.placeholder||'Kolom ini'
  const info=f.validity.valueMissing?'wajib diisi.':f.type==='email'?'harus berupa alamat email yang valid.':f.type==='number'?'harus berupa angka dalam rentang '+(f.min||'0')+' hingga '+(f.max||'batas yang ditentukan')+'.':f.id?.startsWith('pin')?'harus terdiri dari enam angka.':'belum sesuai format.'
  srtAsk('Periksa isian',label+' '+info,'Perbaiki','','warn').then(()=>{pending=false;if(f.isConnected)f.focus()})
 },true)
}
if(!globalThis.srtAsk){
 globalThis.srtAsk=srtAsk
 srtValidate()
}

export {srtAsk,srtValidate}

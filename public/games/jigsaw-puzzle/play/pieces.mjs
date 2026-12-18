/**
 * jigsaw.js — Geometri kepingan jigsaw (kenop bergerigi, beraneka bentuk & posisi).
 * Aturan sisi (arah tempuh) yang PENTING supaya tiap tepi antar dua kepingan
 * tetangga identik persis (dibuktikan lewat pengujian terpisah):
 *   - Sisi ATAS & KANAN kepingan  -> arah MAJU  (sama dengan arah kanonis kurva)
 *   - Sisi BAWAH & KIRI kepingan  -> arah MUNDUR (kebalikan arah kanonis kurva)
 * Kurva tiap tepi HANYA dihitung SEKALI (dengan RNG berseed dari posisi tepi),
 * lalu dibaca maju oleh satu kepingan dan mundur oleh kepingan tetangganya —
 * bukan dihitung ulang secara terpisah, supaya tidak ada celah/tumpang tindih.
 */


  function mulberry32(seed) {
    return function () {
      seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Kurva kanonis 1D (along-axis l:0..len, perp-axis p). sign>0 = kenop menonjol ke arah "p positif".
  function edgeLocalSegments(len, sign, rnd, depth) {
    // Ukuran pengait mengikuti sisi terpendek agar tidak bertabrakan.
    const unit = Math.min(len,depth), mid = len*(.45+.10*rnd())
    const w = unit*(.096+.019*rnd()), h = sign*unit*(.208+.024*rnd())
    const a = mid-w, b = mid-w*.54, c = mid+w*.54, d = mid+w
    return [
      {c1:[len*.12,0], c2:[mid-w*.15,-h*.15], end:[b,h*.20]},
      {c1:[b-w*.19,h*.33], c2:[a,h*.39], end:[a,h*.58]},
      {c1:[a,h*.86], c2:[mid-w*.58,h], end:[mid,h]},
      {c1:[mid+w*.58,h], c2:[d,h*.86], end:[d,h*.58]},
      {c1:[d,h*.39], c2:[c+w*.19,h*.33], end:[c,h*.20]},
      {c1:[mid+w*.15,-h*.15], c2:[len*.88,0], end:[len,0]}
    ]
  }
  function buildHEdge(xLeft, y, len, sign, seed, depth) { // kiri->kanan kanonis; sign>0 = kenop ke BAWAH
    const map = ([l, p]) => [xLeft + l, y + p];
    return edgeLocalSegments(len, sign, mulberry32(seed),depth).map((s) => ({ c1: map(s.c1), c2: map(s.c2), end: map(s.end) }));
  }
  function buildVEdge(x, yTop, len, sign, seed, depth) { // atas->bawah kanonis; sign>0 = kenop ke KANAN
    const map = ([l, p]) => [x + p, yTop + l];
    return edgeLocalSegments(len, sign, mulberry32(seed),depth).map((s) => ({ c1: map(s.c1), c2: map(s.c2), end: map(s.end) }));
  }
  function drawForward(ctx, segs) { for (const s of segs) ctx.bezierCurveTo(s.c1[0], s.c1[1], s.c2[0], s.c2[1], s.end[0], s.end[1]); }
  function drawBackward(ctx, segs, startPoint) {
    for (let i = segs.length - 1; i >= 0; i--) {
      const s = segs[i], prevEnd = i === 0 ? startPoint : segs[i - 1].end;
      ctx.bezierCurveTo(s.c2[0], s.c2[1], s.c1[0], s.c1[1], prevEnd[0], prevEnd[1]);
    }
  }

  /**
   * Bangun deskripsi lengkap sebuah puzzle rows x cols.
   * pieces[r][c].{top,right,bottom,left} = sign tepi dari sudut pandang piece(r,c):
   *   0 = lurus (batas gambar), +1/-1 = kenop/lekukan.
   */
  function buildLayout(rows, cols, seed) {
    const rnd = mulberry32(seed);
    const hE = []; for (let r = 0; r < rows - 1; r++) { hE.push([]); for (let c = 0; c < cols; c++) hE[r].push(rnd() < 0.5 ? 1 : -1); }
    const vE = []; for (let r = 0; r < rows; r++) { vE.push([]); for (let c = 0; c < cols - 1; c++) vE[r].push(rnd() < 0.5 ? 1 : -1); }
    const hKey = (r, c) => ((seed * 2654435761) >>> 0) + 5000 + r * 977 + c * 61;
    const vKey = (r, c) => ((seed * 2654435761) >>> 0) + 9000 + r * 977 + c * 61;
    const pieces = [];
    for (let r = 0; r < rows; r++) {
      const row = [];
      for (let c = 0; c < cols; c++) {
        row.push({
          r, c,
          top: r === 0 ? 0 : hE[r - 1][c],
          right: c === cols - 1 ? 0 : vE[r][c],
          bottom: r === rows - 1 ? 0 : hE[r][c],
          left: c === 0 ? 0 : -vE[r][c - 1],
        });
      }
      pieces.push(row);
    }
    return { rows, cols, pieces, hE, vE, hKey, vKey };
  }

  /** Jejak (trace) path satu kepingan ke ctx, dalam koordinat GLOBAL (X0,Y0)-(X1,Y1) = kotak nominalnya. */
  function tracePiece(ctx, layout, r, c, X0, Y0, X1, Y1) {
    const { hKey, vKey } = layout;
    const p = layout.pieces[r][c];
    ctx.moveTo(X0, Y0);
    if (p.top === 0) ctx.lineTo(X1, Y0); else drawForward(ctx, buildHEdge(X0, Y0, X1 - X0, p.top, hKey(r - 1, c),Y1-Y0));
    if (p.right === 0) ctx.lineTo(X1, Y1); else drawForward(ctx, buildVEdge(X1, Y0, Y1 - Y0, p.right, vKey(r, c),X1-X0));
    if (p.bottom === 0) ctx.lineTo(X0, Y1); else drawBackward(ctx, buildHEdge(X0, Y1, X1 - X0, p.bottom, hKey(r, c),Y1-Y0), [X0, Y1]);
    if (p.left === 0) ctx.lineTo(X0, Y0); else drawBackward(ctx, buildVEdge(X0, Y0, Y1 - Y0, -p.left, vKey(r, c - 1),X1-X0), [X0, Y0]);
  }

export {buildLayout,tracePiece,mulberry32}

// Papan dan rak berbagi path serta skala gambar yang sama.
const W=1500,H=1000,cache=new Map()
export function sceneURL(level,custom){
 return custom||window.oceanPictures?.[level.scene]||({"dolphin": "/arcade/art/33b033427172.webp", "turtle": "/arcade/art/4ace34eab727.webp", "octopus": "/arcade/art/f2159e17eb72.webp", "treasure": "/arcade/art/c9fade35b663.webp", "friends": "/arcade/art/3fb06067396b.webp", "reef": "/arcade/art/6b0592ed54b6.webp"})[level.scene]
}
export function imageFor(level,custom){
 const src=sceneURL(level,custom)
 if(!cache.has(src)){
  const im=new Image()
  im.promise=new Promise((resolve,reject)=>{
   im.onload=()=>resolve(im)
   im.onerror=()=>{cache.delete(src);reject(Error('Gambar tidak termuat. Periksa jaringan lalu muat ulang.'))}
   im.src=src
  })
  cache.set(src,im.promise)
  if(cache.size>8)cache.delete(cache.keys().next().value)
 }
 return cache.get(src)
}
export function geometry(level,seed){
 const {rows,cols}=level,layout=buildLayout(rows,cols,seed),w=W/cols,h=H/rows,paths=[]
 for(let i=0;i<rows*cols;i++){
  const r=Math.floor(i/cols),c=i%cols,path=new Path2D()
  tracePiece(path,layout,r,c,c*w,r*h,(c+1)*w,(r+1)*h)
  path.closePath()
  paths.push({path,x:(c+.5)*w,y:(r+.5)*h})
 }
 return {w,h,cols,rows,paths}
}
function photo(ctx,img){
 const iw=img.naturalWidth,ih=img.naturalHeight,k=Math.max(W/iw,H/ih)
 ctx.drawImage(img,(W-k*iw)/2,(H-k*ih)/2,iw*k,ih*k)
}
function cut(ctx,img,path,border,width){
 ctx.save();ctx.clip(path)
 photo(ctx,img)
 ctx.lineWidth=width;ctx.strokeStyle=border;ctx.stroke(path)
 ctx.restore()
}
export function paintTile(canvas,img,geo,i){
 const {path,x,y}=geo.paths[i],{w,h}=geo,pad=Math.min(w,h)*.255
 const k=Math.min(2,400/Math.max(w,h))
 canvas.width=Math.ceil((w+2*pad)*k);canvas.height=Math.ceil((h+2*pad)*k)
 const ctx=canvas.getContext('2d')
 ctx.setTransform(k,0,0,k,canvas.width/2-x*k,canvas.height/2-y*k)
 cut(ctx,img,path,'#ffffffed',6/k)
}
export function paint(canvas,img,geo,g,opts={}){
 const ctx=canvas.getContext('2d'),{paths,w,h}=geo
 ctx.setTransform(canvas.width/W,0,0,canvas.height/H,0,0)
 ctx.fillStyle='#dbf3fc';ctx.fillRect(0,0,W,H)
 if(opts.full){photo(ctx,img);return}
 if(g.guide){ctx.globalAlpha=.35;photo(ctx,img);ctx.globalAlpha=1}
 ctx.lineJoin='round';ctx.lineWidth=3.8;ctx.strokeStyle='#15598166'
 for(const p of paths)ctx.stroke(p.path)
 for(let i=0;i<paths.length;i++)if(g.pieces[i]===true)cut(ctx,img,paths[i].path,'#fff9',3.6)
 const glow=(i,fill,line,width)=>{
  const path=paths[i].path
  ctx.fillStyle=fill;ctx.fill(path)
  ctx.lineWidth=width;ctx.strokeStyle=line;ctx.stroke(path)
 }
 if(opts.hint!=null)glow(opts.hint,'#ffdb34b0','#f58005',9)
 if(opts.focus!=null)glow(opts.focus,'#44e1ff7a','#0572c9',7)
 if(opts.flash!=null)glow(opts.flash,'#bfffe878','#46fdb6',9)
 for(const i of g.stack){
  if(i===opts.hide)continue
  const p=paths[i],[x,y]=g.pieces[i]
  ctx.save();ctx.translate(x*w-p.x,y*h-p.y)
  ctx.save();ctx.fillStyle='#0c477394'
  if(!opts.lite){ctx.shadowBlur=17;ctx.shadowOffsetY=11;ctx.shadowColor='#042d56ac'}
  ctx.fill(p.path);ctx.restore()
  cut(ctx,img,p.path,'#fff',6)
  ctx.strokeStyle=(opts.selected===i||opts.hint===i)?'#ffd420':'#fff'
  ctx.lineWidth=(opts.selected===i||opts.hint===i)?9:3
  ctx.stroke(p.path);ctx.restore()
 }
}
export function looseAt(canvas,geo,g,x,y){
 const ctx=canvas.getContext('2d')
 for(const i of [...g.stack].reverse()){
  const p=geo.paths[i],[a,b]=g.pieces[i]
  if(ctx.isPointInPath(p.path,((x-a)*geo.w+p.x)*canvas.width/W,((y-b)*geo.h+p.y)*canvas.height/H))return i
 }
 return null
}

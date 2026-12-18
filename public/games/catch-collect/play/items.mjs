// Candy Land vector sprites. Each asset is rendered once, then reused.
const defs=Object.entries({
 pink:['#ffe1ef','#ff589d','#ff2181','#b60755'],blue:['#b9fbff','#37cdfc','#3189ed','#254dc7'],
 honey:['#ffffab','#ffea48','#ffba08','#ee6801'],brown:['#efb071','#a95331','#7b311d','#421426'],
 dough:['#ffec9d','#ffa641','#e36a14','#aa3e27'],dark:['#aaa3d0','#5e5488','#35295d','#201540']
}).map(([id,colors])=>`<linearGradient id="${id}" x1=".28" y1="0" x2=".52" y2="1">${colors.map((c,i)=>`<stop offset="${[0,.28,.71,1][i]}" stop-color="${c}"/>`).join('')}</linearGradient>`).join('')
const star='M50 6 Q55 6 59 15 L68 31 88 34 Q102 36 92 48 L78 62 81 83 Q83 97 70 91 L50 81 30 91 Q17 97 19 83 L22 62 8 48 Q-2 36 12 34 L32 31 41 15 Q45 6 50 6'
const sparkle='<path fill="white" d="M0-10Q2-2 9 0Q2 2 0 10Q-2 2-9 0Q-2-2 0-10"/>'
const shapes=[
 `<g transform="rotate(-24 50 50)" fill="url(#pink)" stroke="#b8095c" stroke-width="2">
 <path d="M26 45 9 30Q2 27 4 41V61Q2 75 10 69L29 54M74 45 91 30Q98 27 96 41V61Q98 75 90 69L71 54"/>
 <circle cx="50" cy="50" r="31"/>
 <path stroke="none" fill="#fff9e4" d="M50 50Q23 38 41 21L55 20Q30 38 50 50Q54 23 73 31L80 43Q62 35 50 50Q76 50 75 68L63 78Q66 59 50 50Q62 77 43 80L30 73Q53 71 50 50Q26 65 20 53L22 40Q33 57 50 50"/>
 <ellipse cx="43" cy="30" rx="14" ry="6" fill="white" opacity=".66" stroke="none"/></g>`,
 `<g transform="rotate(28 50 50)" stroke-width="2.5"><rect x="22" y="7" rx="6" width="56" height="86" fill="url(#brown)" stroke="#572023"/>
 ${[0,1,2,3].map(i=>`<rect x="${26+i%2*25}" y="${10+Math.floor(i/2)*21}" width="23" height="20" fill="url(#brown)" rx="5" stroke="#652823"/>`).join('')}
 <path d="M21 47 34 54 47 45 56 49 67 42 80 44V90Q80 95 74 95H27Q21 95 21 90Z" fill="url(#blue)" stroke="#2453af"/>
 <path fill="white" d="M21 46 35 52 47 44 57 48 68 41 81 43 78 53 56 58 40 59 21 55Z"/><path d="${star}" transform="translate(31 54) scale(.38)" fill="url(#honey)"/></g>`,
 `<circle cx="50" cy="54" r="31" stroke="url(#dough)" stroke-width="27" fill="none"/><circle cx="50" cy="46" r="30" stroke="url(#pink)" stroke-width="26" fill="none"/>
 <path d="M17 42Q24 15 51 14" fill="none" stroke="#ffdee9" stroke-width="5" stroke-linecap="round"/>
 ${Array.from({length:14},(_,i)=>`<path transform="rotate(${i*25.714} 50 46)" d="M47 ${i%2?13:22}l6 ${i%3?-4:6}" stroke="${['#fff79c','#7afaff','#fff','#984bc8'][i%4]}" stroke-width="4.5" stroke-linecap="round"/>`).join('')}`,
 `<path d="${star}" fill="url(#honey)" stroke="#ec8316" stroke-width="3"/><path d="M14 42 34 38 44 24" fill="none" stroke="#fffca7" stroke-width="5" stroke-linecap="round"/>
 <g fill="#692942"><ellipse cx="37" cy="50" rx="4" ry="6"/><ellipse cx="63" cy="50" rx="4" ry="6"/></g><path d="M43 60Q50 70 57 60" fill="none" stroke="#843345" stroke-width="4" stroke-linecap="round"/><g transform="translate(74 40) scale(.75)">${sparkle}</g>`,
 `<g fill="url(#honey)" stroke="#d86021" stroke-width="2"><rect x="38" y="3" width="24" height="15" rx="6"/><rect x="71" y="12" width="18" height="14" rx="4" transform="rotate(35 80 19)"/></g>
 <circle cx="50" cy="54" r="41" fill="url(#blue)" stroke="#204bc9" stroke-width="3"/><circle cx="50" cy="53" r="31" fill="#fffbee"/><path d="M50 33V54L68 61" stroke="#542577" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="50" cy="53" r="5" fill="#ff3686"/>`,
 `<path fill="url(#dark)" stroke="#1e153a" stroke-width="3" d="M39 26 28 10 41 13 52 6 68 10 59 26C88 40 106 88 75 92Q51 97 23 91C-2 84 10 43 39 26Z"/><path d="M36 26H63" stroke="#ff5576" stroke-width="7" stroke-linecap="round"/><path d="M28 52 44 60M72 52 56 60M40 75Q50 65 60 75" stroke="white" stroke-width="6" fill="none" stroke-linecap="round"/>`,
 `<path d="M5 11 13 43Q15 50 25 50H75Q85 50 87 43L95 11Z" fill="url(#blue)" stroke="#2451a7" stroke-width="2"/>
 <path d="M19 22 23 41M30 22 32 41M81 22 77 41M70 22 68 41" stroke="#195fc3" stroke-width="5" stroke-linecap="round" opacity=".62"/>
 <rect x="1.5" y="4" width="97" height="12" rx="6" fill="url(#honey)" stroke="#e27116" stroke-width="2"/><path d="M7 8H91" stroke="#ffffae" stroke-linecap="round" stroke-width="2"/>
 <path d="${star}" transform="translate(32 10) scale(.36)" fill="url(#honey)" stroke="#ee7915" stroke-width="4"/><g transform="translate(42 24) scale(.55)">${sparkle}</g>`
]
const svg=(i,background='')=>`<svg xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="${i===6?'none':'xMidYMid meet'}" viewBox="0 0 100 ${i===6?52:100}"><defs>${defs}</defs>${background}${shapes[i]}</svg>`
export const images=shapes.map((_,i)=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg(i)))
export const appIcon=svg(0,'<rect width="100" height="100" fill="#75e9ed"/>')
export function placeItems(el,list,g,ms,urls,rotate=true){
 const live=new Set()
 for(let n=g.next;n<list.length;n++){
  const d=list[n]
  if(d.at>ms)break
  const p=Math.min(1,(ms-d.at)/(d.hit-d.at)),top=-7+88*(p*.72+.28*p*p)
  let o=el.querySelector('[data-drop="'+n+'"]')
  if(!o){o=new Image();o.src=urls[d.kind];o.alt='';o.draggable=false;o.className='drop';o.dataset.drop=n;o.style.left=d.x*100+'%';el.append(o)}
  live.add(o);o.style.top=top+'%';o.style.transform=`translate(-50%,-50%) rotate(${rotate?Math.sin(n+p*5)*18:0}deg)`
 }
 el.querySelectorAll('.drop').forEach(o=>{if(!live.has(o))o.remove()})
}

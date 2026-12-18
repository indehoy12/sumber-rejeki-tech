// Source rectangles in the two high-resolution texture atlases.
// The CSS viewport keeps every source pixel intact, including antialiasing.
const tiles=[
 [181,185,354],[549,177,383],[908,171,340],[1264,173,344],
 [189,542,375],[540,545,343],[910,546,414],[1268,529,371],
 [187,912,339],[545,910,380],[909,892,350],[1270,898,332],
 [221,220,423],[664,238,492],[1112,244,407],[1556,241,419],
 [227,670,451],[662,671,425],[1110,678,443],[1554,680,421]
]
// Clipping only removes adjoining artwork at the edges of a square.
const limits={
 1:'0 8%,100% 8%,100% 85%,85% 99%,5% 99%,0 80%',
 2:'0 0,100% 0,100% 100%,0 100%,0 57%,4% 51%,0 36%',
 3:'0 0,100% 0,100% 98%,0 98%',
 4:'0 4%,98% 4%,96% 33%,100% 46%,100% 96%,0 96%',
 5:'0 0,100% 0,100% 20%,98% 35%,98% 48%,100% 55%,100% 100%,0 100%,0 76%,6% 57%,0 44%',
 6:'6% 6%,100% 6%,100% 90%,0 90%,0 41%,3% 32%',
 7:'8% 0,95% 0,100% 100%,0 100%,0 70%,10% 57%,10% 48%',
 9:'0 0,100% 0,100% 100%,0 100%,0 72%,4% 54%,0 40%',
 12:'0 0,95% 0,95% 100%,0 100%',
 13:'0 10%,95% 10%,100% 45%,100% 90%,0 90%',
 16:'0 0,100% 0,97% 32%,100% 52%,100% 100%,0 100%',
 17:'0 0,100% 0,100% 100%,0 100%,0 69%,4% 52%,0 33%'
}
export const brandIcon=()=>'<span class="sprite emblem" aria-hidden="true"></span>'
export function sprite(i){
 if(i===20)return `<span class="sprite insignia" aria-hidden="true"><svg viewBox="0 0 100 100"><g fill="currentColor"><ellipse cx="34" cy="25" rx="10" ry="15" transform="rotate(-16 34 25)"/><ellipse cx="65" cy="25" rx="10" ry="15" transform="rotate(16 65 25)"/><ellipse cx="14" cy="45" rx="9" ry="13.5" transform="rotate(-28 14 45)"/><ellipse cx="85" cy="45" rx="9" ry="13.5" transform="rotate(28 85 45)"/><path d="M50 44C36 44 31 57 22 66C12 78 19 94 34 90Q50 84 66 90C81 94 88 78 78 66C69 57 64 44 50 44Z"/></g></svg></span>`
 if(i===21)return brandIcon()
 const [x,y,w]=tiles[i],second=i>=12,width=second?1774:1448,height=second?887:1086
 const posX=100*(x-w/2)/(width-w),posY=100*(y-w/2)/(height-w)
 return `<span aria-hidden="true" class="sprite object ${second?'wildlife':'animals'}" style="${limits[i]?'clip-path:polygon('+limits[i]+');':''}background-position:${posX.toFixed(4)}% ${posY.toFixed(4)}%;background-size:${(width/w*100).toFixed(5)}% auto"></span>`
}
// Custom display typography for the default title. Both faces remain vector
// at every resolution, including large external displays.
const glyph={
 M:[123,'M0 100V0H38L61.5 52 85 0H123V100H94V43L70 94H53L29 43V100Z'],
 E:[87,'M0 0H86V23H30V39H80V60H30V77H87V100H0Z'],
 O:[111,'M55.5 -2C19 -2 0 18 0 50S19 102 55.5 102 111 82 111 50 92 -2 55.5 -2ZM55.5 23C72 23 80 32 80 50S72 77 55.5 77 31 68 31 50 39 23 55.5 23Z'],
 R:[104,'M0 0H59C85 0 100 11 100 34Q100 58 79 65L104 100H68L47 70H30V100H0ZM30 23V47H55Q69 47 69 35T55 23Z'],
 Y:[111,'M0 0H34L55.5 39 77 0H111L70 65V100H40V65Z'],
 A:[118,'M0 100L39 0H79L118 100H85L79 82H38L32 100ZM46 60H71L59 25Z'],
 T:[97,'M0 0H97V25H64V100H33V25H0Z'],
 C:[107,'M106 30L78 40Q72 23 55 23C39 23 31 34 31 50S39 77 55 77Q72 77 78 60L106 70Q94 102 55 102C20 102 0 81 0 50S20 -2 55 -2Q94 -2 106 30Z'],
 H:[104,'M0 0H31V36H73V0H104V100H73V62H31V100H0Z']
}
export function word(text,accent=false){
 const id=accent?'mt':'mm'
 let width=0
 const lettering=[...text].map((k,i)=>{
 const [size,path]=glyph[k],prev=text[i-1]
 if(prev==='A'&&k==='T')width-=20
 if(prev==='T'&&k==='C')width-=3
 const mark=`<path transform="translate(${width},0)" d="${path}"/>`
 width+=size+9
 return mark
 }).join('')
 width-=9
 const face=accent?['#fff27d','#ffdf47','#ffbf28','#ff9913']:['#fff','#fff','#fffdeb','#ffecc9']
 const depth=accent?['#ef8015','#e36a10','#da4e1d']:['#afe8c7','#71c9a3','#47a28f']
 const gradient=(name,colors)=>`<linearGradient id="${id}${name}" x1="0" y1="0" x2="0" y2="100%" gradientUnits="objectBoundingBox">${colors.map((col,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${col}"/>`).join('')}</linearGradient>`
 return `<svg class="word ${accent?'accent':''}" viewBox="-5 -6 ${width+14} 121" aria-hidden="true" fill-rule="evenodd" stroke-linejoin="round">
 <defs><g id="${id}">${lettering}</g>${gradient('f',face)}${gradient('d',depth)}</defs>
 <g fill="#074e47" stroke="#074e47" stroke-width="14"><use href="#${id}" y="10"/><use href="#${id}" y="-1"/></g>
 <g fill="url(#${id}d)" stroke="url(#${id}d)" stroke-width="2.8">
 ${[9,7,5,3,1].map(n=>`<use href="#${id}" x="${n*.15}" y="${n}"/>`).join('')}</g>
 <use href="#${id}" y="-1" fill="${face[0]}" stroke="${face[0]}" stroke-width="3.2"/>
 <use href="#${id}" fill="url(#${id}f)" stroke="url(#${id}f)" stroke-width="2.4"/></svg>`
}
const lines={
 download:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
 gauge:'M3 18a10 10 0 1 1 18 0H3zM12 15l5-6M6 13h1m5-6v1',
 star:'M12 2l3 6.5 7 .8-5 5 1.3 7-6.3-3.4-6.3 3.4 1.3-7-5-5 7-.8z',
 pairs:'M10 5h10v16H10zM6 17H4V2h10',
 heart:'M12 21 3 12C-2 4 7-1 12 6c5-7 14-2 9 6Z',
 combo:'M13 2 3 14h8l-1 8 11-13h-9Z',
 trophy:'M7 4h10v6a5 5 0 0 1-10 0zM7 6H3v2q0 5 5 5M17 6h4v2q0 5-5 5M12 15v5m-4 1h8',
 sound:'M11 4 5 9H2v6h3l6 5z M15 8q4 4 0 8 M18 5q7 7 0 14',mute:'M11 4 5 9H2v6h3l6 5z M16 9l6 6m0-6-6 6',
 full:'M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5', small:'M4 9h5V4m6 0v5h5M4 15h5v5m6 0v-5h5',
 gear:'M10 2h4l.8 3 2 .9 2.6-1.1 2.1 3.5L19 10v4l2.5 1.7-2.1 3.5-2.6-1.1-2 .9-.8 3h-4l-.8-3-2-.9-2.6 1.1-2.1-3.5L5 14v-4L2.5 8.3l2.1-3.5 2.6 1.1 2-.9z M15.2 12a3.2 3.2 0 1 0-6.4 0 3.2 3.2 0 1 0 6.4 0',
 help:'M12 22a10 10 0 1 0 0-20 10 10 0 1 0 0 20 M9 9a3 3 0 1 1 4.6 2.5Q12 12.4 12 14m0 3h.01',
 gift:'M4 10v11h16V10M2 6h20v5H2zM12 6v15M12 6C3 7 5-4 12 6c7-10 9 1 0 0',
 close:'M6 6l12 12M6 18 18 6', pause:'M8 5v14M16 5v14',play:'M6 4v16l14-8z',plus:'M5 12h14M12 5v14',check:'M4 12l5 5L20 6',
 home:'M3 10l9-8 9 8v11h-6v-7H9v7H3z',list:'M8 5h13M8 12h13M8 19h13M3 5h.1M3 12h.1M3 19h.1',
 monitor:'M3 4h18v13H3z M8 21h8m-4-4v4',image:'M3 3h18v18H3z M4 17l6-6 4 4 3-3 4 4M15 8h.2',
 music:'M9 17V5l12-2v12M9 17a3 3 0 1 1-6 0 3 3 0 1 1 6 0M21 15a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 clock:'M12 22a10 10 0 1 0 0-20 10 10 0 1 0 0 20 M12 6v6l4 2'
}
export const icon=k=>`<svg class="icon" viewBox="0 0 24 24" fill="${k==='play'?'currentColor':'none'}" stroke="currentColor" stroke-width="${k==='pause'?3.4:1.9}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${lines[k]}"/></svg>`

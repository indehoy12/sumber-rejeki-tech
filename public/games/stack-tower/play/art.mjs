export function sprite(i){
 return '<span aria-hidden="true" class="sprite '+(i===21?'emblem':'trio')+'"></span>'
}
// Custom display typography for the default title. Both faces remain vector
// at every resolution, including large external displays.
const glyph={
 K:[109,'M0 0H31V39L71 0H108L63 45L109 100H69L39 64L31 72V100H0Z'],
 Q:[116,'M97 87L114 102L87 111L71 100Q64 102 55 102C19 102 0 82 0 50S19 -2 55 -2 111 18 111 50Q111 72 97 87ZM55 23C72 23 80 32 80 50S72 77 55 77 31 68 31 50 39 23 55 23Z'],
 J:[92,'M22 0H90V62Q90 102 44 102Q6 102 0 68L28 60Q30 76 45 76Q60 76 60 59V26H22Z'],
 W:[145,'M0 0H33L46 59L61 0H85L100 59L112 0H145L118 100H86L73 50L58 100H27Z'],
 S:[101,'M97 31Q76 18 44 21Q30 22 32 29Q32 33 52 36C83 40 101 45 100 68Q100 102 47 102Q20 102 2 92L5 66Q37 84 63 78Q78 71 53 66C17 61 0 57 1 31C2 4 30 -2 54 -2Q84 -2 98 6Z'],
 L:[86,'M0 0H32V74H85V100H0Z'],
 I:[33,'M0 0H33V100H0Z'],
 D:[106,'M0 0H50Q106 0 106 50Q106 100 50 100H0ZM31 25V75H48Q74 75 74 50Q74 25 48 25Z'],
 N:[110,'M0 0H32L79 55V0H109V100H77L30 45V100H0Z'],
 G:[112,'M109 16L90 36C70 18 33 17 33 50C33 72 49 84 80 75V64H54V43H109V90C71 112 1 106 1 50Q1 -2 60 -2Q95 -2 109 16Z'],
 P:[100,'M0 0H60Q99 0 99 36Q99 71 60 71H32V100H0ZM32 24V48H54Q68 48 68 36Q68 24 54 24Z'],
 U:[107,'M0 0H32V54Q32 77 53 77Q74 77 74 54V0H106V57Q106 102 53 102Q0 102 0 57Z'],
 Z:[97,'M2 0H95V23L44 76H96V100H0V77L51 24H2Z'],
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
 if(prev==='A'&&k==='W')width-=18
 if(prev==='T'&&k==='C')width-=3
 const mark=`<path transform="translate(${width},0)" d="${path}"/>`
 width+=size+9
 return mark
 }).join('')
 width-=9
 const face=accent?['#fff27d','#ffdf47','#ffbf28','#ff9913']:['#fff','#fff','#f4fcff','#acffff']
 const depth=accent?['#ef8015','#e36a10','#da4e1d']:['#22e6f6','#00a0ce','#0057bb']
 const gradient=(name,colors)=>`<linearGradient id="${id}${name}" x1="0" y1="0" x2="0" y2="100%" gradientUnits="objectBoundingBox">${colors.map((col,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${col}"/>`).join('')}</linearGradient>`
 return `<svg class="word ${accent?'accent':''}" viewBox="-5 -6 ${width+14} 121" aria-hidden="true" fill-rule="evenodd" stroke-linejoin="round">
 <defs><g id="${id}">${lettering}</g>${gradient('f',face)}${gradient('d',depth)}</defs>
 <g fill="#064493" stroke="#064493" stroke-width="14"><use href="#${id}" y="10"/><use href="#${id}" y="-1"/></g>
 <g fill="url(#${id}d)" stroke="url(#${id}d)" stroke-width="2.8">
 ${[9,7,5,3,1].map(n=>`<use href="#${id}" x="${n*.15}" y="${n}"/>`).join('')}</g>
 <use href="#${id}" y="-1" fill="${face[0]}" stroke="${face[0]}" stroke-width="3.2"/>
 <use href="#${id}" fill="url(#${id}f)" stroke="url(#${id}f)" stroke-width="2.4"/></svg>`
}
const lines={
 undo:'M10 7 4 13l6 6M4 13h11a6 6 0 0 0 0-12',
 before:'m15 5-7 7 7 7',after:'m9 5 7 7-7 7',
 layers:'m12 3 10 5-10 5L2 8zM2 12l10 5 10-5M2 16l10 5 10-5',
 hint:'M9 18h6m-5 3h4M8 15c0-3-3-3-3-7a7 7 0 1 1 14 0c0 4-3 4-3 7z',
 grid:'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
 hash:'M9 3 6 21M18 3l-3 18M3 9h18M3 15h18',
 gift:'M4 10v11h16V10M2 6h20v5H2zM12 6v15M12 6C3 7 5-4 12 6c7-10 9 1 0 0',
 eye:'M2 12Q12 -3 22 12Q12 27 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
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
 close:'M6 6l12 12M6 18 18 6', pause:'M8 5v14M16 5v14',play:'M6 4v16l14-8z',plus:'M5 12h14M12 5v14',check:'M4 12l5 5L20 6',
 home:'M3 10l9-8 9 8v11h-6v-7H9v7H3z',list:'M8 5h13M8 12h13M8 19h13M3 5h.1M3 12h.1M3 19h.1',
 monitor:'M3 4h18v13H3z M8 21h8m-4-4v4',image:'M3 3h18v18H3z M4 17l6-6 4 4 3-3 4 4M15 8h.2',
 music:'M9 17V5l12-2v12M9 17a3 3 0 1 1-6 0 3 3 0 1 1 6 0M21 15a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 clock:'M12 22a10 10 0 1 0 0-20 10 10 0 1 0 0 20 M12 6v6l4 2'
}
export const icon=k=>`<svg class="icon" viewBox="0 0 24 24" fill="${k==='play'?'currentColor':'none'}" stroke="currentColor" stroke-width="${k==='pause'?3.4:1.9}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${lines[k]}"/></svg>`

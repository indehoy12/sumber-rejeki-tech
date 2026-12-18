export function sprite(i){
 return '<span aria-hidden="true" class="sprite '+(i===21?'emblem':'trio')+'"></span>'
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

export const warn=true,mins=[300,450,600,750]
export const fields=[['time','Durasi (detik)',10,120],['shots','Jumlah bola',1,18],['goal','Target gol',1,18],['cycle','Waktu kiper bolak-balik (ms)',1600,7000],['reach','Jangkauan kiper (%)',10,38],['points','Nilai gol',10,1000],['bonus','Bonus tepat sasaran',0,1000]]
export const defaults=()=>({levels:['Pemula','Andal','Master'].map((name,i)=>({name,time:[30,35,45][i],shots:[5,6,8][i],goal:[3,4,6][i],cycle:[4400,3400,2700][i],reach:[19,24,29][i],points:100,bonus:50}))})
export const guide='Ketuk bagian gawang yang kosong saat kiper menjauh. Arahkan bola ke lingkaran kuning untuk bonus. Bisa juga tarik bola ke gawang lalu lepas, atau gerakkan bidikan dengan tombol panah dan tekan spasi. Perhatikan posisi kiper saat bola tiba.'
export const note=l=>l.shots+' tendangan · Target '+l.goal+' gol · '+l.time+' detik'
export const flight=580,wait=1420
export function check(l,ok){ok(l.goal<=l.shots&&l.shots*wait<l.time*1000,'Sesuaikan target gol, jumlah bola, dan durasi.')}
export const keeper=(l,ms)=>.5+.305*Math.sin(2*Math.PI*ms/l.cycle)
export const bonusZone=n=>[[.11,.22],[.88,.72],[.85,.22],[.14,.74],[.5,.21],[.75,.66],[.23,.27],[.88,.48]][n%8]
export function start({g},l){g.goals=0;g.summary=note(l)}
export function action({g,c},a,ms){
 if(ms<g.since||g.due!=null)return false
 if(!Number.isFinite(a.x)||!Number.isFinite(a.y)||a.x<-.3||a.x>1.3||a.y<-.6||a.y>2.5)return false
 const {x,y}=a,l=c.levels[g.index],n=g.turn
 const k=keeper(l,ms+flight),wide=x<.024||x>.976||y<.06||y>.951
 const saved=!wide&&Math.abs(x-k)<=l.reach/100*(y<.28?.85:1)
 const goal=!wide&&!saved,[u,v]=bonusZone(n),bonus=goal&&Math.hypot(x-u,(y-v)/2.75)<=.069
 const points=goal?l.points+(bonus?l.bonus:0):0
 if(goal)g.goals++
 g.score+=points
 g.last={at:ms,x,y,k,goal,bonus,saved,points,label:wide?'Melebar':saved?'Ditepis!':bonus?'Gol bonus!':'Gol!'}
 g.details.push(g.last);g.summary=g.goals+' gol dari '+(n+1)+' tendangan'
 g.since=ms+wait
 if(n+1>=l.shots||g.since>=l.time*1000)g.due=g.since
 return true
}
export function complete({g,c}){return g.goals>=c.levels[g.index].goal}

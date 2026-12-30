// Kurze Führung durch die App: hebt den echten Bereich hervor und erklärt ihn
import {ic} from './icons.js';
import {$,$$} from './kern.js';
const K='wanderplaner-tipps';
const S=[
 [null,null,'Willkommen','In sieben kurzen Schritten siehst du, wo was ist. Dauert keine Minute.'],
 ['tour','#dabei','Bist du dabei?','Ein Tipp, dein Name, fertig. Kannst du doch nicht, trägst du dich hier wieder aus, bis zwei Wochen vor dem Termin.'],
 ['tour','#spieler','Die Route','Tipp auf Play, dann läuft der Weg bis zum Gipfel. Oder zieh mit dem Finger über die Linie. Du siehst Uhrzeit, Höhe und ob da Sonne ist.'],
 ['zeitplan','#tafel','Der Plan','Oben wählst du den Tag, darunter steht der Ablauf mit Uhrzeiten. Tipp auf einen Punkt für mehr Infos.'],
 ['packliste','#tafel','Packen','Hak ab, was du schon hast. Die Häkchen siehst nur du. Ein Tipp auf den Preis öffnet den Artikel bei Decathlon.'],
 ['check','#tafel','Der Check','Hier stehen Schnee, Sonne und ob wir hochgehen. Weiter unten findest du Hotel und Bergrettung.'],
 ['tour','header .rechts','Oben rechts','Die Sonne zeigt den Weg im Sommer, die Glocke sagt dir, was wichtig ist. Hinter den drei Punkten findest du diese Anleitung wieder.'],
 ['fahrt','#tafel','Dein Platz','Tipp auf „Ich fahre“ und gib Plätze frei, oder auf „Ich fahre mit“ und wähl ein Auto. Das sehen alle.']];
let i=0,offen=false,vorher=null;
const gesehen=()=>{try{return localStorage.getItem(K)}catch{return 1}};
const merke=()=>{try{localStorage.setItem(K,'1')}catch{}};
const rest=()=>$$('header,#main');
export function starte(ab=0){vorher=document.activeElement;offen=true;document.body.classList.add('fuehrung');rest().forEach(e=>e.inert=true);$('#dock').inert=true;
  if(!$('#tipp')){const d=document.createElement('div');d.id='tipp';d.innerHTML='<div class="licht-kegel"></div><section role="dialog" aria-modal="true" aria-labelledby="tipp-t"></section>';document.body.append(d)}
  $('#tipp').hidden=false;gehe(ab)}
export const ersterBesuch=()=>{if(!gesehen())starte()};
function ende(){offen=false;merke();$('#tipp').hidden=true;document.body.classList.remove('fuehrung');rest().forEach(e=>e.inert=false);$('#dock').inert=false;vorher?.isConnected&&vorher.focus({preventScroll:true})}
function gehe(n){i=n;const[s,,t,x]=S[i],letzter=i===S.length-1;
  $('#tipp section').innerHTML=`<div class="reihe"><h2 id="tipp-t">${t}</h2><button class="rund flach" data-x="zu" aria-label="Anleitung schließen">${ic('zu')}</button></div><p>${x}</p><div class="reihe">${i?`<span class="punkte" role="img" aria-label="Schritt ${i} von ${S.length-1}">${S.slice(1).map((_,k)=>`<i${k===i-1?' class="an"':''}></i>`).join('')}</span>`:'<button class="pille flach" data-x="zu">Überspringen</button>'}<span class="reihe">${i>1?'<button class="pille flach" data-x="vor">Zurück</button>':''}<button class="pille voll" data-x="weiter">${i?letzter?'Los gehts':'Weiter':'Zeig mir'}</button></span></div>`;
  $$('#tipp [data-x]').forEach(b=>b.onclick=()=>b.dataset.x==='zu'?ende():b.dataset.x==='vor'?gehe(i-1):letzter?ende():gehe(i+1));
  if(s&&location.hash.slice(1)!==s)location.hash=s;
  lege();requestAnimationFrame(()=>requestAnimationFrame(lege));setTimeout(lege,120);$('#tipp .voll').focus({preventScroll:true})}
function lege(){if(!offen)return;const q=S[i][1],z=q&&$(q),k=$('.licht-kegel'),c=$('#tipp section'),W=innerWidth,H=innerHeight,m=12;
  const R=z?.getBoundingClientRect(),seit=R&&R.height>H*.5&&R.left>=360,links=W>H&&H<=520?78:0;c.style.width=seit?Math.min(380,R.left-links-26)+'px':'';
  const w=c.offsetWidth,h=c.offsetHeight;let x=(W-w)/2,y=(H-h)/2;
  if(z){const r=R,p=6;k.style.cssText=`left:${r.left-p}px;top:${r.top-p}px;width:${r.width+2*p}px;height:${r.height+2*p}px;border-radius:${(parseFloat(getComputedStyle(z).borderRadius)||24)+p}px`;
    const F=[[r.top-p,'o'],[H-r.bottom-p,'u']].filter(f=>f[0]>=h+m*2).sort((a,b)=>b[0]-a[0])[0];
    if(seit){x=links+(r.left-links-w)/2}else if(F){x=Math.min(Math.max(m,r.left+r.width/2-w/2),W-w-m);y=F[1]==='o'?r.top-p-m-h:r.bottom+p+m}else{y=m}
  }else k.style.cssText='left:50%;top:50%;width:0;height:0';
  c.style.left=Math.max(m,x)+'px';c.style.top=Math.max(m,Math.min(y,H-h-m))+'px'}
addEventListener('resize',lege);
addEventListener('keydown',e=>{if(!offen)return;if(e.key==='Escape')ende();if(e.key==='ArrowRight'&&i<S.length-1)gehe(i+1);if(e.key==='ArrowLeft'&&i>1)gehe(i-1);
  if(e.key==='Tab'){const B=$$('#tipp button'),a=[...B].indexOf(document.activeElement);e.preventDefault();B[(a+(e.shiftKey?-1:1)+B.length)%B.length].focus()}});

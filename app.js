import {GROB,TERMINE,PACK,URLAUB,WANDERN,FRAGEN,GO,LINKS,ACHTUNG,SONNE,SCHNEE} from './daten.js';
import {ic} from './icons.js';
import {mitfahrt,SPEICHER} from './mitfahrt.js';
import {starte as anleitung,ersterBesuch} from './anleitung.js';
import {$,$$,esc,eur,zahl,uhr,dauer,tagD,iso,lang,kurz,id,leer,daten,pruef,sichern,lade,sonne,R,trip,termin,tour,bei,hoehe,inSonne,plan,naechte} from './kern.js';
const WEB=!window.claude; // eigene Adresse: GPS, Offline und Teilen möglich
const SEITEN={tour:['Tour','berg'],zeitplan:['Plan','plan'],fahrt:['Fahrt','auto'],packliste:['Packen','pack'],check:['Check','check']};
const seite=()=>SEITEN[location.hash.slice(1)]?location.hash.slice(1):'tour';
let saison='winter',welt=null,sim={m:null,an:false},offenTag=null,offenPunkt=null,packTab=0,packInfo=null,stand='',live=null;
const el=$('#main'),box=$('#szene');

const start=t=>plan(t)[0].d,ende=t=>plan(t).at(-1).d;
function zeitraum(t,w){const a=start(t),b=ende(t),m=d=>d.toLocaleDateString('de-DE',{day:'numeric',month:w||'long'});return iso(a)===iso(b)?m(a):(a.getMonth()===b.getMonth()?a.getDate()+'.':m(a))+' bis '+m(b)}
const tageBis=t=>Math.ceil((start(t)-tagD(iso(new Date())))/864e5);
const mal=(q,f)=>$$(q).forEach(b=>b.onclick=e=>f(b,e));
const speichern=()=>{sichern();zeige()};
const ring=(a,b)=>`<svg class="ring" viewBox="0 0 54 54" role="img" aria-label="${a} von ${b}"><circle cx="27" cy="27" r="24"/><circle cx="27" cy="27" r="24" stroke-dasharray="${b?a/b*150.8:0} 200"${a?'':' opacity="0"'}/><text x="27" y="32">${a}</text></svg>`;

/* ---------- Rahmen ---------- */
function zeige(){
  const t=trip(),s=!trip().fest&&seite()==='fahrt'?'tour':seite(),alt=$('#tafel')?.scrollTop||0,gleich=el.dataset.s===s+t.id;
  sim.an=false;document.title=t.name;
  $('#tourknopf').innerHTML=ic('berg')+`<span>${s==='tour'?'Touren':esc(t.name)}</span>`+ic('runter');
  $('#glocke').hidden=!t.fest;$('#glocke').innerHTML=ic('glocke');$('#glocke').classList.add('punkt');$('#glocke').dataset.n=ACHTUNG.length;$('#mehr').innerHTML=ic('mehr');$('#jahr').hidden=!t.fest;$('#jahr').innerHTML=ic(saison==='winter'?'sonne':'schlitten');$('#jahr').ariaLabel=saison==='winter'?'Sommer zeigen':'Winter zeigen';
  $('#dock').innerHTML=Object.entries(SEITEN).filter(([k])=>t.fest||k!=='fahrt').map(([k,[n,i]])=>`<a href="#${k}"${k===s?' aria-current="page"':''} aria-label="${!t.fest&&k==='check'?'Notizen':n}">${ic(!t.fest&&k==='check'?'notiz':i)}<span>${!t.fest&&k==='check'?'Notizen':n}</span></a>`).join('');
  document.body.classList.toggle('mit-tafel',s!=='tour');el.dataset.s=s+t.id;
  SEITE[s](t);if(gleich&&$('#tafel'))$('#tafel').scrollTop=alt;
  buehne(t)}
const tafel=h=>{el.innerHTML=`<section id="tafel" class="glas">${h}</section>`};

function platz(){ // freie Fläche für den Berg
  const p=$('#tafel'),W=innerWidth,H=innerHeight,hoch=W<=H,flach=H<=520&&!hoch;
  if(p)return hoch?{l:0,r:0,o:112,u:H*.66}:{l:flach?80:0,r:W-p.getBoundingClientRect().left,o:flach?90:110,u:flach?14:100};
  if(hoch)return{l:0,r:0,o:$('#dabei')?Math.round($('#dabei').getBoundingClientRect().bottom)+(H<=790?52:14):262,u:H<=790?185:275};
  return flach?{l:W*.40,r:0,o:58,u:78}:{l:W*.25,r:W*.13,o:125,u:215}}
let laeuft=null;
async function buehne(t){
  if(!t.fest){box.classList.remove('da');$$('#szene canvas,.lbl,.ich').forEach(x=>x.hidden=true);return}
  $$('#szene canvas').forEach(x=>x.hidden=false);
  if(!welt){laeuft??=(async()=>{
      const P=Object.fromEntries(R.poi.map(p=>[p[0],p.slice(1)]));
      const L=[[P.Herzogstand,'Herzogstand 1.731 m','ziel'],[P.Berggasthaus,'Berggasthaus',''],[P.Parkplatz,'Parkplatz','links','a'],[P.Kesselberg,'Parkplatz','links','b'],[[2700,-1250,801],'Walchensee','see']].map(([p,n,c,route])=>{const e=document.createElement('div');e.className='lbl '+c;e.hidden=true;e.innerHTML=`<span>${n}</span>`;box.append(e);return{p,el:e,route,hoch:0}});
      const{starte}=await import('./scene.js');welt=await starte(box,null,L)})().catch(e=>{console.error(e);laeuft='aus';toast('3D geht hier nicht. Profil und Zeiten funktionieren.')});
    await laeuft;if(!welt)return}
  const u=trip();if(!u.fest)return;box.classList.add('da');
  if(welt.route!==u.route){welt.route=u.route;welt.setRoute({...R[u.route],id:u.route})}
  welt.raum(platz());stelle()}
addEventListener('resize',()=>{const t=trip();if(welt&&t.fest)welt.raum(platz())});

/* ---------- Zeit auf der Route ---------- */
function stelle(){
  const t=trip();if(!t.fest)return;const T=tour(t),r=R[t.route];
  if(sim.m==null||sim.m<T.s[0].a||sim.m>T.ende)sim.m=seite()==='tour'?T.gipfel:T.s[0].a;
  let b=bei(T,sim.m),f=b.f,m=sim.m;if(live){f=live.f;const n=new Date();m=n.getHours()*60+n.getMinutes()}
  const z=hoehe(r,f),su=sonne(T.d,live?Math.max(560,Math.min(960,m)):m),so=inSonne(r,f,su);
  if(welt){welt.set(f,su.az,su.el,sim.an);welt.spur(live?f:sim.m<=T.gipfel?f:1)}
  $('.ich').innerHTML=f>.93?'':`<span>${Math.round(z).toLocaleString('de-DE')} m</span>`;
  const p=$('#profil');if(!p)return;const x=p._x?.(sim.m)??0;$('#zeiger')?.setAttribute('cx',x);$('#zeiger')?.setAttribute('cy',p._y?.(hoehe(r,b.f))??0);$('#cl rect')?.setAttribute('width',x);
  p.setAttribute('aria-valuenow',Math.round(sim.m));p.setAttribute('aria-valuetext',`${uhr(sim.m)} Uhr, ${Math.round(z)} Meter`);
  const j=$('.jetzt');j.innerHTML=live?`<div><b>${Math.max(0,Math.round(r.p.at(-1)[2]-z))} m</b><small>bis oben, ${((1-f)*r.len/1000).toFixed(1).replace('.',',')} km</small></div>`:`<div><b>${uhr(sim.m)}</b><small>${so?ic('sonne')+'Sonne':'Schatten'}</small></div>`;
  if(WEB&&navigator.geolocation)j.insertAdjacentHTML('beforeend',`<button id="gps" class="rund ${live?'voll':'flach'}" aria-label="Mein Standort">${ic('gps')}</button>`),$('#gps').onclick=gps}
function profil(t){
  const T=tour(t),p=$('#profil'),r=R[t.route];
  const male=()=>{const W=p.clientWidth,H=p.clientHeight,x=m=>(m-T.s[0].a)/(T.ende-T.s[0].a)*W,y=z=>H-20-(z-780)/960*(H-30);let d='';
    for(let i=0;i<=140;i++){const m=T.s[0].a+(T.ende-T.s[0].a)*i/140;d+=(i?'L':'M')+x(m).toFixed(1)+' '+y(hoehe(r,bei(T,m).f)).toFixed(1)}
    const n=[[T.s[0].a,'start'],[T.gipfel,W<220?'none':'middle'],[T.ende,'end']].filter(q=>q[1]!=='none').map(([m,a])=>`<text x="${x(m)}" y="${H-1}" text-anchor="${a}" font-size="13" fill="#c3cecd">${uhr(m)}</text>`).join('');
    p.innerHTML=`<svg viewBox="0 0 ${W} ${H}"><defs><linearGradient id="g"><stop stop-color="#8df24f"/><stop offset=".4" stop-color="#f6d04a"/><stop offset=".56" stop-color="#ff6f5e"/><stop offset="1" stop-color="#8df24f"/></linearGradient><clipPath id="cl"><rect y="-10" width="0" height="${H+20}"/></clipPath></defs><g fill="none" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="${d}" stroke="#ffffff45"/><path d="${d}" stroke="url(#g)" clip-path="url(#cl)"/></g>${n}<circle id="zeiger" r="7" fill="#fff"/></svg>`;p._x=x;p._y=y;stelle()};
  const beob=new ResizeObserver(male);beob.observe(p);
  const von=e=>{const b=p.getBoundingClientRect();sim.m=T.s[0].a+Math.max(0,Math.min(1,(e.clientX-b.left)/b.width))*(T.ende-T.s[0].a);stelle()};
  const halt=()=>{sim.an=false;live&&gpsAus();$('#play').innerHTML=ic('play');$('#play').ariaLabel='Route abspielen'};
  p.onpointerdown=e=>{p.setPointerCapture(e.pointerId);halt();von(e);p.onpointermove=von};p.onpointerup=p.onpointercancel=()=>p.onpointermove=null;
  p.onkeydown=e=>{const d={ArrowRight:5,ArrowLeft:-5,PageUp:30,PageDown:-30}[e.key];if(d){e.preventDefault();halt();sim.m=Math.max(T.s[0].a,Math.min(T.ende,sim.m+d));stelle()}};
  let vor=0;const lauf=n=>{if(!sim.an||!p.isConnected)return;requestAnimationFrame(lauf);if(n-vor<32)return;const dt=Math.min(.1,(n-vor)/1000);vor=n;const b=bei(T,sim.m).x;sim.m+=dt*(b.f0===b.f1?28:13);if(sim.m>=T.ende){sim.m=T.ende;halt()}stelle()};
  $('#play').onclick=()=>{if(sim.an)return halt();halt();if(sim.m>=T.ende-1||Math.abs(sim.m-T.gipfel)<1)sim.m=T.s[0].a;sim.an=true;$('#play').innerHTML=ic('pause');$('#play').ariaLabel='Pause';vor=performance.now();requestAnimationFrame(lauf)}}

$('#jahr').onclick=async()=>{if(!welt)return;saison=saison==='winter'?'sommer':'winter';zeige();toast(saison==='winter'?'Winter':'Sommer, so sieht der Weg aus');try{await welt.saison(saison)}catch{toast('Bild lädt nicht. Prüf dein Netz.')}};

/* ---------- Standort ---------- */
function gpsAus(){if(!live)return;navigator.geolocation.clearWatch(live.w);live=null;stelle()}
function gps(){
  if(live)return gpsAus();toast('Standort wird gesucht');let da=false;
  const w=navigator.geolocation.watchPosition(p=>{const t=trip();if(!t.fest)return;const r=R[t.route],k=Math.cos(47.6*Math.PI/180)*111320;let b=1e9,j=0;
    r.ll.forEach((q,i)=>{const d=Math.hypot((q[0]-p.coords.latitude)*111320,(q[1]-p.coords.longitude)*k);if(d<b){b=d;j=i}});
    if(b>600){if(!da)toast(`Du bist ${b>2000?Math.round(b/1000)+' km':Math.round(b)+' m'} von der Route weg`);navigator.geolocation.clearWatch(w);live=null;stelle();return}
    if(!da||b>80)toast(b>80?`${Math.round(b)} m neben dem Weg`:'Du bist auf der Route');da=true;sim.an=false;live={w,f:j/(r.ll.length-1)};stelle()},
    e=>{toast(e.code===1?'Bitte Standort im Browser erlauben':'Kein GPS-Signal. Kurz ins Freie und nochmal tippen.');navigator.geolocation.clearWatch(w);live=null},{enableHighAccuracy:true,maximumAge:5000,timeout:20000})}

/* ---------- Seiten ---------- */
const SEITE={
tour(t){
  const n=tageBis(t),count=n>1?[n,'Tagen']:n===1?['1','Tag']:n===0?['Heute','']:['Vorbei',''];
  if(!t.fest){const g=t.gpx;
    el.innerHTML=`<div id="held"><h1>${esc(t.name)}</h1><p>${esc(t.ort)}${t.ort?', ':''}${zeitraum(t)}</p>${g?`<div class="werte"><div><span>${ic('laenge')}Strecke</span><b>${g.km.toFixed(1).replace('.',',')} km</b></div><div><span>${ic('hoch')}Aufstieg</span><b>${g.up} m</b></div><div><span>${ic('uhr')}Start in</span><b>${count.join(' ').trim()}</b></div></div>`:''}</div>
     <section id="spieler" class="glas" style="grid-template-columns:minmax(0,1fr) auto;padding-left:22px">${g?`<svg id="hp" viewBox="0 0 600 70" preserveAspectRatio="none" style="width:100%;height:70px" role="img" aria-label="Höhenprofil"></svg>`:`<span>Noch keine Route</span>`}<label class="pille voll" style="cursor:pointer">${ic('datei')}GPX laden<input id="gpx" type="file" accept=".gpx" hidden></label></section>`;
    if(g){const z=g.p.map(p=>p[2]),a=Math.min(...z),b=Math.max(...z);$('#hp').innerHTML=`<path fill="none" stroke="#8df24f" stroke-width="3" vector-effect="non-scaling-stroke" d="M${z.map((h,i)=>(i/(z.length-1)*600).toFixed(1)+' '+(64-(h-a)/(b-a||1)*58).toFixed(1)).join('L')}"/>`}
    $('#gpx').onchange=e=>gpx(t,e.target.files[0]);return}
  const T=tour(t),r=R[t.route];
  el.innerHTML=`<div id="held"><h1>Herzogstand</h1><p>${GROB?'Ende Januar, Anfang Februar':zeitraum(t)}</p><div class="umsch glas" role="group" aria-label="Route"><button data-r="a" aria-pressed="${t.route==='a'}">Walchensee</button><button data-r="b" aria-pressed="${t.route==='b'}">Plan B</button></div>${WEB&&SPEICHER?`<div id="dabei">${mf.knopf()}</div>`:''}
    <div class="werte"><div><span>${ic('hoch')}Aufstieg</span><b>${r.up} m</b></div><div><span>${ic('uhr')}Unterwegs</span><b>${dauer(T.ende-t.los).replace(' Std.',' h')}</b></div><div><span>${ic('laenge')}Strecke</span><b>${(r.len*2/1000).toFixed(1).replace('.',',')} km</b></div></div></div>
   <div id="karten"><a class="karte gruen" href="#zeitplan"><span class="oben">${GROB?'Grobes Ziel':'Los geht es in'} ${ic('plan')}</span><b>${GROB&&n>1?'ca. ':''}${count[0]}</b><span>${GROB&&n>1?`Tage, noch nicht fix`:count[1]}</span></a><a class="karte glas" href="#zeitplan"><span class="oben">Gipfel um ${ic('gipfel')}</span><b>${uhr(T.gipfel)}</b><span class="matt">Sonne bis ${uhr(T.u)}</span></a></div>
   <section id="spieler" class="glas"><button id="play" aria-label="Route abspielen">${ic('play')}</button><div id="profil" role="slider" tabindex="0" aria-label="Uhrzeit auf der Tour" aria-valuemin="${T.s[0].a}" aria-valuemax="${T.ende}"></div><div class="jetzt"></div></section>`;
  if(WEB)mf.bindeKnopf();
  profil(t);mal('[data-r]',b=>{t.route=b.dataset.r;gpsAus();speichern()})
},
zeitplan(t){
  const P=plan(t);if(offenTag==null||offenTag>=P.length)offenTag=P.findIndex(d=>d.berg)<0?0:P.findIndex(d=>d.berg);
  const d=P[offenTag],T=t.fest&&tour(t),L=[...d.p,...t.eigene.filter(x=>x.tag===offenTag).map(x=>({m:x.m,i:'stern',b:x.b,id:x.id}))].sort((a,b)=>a.m-b.m);
  const X=m=>(m-420)/(1080-420)*100;
  tafel(`<div class="kopf"><h2>${esc(d.titel)}</h2><div><button class="rund flach" id="neup" aria-label="Punkt hinzufügen">${ic('plus')}</button><button class="rund flach" id="kop" aria-label="Plan für WhatsApp kopieren">${ic('kopie')}</button><button class="rund flach" id="ein" aria-label="Plan einstellen">${ic('regler')}</button></div></div>
   <div class="tabs">${P.map((x,i)=>`<button class="tab" data-t="${i}" aria-pressed="${i===offenTag}">${x.d.toLocaleDateString('de-DE',{weekday:'short'})}<b>${x.d.getDate()}.</b></button>`).join('')}</div>
   ${GROB&&t.fest?'<p class="k matt">Grober Plan. Das Wochenende steht noch nicht fest.</p>':''}
   ${d.berg?`<div class="licht" role="img" aria-label="Unterwegs ${uhr(t.los)} bis ${uhr(T.ende)}, Sonne ${uhr(T.a)} bis ${uhr(T.u)}"><i style="left:${X(t.los)}%;width:${Math.min(100,X(T.ende))-X(t.los)}%"></i><span class="o" style="left:${(X(t.los)+Math.min(100,X(T.ende)))/2}%">${T.puffer>=30?`${Math.round(T.puffer)} Min. Puffer`:'Zu knapp, früher starten'}</span><span style="left:${X(T.a)+3}%">${uhr(T.a)}</span><span style="left:${X(T.u)-3}%">${uhr(T.u)}</span></div>`:''}
   ${L.length?`<ol class="zeit">${L.map((x,i)=>`<li class="${x.top?'top':''}${offenPunkt===i?' an':''}"><button data-p="${i}" aria-expanded="${offenPunkt===i}"><span class="kn">${ic(x.i)}</span><b>${esc(x.b)}</b><time>${uhr(x.m)}</time></button>${offenPunkt===i&&(x.k||x.id)?`<p>${esc(x.k||'')}${x.id?`<button class="pille" style="background:var(--flaeche)" data-weg="${esc(x.id)}">${ic('weg')}Entfernen</button>`:''}</p>`:''}</li>`).join('')}</ol>`:'<p class="matt">Noch leer. Mit dem Plus den ersten Punkt anlegen.</p>'}`);
  mal('[data-t]',b=>{offenTag=+b.dataset.t;offenPunkt=null;zeige();$('#tafel').scrollTop=0});
  mal('[data-p]',b=>{const i=+b.dataset.p;offenPunkt=offenPunkt===i?null:i;if(L[i].sim!=null)sim.m=L[i].sim;zeige();$(`[data-p="${i}"]`)?.focus({preventScroll:true})});
  mal('[data-weg]',b=>{t.eigene=t.eigene.filter(x=>x.id!==b.dataset.weg);offenPunkt=null;speichern()});
  $('#kop').onclick=()=>kopiere(`${t.name}, ${GROB&&t.fest?'grobes Ziel ':''}${zeitraum(t)}\n\n`+P.map((q,i)=>`*${lang(q.d)}*\n`+[...q.p,...t.eigene.filter(x=>x.tag===i)].sort((a,b)=>a.m-b.m).map(x=>`${uhr(x.m)} ${x.b}`).join('\n')).join('\n\n'));
  $('#ein').onclick=()=>einstellen(t);
  $('#neup').onclick=()=>{blatt('Neuer Punkt',`<form class="form"><label>Was<input id="p-b" required maxlength="80"></label><label>Uhrzeit<input id="p-m" type="time" value="12:00" required></label><button class="pille voll">Hinzufügen</button></form>`);$('#dlg form').onsubmit=e=>{e.preventDefault();const[h,m]=$('#p-m').value.split(':');t.eigene.push({id:id(),tag:offenTag,m:+h*60+ +m,b:$('#p-b').value.trim()});$('#dlg').close();speichern()}}
},
kasse(t){
  const k=t.kasse,n=naechte(t),pp=n*k.nacht+n*k.essen+ +k.puffer,da=t.crew.filter(c=>c.status==='dabei'),koepfe=da.reduce((s,c)=>s+1+(+c.plus||0),0),ist=t.crew.reduce((s,c)=>s+(+c.gezahlt||0),0),soll=pp*koepfe,autos=t.crew.filter(c=>c.auto).length,spr=t.fest?1083*k.verbrauch/100*k.sprit/Math.max(1,k.proauto):0;
  const L=t.crew.filter(c=>c.name||c.status!=='offen');
  tafel(`<div class="kopf"><h2>Kasse</h2><div><button class="rund flach" id="einl" aria-label="Einladung kopieren">${ic('teilen')}</button><button class="rund flach" id="erin" aria-label="Zahlungs-Erinnerung kopieren">${ic('glocke')}</button><button class="rund flach" id="kost" aria-label="Kosten einstellen">${ic('regler')}</button></div></div>
   <div class="raster2"><div class="kachel gruen"><span class="oben">Pro Person ${ic('person')}</span><div><b>${eur(pp)}</b><div class="k">Richtwert, ${n} ${n===1?'Nacht':'Nächte'}</div></div></div><div class="kachel"><span class="oben">Eingesammelt ${ic('kasse')}</span><div><b>${eur(ist)}</b><div class="k matt">von ${eur(soll)}</div></div></div>
   <div class="kachel"><span class="oben">Dabei ${ic('leute')}</span><b>${koepfe}</b></div>${t.fest?`<div class="kachel"><span class="oben">Autos ${ic('auto')}</span><div><b>${autos} von ${Math.max(1,Math.ceil(koepfe/Math.max(1,k.proauto)))}</b><div class="k matt">Sprit ca. ${eur(spr)} pro Kopf extra</div></div></div>`:''}</div>
   ${t.fest&&koepfe>9?'<p class="k">Über 9 Personen: nur mit Ferienwohnung.</p>':''}
   <div class="liste">${L.map(c=>{const z=pp*(1+(+c.plus||0));return`<button class="zeile" data-c="${esc(c.id)}"><span class="kreis ${esc(c.status)}">${esc((c.name||'?')[0].toUpperCase())}</span><span><b>${esc(c.name||'Ohne Namen')}${c.plus?` +${+c.plus}`:''}</b><small>${{offen:'Offen',dabei:'Dabei',vielleicht:'Vielleicht',raus:'Raus'}[c.status]||''}${c.auto?', fährt':''}</small></span><span>${c.status==='dabei'?((+c.gezahlt||0)>=z?ic('haken'):eur(c.gezahlt)):''}</span></button>`}).join('')}<button class="zeile" id="dazu"><span class="kreis">${ic('plus')}</span><b>Person hinzufügen</b><i></i></button></div>`);
  mal('[data-c]',b=>person(t,t.crew.find(c=>c.id===b.dataset.c)));
  $('#dazu').onclick=()=>{const f=t.crew.find(c=>!c.name&&c.status==='offen');person(t,f||leer(''),!f)};
  $('#kost').onclick=()=>{const F=[['nacht','Nacht mit Frühstück, €'],['essen','Essen pro Abend, €'],['puffer','Maut, Parken, Puffer, €'],...(t.fest?[['proauto','Leute pro Auto'],['verbrauch','Verbrauch, l/100 km'],['sprit','Spritpreis, €/l']]:[])];
    blatt('Kosten',`<form class="form">${F.map(([q,l])=>`<label class="reihe" style="display:flex">${l}<input data-q="${q}" inputmode="decimal" value="${String(k[q]).replace('.',',')}"></label>`).join('')}<button class="pille voll">Speichern</button></form>`);
    $('#dlg form').onsubmit=e=>{e.preventDefault();$$('[data-q]').forEach(i=>k[i.dataset.q]=Math.max(0,zahl(i.value)));$('#dlg').close();speichern()}};
  $('#einl').onclick=()=>kopiere(`*${t.name}, ${zeitraum(t)}*\n\nWer ist dabei? Rund ${eur(pp)} pro Person für ${n} ${n===1?'Nacht':'Nächte'}, Frühstück und Abendessen. Der genaue Preis kommt mit dem Hotelangebot.${t.fest?' Sprit teilt jedes Auto unter sich.\n\nRund 940 Höhenmeter im Schnee, hoch und runter nur zu Fuß. Pflicht: Schuhspikes, Gamaschen, Regenhose, feste Schuhe.':''}\n\nBitte schreiben: dabei, vielleicht oder raus, ob du jemanden mitbringst und ob du fährst.`);
  $('#erin').onclick=()=>{const o=da.filter(c=>c.name&&(+c.gezahlt||0)<pp*(1+(+c.plus||0)));kopiere(o.length?`Für ${t.name} fehlt noch:\n${o.map(c=>`${c.name}: ${eur(pp*(1+(+c.plus||0))-(+c.gezahlt||0))}`).join('\n')}\n\nDanke euch!`:`${t.name}: Alle haben bezahlt. Danke euch!`)}
},
fahrt(t){
  const an=SPEICHER&&WEB;
  tafel(`<div class="kopf"><h2>Fahrt</h2><div><a class="pille" style="background:var(--flaeche)" href="https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent('Gießen')}&destination=${encodeURIComponent('Landhotel zum Staffelwirt, Bäcker 7, 83676 Jachenau')}" target="_blank" rel="noopener">${ic('route')}5:15 h</a></div></div>
   ${an?mf.html():'<p>Anmelden und Plätze eintragen geht auf der Webseite.</p><a class="pille voll" href="https://nicoklein-nkzsde.github.io/wanderplaner/#fahrt" target="_blank" rel="noopener">Webseite öffnen</a>'}`);
  if(an)mf.binde()
},
packliste(t){
  const B=t.fest?PACK:t.typ==='wandern'?WANDERN:URLAUB,A=[...B,{n:'Eigenes',i:'plus',g:t.mehr.map(x=>[x.id,x.b,'',0,'',1])}];packTab=Math.min(packTab,A.length-1);
  const alle=A.flatMap(g=>g.g),fertig=alle.filter(x=>t.pack[x[0]]).length,g=A[packTab];
  tafel(`<div class="kopf"><h2>Packliste</h2><div style="align-items:center"><button class="rund flach" id="kop" aria-label="Liste für alle kopieren">${ic('kopie')}</button>${ring(fertig,alle.length)}</div></div>
   <div class="tabs">${A.map((x,i)=>`<button class="tab" data-t="${i}" aria-pressed="${i===packTab}">${ic(x.i)}${x.n}</button>`).join('')}</div>
   <div class="liste">${g.g.map(x=>`<div class="pzeile"><button class="zeile${t.pack[x[0]]?' an':''}" data-h="${esc(x[0])}" role="checkbox" aria-checked="${!!t.pack[x[0]]}"><span class="hak">${ic('haken')}</span><b>${esc(x[1])}</b><i></i></button><span class="seite">${x[3]?`<a class="preis" href="${x[4]}" target="_blank" rel="noopener" aria-label="${esc(x[1])} bei Decathlon">${eur(x[3])}</a>`:''}${x[2]?`<button class="rund" style="width:36px;height:44px" data-i="${esc(x[0])}" aria-label="Info zu ${esc(x[1])}" aria-expanded="${packInfo===x[0]}">${ic('info')}</button>`:''}${x[5]?`<button class="rund" data-weg="${esc(x[0])}" aria-label="Entfernen">${ic('weg')}</button>`:''}</span>${packInfo===x[0]?`<p class="mehrtext">${x[2]}</p>`:''}</div>`).join('')}
   ${packTab===A.length-1?`<form class="reihe"><input id="n-x" placeholder="Was fehlt noch?" aria-label="Eigener Eintrag" required maxlength="80" style="text-align:left;width:100%"><button class="rund voll" style="display:grid" aria-label="Hinzufügen">${ic('plus')}</button></form>`:''}</div>
   ${t.fest&&packTab===0?'<p class="k matt">Decathlon-Preise, Ende Dezember 2026. Spikes, Gamaschen und Regenhose zusammen 77,97 €.</p>':''}`);
  mal('[data-t]',b=>{packTab=+b.dataset.t;zeige()});mal('[data-h]',b=>{t.pack[b.dataset.h]=!t.pack[b.dataset.h];speichern()});mal('[data-i]',b=>{packInfo=packInfo===b.dataset.i?null:b.dataset.i;zeige()});mal('[data-weg]',b=>{t.mehr=t.mehr.filter(x=>x.id!==b.dataset.weg);speichern()});
  if($('#tafel form'))$('#tafel form').onsubmit=e=>{e.preventDefault();t.mehr.push({id:id(),b:$('#n-x').value.trim()});speichern();$('#n-x').focus()};
  $('#kop').onclick=()=>kopiere(`*Packliste ${t.name}*\n\n`+A.filter(x=>x.g.length).map(x=>`*${x.n}*\n`+x.g.map(y=>'- '+y[1]+(y[3]?` (ca. ${eur(y[3])})`:'')).join('\n')).join('\n\n'))
},
check(t){
  if(!t.fest){tafel(`<h2>Notizen</h2><textarea id="notiz" rows="12" placeholder="Hotel, Links, Ideen" aria-label="Notizen">${esc(t.notiz)}</textarea><button class="pille" style="background:var(--flaeche)" id="loesch">${ic('weg')}In den Papierkorb</button>`);
    $('#notiz').oninput=e=>{t.notiz=e.target.value;sichern()};$('#loesch').onclick=()=>{const S=daten.S;(S.papierkorb??=[]).push(t);S.trips=S.trips.filter(x=>x!==t);S.cur='herzogstand';sichern();location.hash='tour';zeige();toast(`${t.name} liegt im Papierkorb`)};return}
  const T=tour(t),g=GO.filter(x=>t.go[x[0]]).length,f=FRAGEN.filter((_,i)=>t.fragen[i]).length;
  const st=start(t),tag=tagD(iso(st),-3),b=[...TERMINE].sort((x,y)=>x.start<y.start?-1:1).find(x=>x.start>termin(t).start);
  tafel(`<div class="kopf"><h2>Schnee und Sonne</h2></div>
   <div class="raster2"><a class="kachel gruen" href="${SCHNEE.url}" target="_blank" rel="noopener"><span class="oben">Schnee oben ${ic('schlitten')}</span><div><b>${SCHNEE.cm} cm</b><div class="k">Stand ${SCHNEE.am}, live ansehen</div></div></a><button class="kachel" id="sonn"><span class="oben">Sonne im Februar ${ic('sonne')}</span><div><b>64 %</b><div class="k matt">der Tage, 2016 bis 2026</div></div></button></div>
   <div id="wetter"></div>
   <div class="pzeile"><button class="zeile" data-i="regel" aria-expanded="${packInfo==='regel'}"><span class="kreis" style="background:var(--gelb);color:#2c2405">${ic('plan')}</span><span><b>Entscheidung am ${tag.toLocaleDateString('de-DE',{weekday:'long',day:'numeric',month:'long'})}</b><small>Fahren oder verschieben</small></span>${ic('runter')}</button><i></i>${packInfo==='regel'?`<p class="mehrtext"><b style="color:#fff">Fahren:</b> mindestens 40 cm Schnee oben, 4 Stunden Sonne am Wandertag und Lawinenstufe 1 oder 2.<br><br><b style="color:#fff">Verschieben:</b> ${!b?'wenn eins davon fehlt.':`wenn eins davon fehlt, auf ${b.name}.`} Dafür im Hotel vorher die Stornofrist klären.</p>`:''}</div>
   <div class="kopf"><h2>Gehen wir hoch?</h2>${ring(g,GO.length)}</div>
   <div class="liste">${GO.map(x=>`<div class="pzeile"><button class="zeile${t.go[x[0]]?' an':''}" data-g="${x[0]}" role="checkbox" aria-checked="${!!t.go[x[0]]}"><span class="hak">${ic('haken')}</span><b>${x[1]}</b><i></i></button><span class="seite">${x[2]?`<button class="rund" style="width:36px;height:44px" data-i="${x[0]}" aria-label="Info">${ic('info')}</button>`:''}</span>${packInfo===x[0]?`<p class="mehrtext">${x[2]}</p>`:''}</div>`).join('')}</div>
   <div class="raster3">${LINKS.map(l=>`<a class="link" href="${l[2]}" target="_blank" rel="noopener">${ic(l[0])}${l[1]}</a>`).join('')}</div>
   <div class="kachel gruen" style="gap:16px"><span class="oben">Hotel ${ic('bett')}</span><div><h3 style="font-size:22px">Landhotel zum Staffelwirt</h3><div class="k">08043 918785</div></div><div style="display:flex;gap:8px"><a class="pille voll" href="tel:+498043918785">${ic('tel')}Anrufen</a><button class="pille" style="background:#ffffff26" id="frag">Fragen ${f}/${FRAGEN.length}</button></div></div>
   <a class="zeile" href="tel:112"><span class="kreis" style="background:var(--koralle);color:#2a0d08">${ic('sos')}</span><b>Bergrettung 112</b>${ic('tel')}</a>`);
  mal('[data-g]',b=>{t.go[b.dataset.g]=!t.go[b.dataset.g];speichern()});mal('[data-i]',b=>{packInfo=packInfo===b.dataset.i?null:b.dataset.i;zeige()});
  $('#frag').onclick=()=>{blatt('Fragen ans Hotel',`<div class="liste">${FRAGEN.map((q,i)=>`<button class="zeile${t.fragen[i]?' an':''}" data-f="${i}" role="checkbox" aria-checked="${!!t.fragen[i]}"><span class="hak">${ic('haken')}</span><span>${q}</span><i></i></button>`).join('')}<button class="pille voll" id="fm">${ic('mail')}Als Mail kopieren</button></div>`);
    mal('[data-f]',b=>{const i=b.dataset.f;t.fragen[i]=!t.fragen[i];b.classList.toggle('an',t.fragen[i]);b.ariaChecked=t.fragen[i];sichern()});
    $('#dlg').addEventListener('close',zeige,{once:true});
    $('#fm').onclick=()=>kopiere(`Guten Tag Familie Federmeier,\n\nich war schon einmal bei Ihnen und möchte gerne mit Freunden wiederkommen, vom ${zeitraum(t).replace(' bis ',' bis zum ')} mit etwa ${t.kasse.personen||10} Personen. Dazu habe ich ein paar Fragen:\n\n${FRAGEN.map(q=>'- '+q).join('\n').replace('Habt ihr','Haben Sie').replace('Könnt ihr für uns am Freitag trotzdem kochen','Wäre für unsere Gruppe am Freitag trotzdem ein Abendessen möglich')}\n\nIch freue mich auf Ihre Rückmeldung.\n\nViele Grüße\nNico Klein`)};
  $('#sonn').onclick=()=>blatt('1. bis 14. Februar',`<div class="sonnen">${Object.entries(SONNE).flatMap(([j,v])=>v.map((h,i)=>`<i title="${i+1}.2.${j}: ${String(h).replace('.',',')} h" style="background:color-mix(in srgb,#f6d04a ${Math.round(h/9.4*100)}%,#33474c)"></i>`)).join('')}</div><p class="matt">Jede Reihe ein Jahr, 2016 bis 2026. Gelb heißt viel Sonne. An 98 von 154 Tagen waren es mindestens 5 Stunden, laut Wettermodell ERA5 (Open-Meteo). Keine Garantie für euer Wochenende.</p>`);
  wetter(T.d)
}};

/* ---------- Blätter ---------- */
function blatt(titel,h){const d=$('#dlg');document.body.append($('#toast'));d.innerHTML=`<div class="form"><div class="kopf"><h2>${titel}</h2><button class="rund flach" data-zu aria-label="Schließen">${ic('zu')}</button></div>${h}</div>`;if(!d.open)d.showModal();d.scrollTop=0;mal('[data-zu]',()=>d.close())}
$('#dlg').addEventListener('close',()=>document.body.append($('#toast')));
$('#dlg').onclick=e=>{if(e.target===$('#dlg'))e.target.close()};
const wahl=(n,o,v)=>`<div class="wahl" role="group">${o.map(([w,l])=>`<button type="button" data-${n}="${w}" aria-pressed="${w==v}">${l}</button>`).join('')}</div>`;
function einstellen(t){
  if(!t.fest){blatt('Zeitraum',`<div class="zwei"><label class="feld">Von<input type="date" id="z-a" value="${esc(t.start)}"></label><label class="feld">Bis<input type="date" id="z-b" value="${esc(t.ende)}"></label></div>`);
    $('#z-a').onchange=e=>{if(e.target.value){t.start=e.target.value;if(t.ende<t.start)t.ende=t.start;speichern()}};$('#z-b').onchange=e=>{if(e.target.value){t.ende=e.target.value<t.start?t.start:e.target.value;speichern()}};return}
  const T=tour(t);
  blatt('Plan einstellen',`<div class="liste">${TERMINE.map(x=>`<button class="zeile${x.id===t.termin?' an':''}" data-te="${x.id}" aria-pressed="${x.id===t.termin}"><span class="hak">${ic('haken')}</span><span><b>${x.name}</b><small>${x.tipp}</small></span><i></i></button>`).join('')}</div>
   ${wahl('he',[['offen','Offen'],['nachts','Samstag heim'],['morgen','Sonntag heim']],t.heim)}${wahl('tp',[[1.15,'Gemütlich'],[1,'Normal'],[.87,'Flott']],t.tempo)}
   <label class="feld"><span class="reihe"><span>Start am Parkplatz</span><b id="lo" style="color:#fff;font-size:18px">${uhr(t.los)}</b></span><input type="range" id="los" min="450" max="660" step="15" value="${t.los}"></label><p id="erg" class="matt"></p>`);
  const erg=()=>{const T=tour(t);$('#erg').textContent=`Gipfel ${uhr(T.gipfel)}, zurück ${uhr(T.ende)}, Sonne bis ${uhr(T.u)}.${T.puffer<30?' Das ist zu knapp.':''}`};erg();
  const neu=()=>{sim.m=null;offenPunkt=null;speichern();einstellen(t)};
  mal('[data-te]',b=>{t.termin=b.dataset.te;neu()});mal('[data-he]',b=>{t.heim=b.dataset.he;offenTag=null;neu()});mal('[data-tp]',b=>{t.tempo=+b.dataset.tp;neu()});
  $('#los').oninput=e=>{t.los=+e.target.value;$('#lo').textContent=uhr(t.los);erg()};$('#los').onchange=()=>{sim.m=null;speichern()}}
function person(t,c,neu){
  blatt(neu||!c.name?'Neue Person':esc(c.name),`<form class="form"><label>Name<input id="c-n" value="${esc(c.name)}" required maxlength="40"></label>${wahl('st',[['dabei','Dabei'],['vielleicht','Vielleicht'],['raus','Raus'],['offen','Offen']],c.status)}<div class="zwei"><label class="feld">Bringt mit<input id="c-p" inputmode="numeric" value="${+c.plus||''}" placeholder="0"></label><label class="feld">Gezahlt, €<input id="c-g" inputmode="decimal" value="${c.gezahlt||''}" placeholder="0"></label></div>${wahl('au',[[1,'Fährt Auto'],[0,'Fährt mit']],c.auto?1:0)}<button class="pille voll">Speichern</button>${neu||!c.name?'':`<button type="button" class="pille" id="c-w">${ic('weg')}Entfernen</button>`}</form>`);
  let st=c.status,au=c.auto;const an=(q,b)=>$$(`[data-${q}]`).forEach(x=>x.ariaPressed=x===b);
  mal('[data-st]',b=>{st=b.dataset.st;an('st',b)});mal('[data-au]',b=>{au=b.dataset.au==='1';an('au',b)});
  $('#dlg form').onsubmit=e=>{e.preventDefault();Object.assign(c,{name:$('#c-n').value.trim(),status:st,auto:au,plus:Math.max(0,Math.round(zahl($('#c-p').value))),gezahlt:Math.max(0,zahl($('#c-g').value))});if(neu)t.crew.push(c);$('#dlg').close();speichern()};
  if($('#c-w'))$('#c-w').onclick=()=>{t.crew=t.crew.filter(x=>x!==c);$('#dlg').close();speichern()}}
$('#glocke').onclick=()=>{blatt('Wichtig',`<div class="liste">${ACHTUNG.map((a,i)=>`<div class="pzeile"><button class="zeile" data-a="${i}" aria-expanded="false"><span class="kreis" style="background:${i<2?'var(--koralle);color:#2a0d08':'var(--flaeche2)'}">${ic(a[0])}</span><b>${a[1]}</b>${ic('runter')}</button><i></i><p class="mehrtext" hidden>${a[2]}</p></div>`).join('')}</div>`);mal('[data-a]',b=>{const p=$('p',b.parentElement);p.hidden=!p.hidden;b.ariaExpanded=!p.hidden})};
$('#tourknopf').onclick=()=>{const S=daten.S;blatt('Touren',`<div class="liste">${S.trips.map(x=>`<button class="zeile${x.id===S.cur?' an':''}" data-u="${esc(x.id)}"><span class="hak">${ic('haken')}</span><span><b>${esc(x.name)}</b><small>${zeitraum(x)}</small></span><i></i></button>`).join('')}<button class="zeile" id="neu"><span class="kreis">${ic('plus')}</span><b>Neue Tour</b><i></i></button></div>`);
  mal('[data-u]',b=>{S.cur=b.dataset.u;offenTag=null;gpsAus();$('#dlg').close();speichern()});$('#neu').onclick=neueTour};
function neueTour(){const h=iso(new Date());let typ='wandern';blatt('Neue Tour',`<form class="form">${wahl('ty',[['wandern','Wanderung'],['urlaub','Urlaub']],typ)}<label>Name<input id="n-n" required maxlength="60"></label><label>Ort<input id="n-o" maxlength="80"></label><div class="zwei"><label class="feld">Von<input type="date" id="n-a" value="${h}" required></label><label class="feld">Bis<input type="date" id="n-b" value="${h}" required></label></div><button class="pille voll">Anlegen</button></form>`);
  mal('[data-ty]',b=>{typ=b.dataset.ty;$$('[data-ty]').forEach(x=>x.ariaPressed=x===b)});
  $('#dlg form').onsubmit=e=>{e.preventDefault();const a=$('#n-a').value,b=$('#n-b').value,t={id:id(),name:$('#n-n').value.trim(),ort:$('#n-o').value.trim(),typ,start:a,ende:b<a?a:b,eigene:[],pack:{},go:{},fragen:{},mehr:[],notiz:'',crew:[{...leer('Nico'),status:'dabei'}],kasse:{personen:1,nacht:50,essen:25,puffer:20,verbrauch:7.5,sprit:1.8,proauto:4}};
    daten.S.trips.push(t);daten.S.cur=t.id;offenTag=null;$('#dlg').close();sichern();if(seite()!=='tour')location.hash='tour';else zeige()}}
$('#mehr').onclick=()=>{const t=trip(),pk=daten.S.papierkorb||[];
  blatt('Mehr',`<div class="liste">${t.fest?`<button class="zeile" id="m-a"><span class="kreis">${ic('info')}</span><span><b>Anleitung</b><small>Wo finde ich was?</small></span><i></i></button>`:''}${WEB&&t.fest?`<button class="zeile" id="m-t"><span class="kreis">${ic('teilen')}</span><span><b>Mit der Gruppe teilen</b><small>Link zu Route und Plan</small></span><i></i></button><a class="zeile" href="geo/herzogstand-${t.route==='a'?'walchensee':'kesselberg'}.gpx" download><span class="kreis">${ic('laden')}</span><span><b>GPX laden</b><small>Für Komoot oder Uhr</small></span><i></i></a>`:''}<button class="zeile" id="m-s"><span class="kreis">${ic('sicher')}</span><span><b>Sicherung</b><small>Daten auf ein anderes Gerät holen</small></span><i></i></button>${pk.length?`<button class="zeile" id="m-p"><span class="kreis">${ic('tausch')}</span><b>${esc(pk.at(-1).name)} zurückholen</b><i></i></button>`:''}</div><p class="k matt">${esc(stand)}</p><p class="k matt">Gelände und Luftbilder: Bayerische Vermessungsverwaltung, www.geodaten.bayern.de (CC BY 4.0), bearbeitet. Wege: © OpenStreetMap-Mitwirkende (ODbL). Schnee ist nur dargestellt.</p>`);
  if($('#m-a'))$('#m-a').onclick=()=>{$('#dlg').close();anleitung(1)};
  if($('#m-t'))$('#m-t').onclick=async()=>{const u=location.origin+location.pathname+`?plan=${[t.termin,3,t.heim[0],t.los,t.tempo,t.route].join('_')}#tour`;if(navigator.share)navigator.share({title:t.name,url:u}).catch(()=>{});else kopiere(u)};
  if($('#m-p'))$('#m-p').onclick=()=>{const x=pk.pop();daten.S.trips.push(x);daten.S.cur=x.id;$('#dlg').close();speichern()};
  $('#m-s').onclick=()=>{blatt('Sicherung',`<div class="form"><p class="matt">Hier kopieren, auf dem anderen Gerät einfügen und laden. Enthält deine Einträge.</p><textarea id="s-t" rows="6" aria-label="Sicherungstext">${esc(JSON.stringify(daten.S))}</textarea><div class="zwei"><button class="pille voll" id="s-k">Kopieren</button><button class="pille" style="background:var(--flaeche);justify-content:center" id="s-l">Laden</button></div></div>`);
    $('#s-k').onclick=()=>{$('#s-t').select();navigator.clipboard?.writeText($('#s-t').value).then(()=>toast('Kopiert'),()=>{})};
    $('#s-l').onclick=()=>{try{const o=pruef(JSON.parse($('#s-t').value));if(!o)throw 0;daten.S=o;$('#dlg').close();speichern();toast('Geladen')}catch{toast('Das ist keine gültige Sicherung')}}}};

/* ---------- Kleinkram ---------- */
async function gpx(t,f){if(!f)return;const x=new DOMParser().parseFromString(await f.text(),'text/xml'),p=[...x.querySelectorAll('trkpt,rtept')].map(n=>[+n.getAttribute('lat'),+n.getAttribute('lon'),+(n.querySelector('ele')?.textContent||0)]).filter(q=>q.every(isFinite));
  if(p.length<2)return toast('In der Datei ist keine Route');let km=0,up=0,dn=0,r=p[0][2];const q=Math.PI/180;
  for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i];km+=12742*Math.asin(Math.sqrt(Math.sin((b[0]-a[0])*q/2)**2+Math.cos(a[0]*q)*Math.cos(b[0]*q)*Math.sin((b[1]-a[1])*q/2)**2));const d=b[2]-r;if(Math.abs(d)>4){d>0?up+=d:dn-=d;r=b[2]}}
  const s=Math.ceil(p.length/500);t.gpx={km,up:Math.round(up),dn:Math.round(dn),p:p.filter((_,i)=>i%s===0||i===p.length-1).map(v=>({a:v})).map(v=>[+v.a[0].toFixed(5),+v.a[1].toFixed(5),Math.round(v.a[2])])};speichern()}
async function wetter(d){const n=Math.round((d-tagD(iso(new Date())))/864e5),w=$('#wetter');if(n>15||n<0||!WEB){w.hidden=true;return}
  try{const q=(await(await fetch(`https://api.open-meteo.com/v1/forecast?latitude=47.6135&longitude=11.3085&elevation=1700&daily=temperature_2m_max,sunshine_duration,snowfall_sum,wind_gusts_10m_max&timezone=Europe%2FBerlin&start_date=${iso(d)}&end_date=${iso(d)}`)).json()).daily;
    w.className='raster2';w.innerHTML=[['sonne','Sonne',(q.sunshine_duration[0]/3600).toFixed(1).replace('.',',')+' h'],['wind','Böen',Math.round(q.wind_gusts_10m_max[0])+' km/h'],['berg','Oben',Math.round(q.temperature_2m_max[0])+' °C'],['schlitten','Neuschnee',Math.round(q.snowfall_sum[0])+' cm']].map(([i,n,v])=>`<div class="kachel"><span class="oben">${n} ${ic(i)}</span><b>${v}</b></div>`).join('')}catch{w.hidden=true}}
let tt;function toast(s){const e=$('#toast'),d=$('#dlg');(d.open?d:document.body).append(e);e.textContent=s;e.classList.add('da');clearTimeout(tt);tt=setTimeout(()=>e.classList.remove('da'),2800)}
async function kopiere(s){try{await navigator.clipboard.writeText(s);toast('Kopiert')}catch{blatt('Kopieren',`<textarea rows="12" readonly>${esc(s)}</textarea>`);$('#dlg textarea').select()}}
addEventListener('hashchange',()=>{offenPunkt=null;packInfo=null;zeige()});

const mf=mitfahrt({zeige:()=>seite()==='tour'?mf.knopfNeu():zeige(),toast,blatt,wahl,sichtbar:()=>['fahrt','tour'].includes(seite())&&trip().fest});

// Plan aus geteiltem Link übernehmen
const g=new URLSearchParams(location.search).get('plan')?.split('_');
if(g?.length===6&&WEB){const t=daten.S.trips.find(x=>x.fest),los=+g[3],tp=+g[4];if(TERMINE.some(x=>x.id===g[0]))t.termin=g[0];t.heim={n:'nachts',m:'morgen'}[g[2]]||'offen';if(los>=450&&los<=660)t.los=los;if([1.15,1,.87].includes(tp))t.tempo=tp;if('ab'.includes(g[5]))t.route=g[5];daten.S.cur=t.id;sichern();history.replaceState(null,'',location.pathname+location.hash)}
zeige();lade(zeige,s=>stand=s);if(trip().fest)ersterBesuch();
if(WEB&&'serviceWorker'in navigator&&location.protocol==='https:'){
  // Neue Fassung: Seite lädt sich selbst neu, aber nie mitten in einer Eingabe
  const sw=navigator.serviceWorker;let alt=!!sw.controller,neu=false;
  const laden=()=>{if(neu&&!$('#dlg').open&&!document.body.classList.contains('fuehrung')&&!/INPUT|TEXTAREA/.test(document.activeElement?.tagName))location.reload()};
  sw.addEventListener('controllerchange',()=>{if(alt)neu=true;alt=true;laden()});setInterval(laden,3000);
  sw.register('sw.js',{updateViaCache:'none'}).then(r=>{const f=()=>{if(!document.hidden)r.update().catch(()=>{})};document.addEventListener('visibilitychange',f);setInterval(f,300000)}).catch(()=>{})}
if(WEB){const l=document.createElement('link');l.rel='manifest';l.href='manifest.webmanifest';document.head.append(l);const a=document.createElement('link');a.rel='apple-touch-icon';a.href='icon.png';document.head.append(a)}

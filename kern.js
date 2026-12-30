// Speicher, Sonnenstand und Zeitrechnung
import {TERMINE} from './daten.js';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const eur=(n,k=0)=>(+n||0).toLocaleString('de-DE',{style:'currency',currency:'EUR',minimumFractionDigits:k,maximumFractionDigits:k});
const zahl=s=>{const n=parseFloat(String(s).replace(',','.'));return isFinite(n)?n:0};
const uhr=m=>{m=Math.round(m);const h=Math.floor(m/60)%24;return h+':'+String(m%60).padStart(2,'0')};
const dauer=m=>Math.floor(m/60)+':'+String(Math.round(m%60)).padStart(2,'0')+' Std.';
const tagD=(s,n=0)=>{const[y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d+n)};
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const lang=d=>d.toLocaleDateString('de-DE',{weekday:'long',day:'numeric',month:'long'});
const kurz=d=>d.toLocaleDateString('de-DE',{day:'numeric',month:'long'});
const id=()=>Math.random().toString(36).slice(2,9);

/* ---------- Speicher ---------- */
const leer=n=>({id:id(),name:n,status:'offen',plus:0,auto:false,gezahlt:0});
const start=()=>({v:1,cur:'herzogstand',trips:[{id:'herzogstand',name:'Herzogstand',ort:'Walchensee',fest:true,termin:'a',tage:3,heim:'nachts',los:525,tempo:1,route:'a',eigene:[],pack:{},go:{},fragen:{},mehr:[],notiz:'',
  crew:[{...leer('Nico'),status:'dabei'},...Array.from({length:9},()=>leer(''))],
  kasse:{personen:10,nacht:45,essen:25,puffer:10,verbrauch:7.5,sprit:1.8,proauto:4}}]});
const PRIV=['crew','kasse'];
let S=start(),db=null,bereit=false,laeuft=false,offen=false,timer,modus='lokal';
const KEY='wanderplaner-v1';
const lokal={lies(){try{return JSON.parse(localStorage.getItem(KEY))}catch{return null}},schreib(){try{localStorage.setItem(KEY,JSON.stringify(S));return true}catch{return false}}};
const pruef=o=>o&&Array.isArray(o.trips)&&o.trips.some(t=>t.fest)?o:null;
let melder=()=>{};const melde=t=>melder(t);
function sichern(){lokal.schreib();if(!bereit)return;clearTimeout(timer);timer=setTimeout(raus,500)}
async function raus(){
  if(!db){melde(lokal.schreib()?'Auf diesem Gerät gespeichert':'Speichern nicht möglich. Bitte Sicherung kopieren.');return}
  if(laeuft){offen=true;return}laeuft=true;melde('Speichert');
  const pub={v:1,cur:S.cur,trips:S.trips.map(t=>Object.fromEntries(Object.entries(t).filter(([k])=>!PRIV.includes(k))))};
  const priv={v:1,trips:Object.fromEntries(S.trips.map(t=>[t.id,{crew:t.crew,kasse:t.kasse}]))};
  try{await db.doc('plan/stand').set(JSON.parse(JSON.stringify(pub)));await db.doc('privat/stand').set(JSON.parse(JSON.stringify(priv)));melde('Gespeichert')}
  catch{melde('Nur auf diesem Gerät gespeichert')}
  laeuft=false;if(offen){offen=false;raus()}}
async function lade(fertig,meld){melder=meld;
  const l=pruef(lokal.lies());if(l)S=l;
  if(!window.claude?.use){bereit=true;melde('Speichert auf diesem Gerät');return}
  melde('Lädt gespeicherten Stand');
  try{db=await Promise.race([window.claude.use('db'),new Promise(r=>setTimeout(()=>r(null),10000))]);
    if(!db)throw 0;
    const p=await db.doc('plan/stand').get();let q=null;try{q=await db.doc('privat/stand').get()}catch{}
    if(!p.exists&&p.metadata?.fromCache)throw 0;
    if(p.exists){const o=structuredClone(p.data()),pr=q?.exists?structuredClone(q.data()):{trips:{}},b=start().trips[0];
      o.trips.forEach(t=>{const e=pr.trips?.[t.id]||{};t.crew=e.crew||b.crew;t.kasse=e.kasse||b.kasse});if(pruef(o))S=o}
    bereit=true;melde('Gespeichert')
  }catch{db=null;bereit=true;melde('Speichert auf diesem Gerät')}
  fertig()}

/* ---------- Sonne ---------- */
function sonne(d,min,la=47.61,lo=11.31){ // min = Minuten MEZ
  const n=(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())-Date.UTC(2000,0,1,12))/864e5+(min-60)/1440,R=Math.PI/180;
  const L=280.46+.9856474*n,g=(357.528+.9856003*n)*R,la0=(L+1.915*Math.sin(g)+.02*Math.sin(2*g))*R,ep=23.439*R;
  const ra=Math.atan2(Math.cos(ep)*Math.sin(la0),Math.cos(la0)),de=Math.asin(Math.sin(ep)*Math.sin(la0));
  const h=((280.46062+360.98564737*n+lo)*R)-ra,f=la*R;
  const el=Math.asin(Math.sin(f)*Math.sin(de)+Math.cos(f)*Math.cos(de)*Math.cos(h));
  let az=Math.atan2(-Math.sin(h),Math.tan(de)*Math.cos(f)-Math.sin(f)*Math.cos(h));if(az<0)az+=2*Math.PI;return{az,el}}
function aufunter(d){let a,u;for(let m=300;m<1260;m++){const e=sonne(d,m).el>-.01454;if(e&&a==null)a=m;if(!e&&a!=null){u=m;break}}return{a,u}}

/* ---------- Herzogstand rechnen ---------- */
const R=await(await fetch('geo/route.json')).json();
const trip=()=>S.trips.find(t=>t.id===S.cur)||S.trips[0];
const termin=t=>TERMINE.find(x=>x.id===t.termin)||TERMINE[0];
const wandertag=t=>tagD(termin(t).start,2);
function tour(t){
  const r=R[t.route],hf=r.hut/r.len,b=t.route==='a'?{h:180,r:120}:{h:165,r:105},p=t.tempo;let m=t.los;const s=[];
  const add=(d,f0,f1,n)=>{s.push({a:m,b:m+d,f0,f1,n});m+=d};
  add(b.h*p,0,hf,'Aufstieg zum Berggasthaus');add(30,hf,hf,'Pause am Berggasthaus');add(45*p,hf,1,'Gipfelanstieg');
  add(40,1,1,'Gipfel');add(30*p,1,hf,'Abstieg zum Berggasthaus');add(15,hf,hf,'Kurze Pause');add(b.r*p,hf,0,'Abstieg ins Tal');
  const d=wandertag(t),l=aufunter(d),umk=l.u-30-b.r*p-15-30*p;
  return{s,d,...l,ende:m,gipfel:s[2].b,umkehr:Math.floor(umk/5)*5,puffer:l.u-m,gehen:s.filter(x=>x.f0!==x.f1).reduce((q,x)=>q+x.b-x.a,0)}}
const bei=(T,m)=>{const x=T.s.find(q=>m<=q.b)||T.s.at(-1),k=Math.max(0,Math.min(1,(m-x.a)/(x.b-x.a)));return{x,f:x.f0+(x.f1-x.f0)*k}};
const hoehe=(r,f)=>{const i=f*(r.p.length-1),a=Math.floor(i),b=Math.min(a+1,r.p.length-1);return r.p[a][2]+(r.p[b][2]-r.p[a][2])*(i-a)};
function inSonne(r,f,su){const i=f*(r.p.length-1);let b=r.hz[0];for(const h of r.hz)if(Math.abs(h[0]-i)<Math.abs(b[0]-i))b=h;
  const a=su.az*180/Math.PI;if(a<90||a>270)return su.el>0;return su.el*180/Math.PI>b[1][Math.round((a-90)/5)]}

function plan(t){
  if(!t.fest){const n=Math.min(31,Math.round((tagD(t.ende)-tagD(t.start))/864e5)+1);return Array.from({length:Math.max(1,n)},(_,i)=>({d:tagD(t.start,i),titel:`Tag ${i+1}`,p:[]}))}
  const T=tour(t),s=termin(t).start,o=[],e=(m,i,b,k='',top)=>({m,i,b,k,top});
  const ruhe=d=>[4,5].includes(d.getDay());
  const abend=d=>ruhe(d)?e(1080,'essen','Abendessen auswärts','Die Hotelküche hat Donnerstag und Freitag Ruhetag. Tisch reservieren oder beim Anruf fragen, ob sie für euch kochen.'):e(1080,'essen','Abendessen im Hotel','Warme Küche bis 19:30 Uhr.');
  const lage=e(1020,'lawine','Lawinenbericht prüfen','Kommt täglich um 17 Uhr. Dann entscheiden: Gipfel, nur Berggasthaus, Plan B oder Talrunde.',1);
  const d0=tagD(s),d1=tagD(s,1);
  if(t.tage==3){
    o.push({d:d0,titel:'Anreise',p:[e(600,'auto','Los in Gießen','530 km, rund 5:15 Std. reine Fahrzeit. Eine Pause auf halber Strecke.'),e(975,'bett','Ankunft im Hotel','Landhotel zum Staffelwirt, Bäcker 7, Jachenau.'),abend(d0),e(1260,'leute','Ausklingen lassen')]});
    o.push({d:d1,titel:'Chillen',p:[e(540,'tasse','Frühstück'),e(645,'see','Runde am Walchensee','Von Niedernach am Ufer Richtung Sachenbach und zurück, so weit alle Lust haben.'),e(870,'schlitten','Rodeln oder Sauna','Naturrodelweg in Wieden, 600 m. Eigene Schlitten mitbringen. Oder die Sauna im Hotel.'),lage,abend(d1),e(1185,'pack','Rucksack packen','Spikes einmal anprobieren.'),e(1320,'schlaf','Schlafen')]})}
  else o.push({d:d1,titel:'Anreise',p:[e(420,'auto','Los in Gießen','530 km, rund 5:15 Std. reine Fahrzeit.'),e(795,'bett','Ankunft im Hotel','Landhotel zum Staffelwirt, Bäcker 7, Jachenau.'),e(870,'see','Runde am Walchensee'),lage,abend(d1),e(1260,'schlaf','Schlafen')]});
  const g=t.route==='a',w=T.s,L=t.los,h=(m,...r)=>({...e(m,...r),sim:m});
  const p=[e(L-105,'tasse','Frühstück','Vorher mit dem Hotel absprechen, dass es so früh geht.'),e(L-65,'auto','Los am Hotel','20 km über die Mautstraße am Walchensee. Im Winter 40 Minuten einplanen.'),
    e(L-20,'park',g?'Parkplatz Am Tanneneck':'Parkplatz P24 Kesselberg','Umziehen, Gamaschen und Spikes griffbereit.'),h(L,'fuss','Aufstieg',g?'Pfad H2 ab Talstation, 803 m.':'Reitweg ab Passhöhe, 856 m.'),
    h(w[0].b,'huette','Berggasthaus, 1.575 m','30 Minuten Pause. Hier entscheiden, ob der Gipfel drin ist.'),h(w[2].b,'gipfel','Gipfel, 1.731 m','40 Minuten Aussicht in der Sonne.'),h(w[3].b,'fuss','Abstieg','Kurze Pause am Berggasthaus, dann runter.'),
    e(T.umkehr,'lawine','Spätestens runter','Wer dann noch am Gipfel ist, kommt im Dunkeln an.',1),h(T.ende,'park','Zurück am Auto',T.puffer>=0?`${Math.round(T.puffer)} Minuten vor Sonnenuntergang. Trockene Sachen anziehen.`:'Nach Sonnenuntergang. Früher starten oder am Berggasthaus umdrehen.'),e(T.ende+50,'essen','Warm essen','Zum Beispiel in Kochel.')];
  if(t.heim==='nachts')p.push(e(T.ende+115,'auto','Heimfahrt','533 km, rund 5:25 Std. plus Pause. Alle zwei Stunden Fahrer wechseln.'),e(T.ende+470,'huette','Zurück in Gießen'));
  else p.push(e(T.ende+115,'bett','Noch eine Nacht im Hotel'));
  o.push({d:T.d,titel:'Wandertag',p,berg:true});
  if(t.heim!=='nachts')o.push({d:tagD(iso(T.d),1),titel:'Heimfahrt',p:[e(540,'tasse','Frühstück'),e(630,'auto','Los am Hotel'),e(990,'huette','Zurück in Gießen')]});
  return o}
const naechte=t=>t.fest?(t.tage-1)+(t.heim==='nachts'?0:1):Math.max(0,plan(t).length-1);


const l0=pruef(lokal.lies());if(l0)S=l0;
const daten={get S(){return S},set S(o){S=o}};
export{$,$$,esc,eur,zahl,uhr,dauer,tagD,iso,lang,kurz,id,leer,daten,pruef,sichern,lade,sonne,R,trip,termin,wandertag,tour,bei,hoehe,inSonne,plan,naechte};

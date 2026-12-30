// Anmelden und Mitfahren: gemeinsame Liste in Nicos Google-Tabelle (server/Code.gs)
import {ic} from './icons.js';
import {$,$$,esc,eur,zahl,id as neueId} from './kern.js';
import {GROB,TERMINE} from './daten.js';
export const SPEICHER='https://script.google.com/macros/s/AKfycbySE6Cb32jaHTmhS_jeTiEQlfeFfLFX0uEYS1Tza5ORyTvwK7fPbI8pWeROwa5o-vetQw/exec';                       // Adresse der Web-App
const KM=1083,K='wanderplaner-ich',WE=[['d','29.1.'],['a','5.2.'],['b','12.2.']];
let ich=null,leute=null,stand='',laedt=false,uhr=0;
try{ich=JSON.parse(localStorage.getItem(K))}catch{}
ich=ich&&ich.id?ich:{id:neueId()+neueId(),schluessel:neueId()+neueId()+neueId(),code:''};
if(ich.leute)leute=ich.leute;
const merke=()=>{try{localStorage.setItem(K,JSON.stringify({...ich,leute}))}catch{}};
const h=location.hash.match(/^#code=([\w-]{3,30})$/);if(h){ich.code=h[1];merke();history.replaceState(null,'',location.pathname+location.search+'#fahrt')}
const zufall=n=>[...crypto.getRandomValues(new Uint8Array(n))].map(x=>(x%36).toString(36)).join('');
if(ich.schluessel.length<24){ich.schluessel=zufall(32);ich.id=zufall(16)}

async function ruf(a,d={}){
  const r=await fetch(SPEICHER,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({a,code:ich.code,id:ich.id,schluessel:ich.schluessel,...d}),signal:AbortSignal.timeout(25000)});
  const o=await r.json();if(o.leute){leute=o.leute;merke()}
  if(!o.ok){if(o.fehler==='code'){leute=null;ich.code='';merke();throw Error('Der Gruppencode stimmt nicht.')}throw Error(o.fehler||'Das hat nicht geklappt.')}
  return o}
const netz=e=>/abort|timeout|fetch|network|JSON|Load failed/i.test(e.message+e.name)?'Keine Verbindung. Versuch es gleich nochmal.':e.message;

// Ab zwei Wochen vor dem Termin zählt fest, wer eingetragen ist. Gilt erst, wenn der Termin steht (GROB=false in daten.js).
const stichtag=new Date(+TERMINE[0].start.slice(0,4),TERMINE[0].start.slice(5,7)-1,TERMINE[0].start.slice(8)-14);
const fest=()=>!GROB&&Date.now()>=stichtag,tagText=stichtag.toLocaleDateString('de-DE',{day:'numeric',month:'long'});
const regel=()=>fest()?'Seit zwei Wochen vor dem Termin zählt fest, wer eingetragen ist.':GROB?`Austragen geht bis zwei Wochen vor dem Termin, aktuell wäre das der ${tagText}. Danach zählst du fest dazu.`:`Austragen geht bis zum ${tagText}. Danach zählst du fest dazu.`;

export function mitfahrt({zeige,toast,blatt,wahl,sichtbar}){
  const laden=async still=>{if(laedt||!SPEICHER||!ich.code)return;laedt=true;try{const v=JSON.stringify(leute);await ruf('liste');stand='';if(v!==JSON.stringify(leute)||!still)zeige()}catch(e){const s=netz(e);if(s!==stand){stand=s;zeige()}}laedt=false};
  const sende=async(a,d,gut)=>{const b=$('#dlg .voll');if(b){b.disabled=true;b.style.opacity=.5}
    try{await ruf(a,d);stand='';$('#dlg').open&&$('#dlg').close();zeige();toast(gut);return true}catch(e){toast(netz(e));if(b){b.disabled=false;b.style.opacity=1}zeige();return false}};
  const mein=()=>leute?.find(p=>p.id===ich.id),drin=f=>leute.filter(p=>p.fahrer===f.id),frei=f=>Math.max(0,f.plaetze-drin(f).length);
  const auto=f=>KM*(+f.verbrauch||7.5)/100*(+f.preis||2),voll=f=>1+Math.max(f.plaetze,drin(f).length);
  const alles=p=>({name:p.name,status:p.status,termine:p.termine,heim:p.heim,rolle:p.rolle,plaetze:p.plaetze,fahrer:p.fahrer,verbrauch:p.verbrauch,preis:p.preis,notiz:p.notiz});

  /* Knopf auf der Startseite */
  function knopf(){
    if(!SPEICHER)return'';const m=leute&&mein(),dabei=m?.status==='dabei',n=leute?.filter(p=>p.status==='dabei').length;
    return`<button class="pille ${dabei?'glas':'voll'}" id="mf-dabei">${dabei?`<span class="hak">${ic('haken')}</span>Du bist dabei`:'Ich bin dabei'}</button>${n?`<a href="#fahrt" class="wer">${n} ${n===1?'ist':'sind'} dabei</a>`:''}`}
  function bindeKnopf(){
    if($('#mf-dabei'))$('#mf-dabei').onclick=()=>{const m=leute&&mein();
      if(!m)return anmelden();if(m.status!=='dabei')return sende('speichern',{...alles(m),status:'dabei'},'Du bist dabei').then(ok=>ok&&anfahrt());
      blatt('Du bist dabei',`<div class="form"><p class="matt">${regel()}</p><button class="pille voll" id="mf-platz">${ic('auto')}Mein Platz im Auto</button>${fest()?'<p>Kannst du doch nicht, schreib Nico bitte direkt.</p>':`<button class="pille flach" id="mf-ab">Doch nicht, austragen</button>`}</div>`);
      $('#mf-platz').onclick=()=>formular();let sicher=false;
      if($('#mf-ab'))$('#mf-ab').onclick=async e=>{const b=e.currentTarget;if(!sicher){b.disabled=true;try{await ruf('liste')}catch(x){b.disabled=false;return toast(netz(x))}b.disabled=false}
        const mit=leute.filter(p=>p.fahrer===ich.id);if(!sicher&&mit.length){sicher=true;b.textContent=mit.length===1?`${mit[0].name} verliert den Platz. Trotzdem?`:`${mit.length} verlieren ihren Platz. Trotzdem?`;return}
        b.disabled=true;sende('speichern',{...alles(m),status:'raus',rolle:'offen',fahrer:''},'Du bist ausgetragen')}};
    if(ich.code&&Date.now()-uhr>8000){uhr=Date.now();laden(true)}}
  const knopfNeu=()=>{const k=$('#dabei');if(k){k.innerHTML=knopf();bindeKnopf()}};
  function anmelden(){
    blatt('Ich bin dabei',`<form class="form"><label>Dein Name<input id="mf-n" required maxlength="30" autocomplete="given-name"></label>${ich.code?'':'<label>Gruppencode aus WhatsApp<input id="mf-c2" required maxlength="30" autocapitalize="none" autocomplete="off"></label>'}<button class="pille voll">Ich bin dabei</button><p class="k matt">${regel()} Alle mit dem Gruppencode sehen deinen Namen. Gespeichert wird in Nicos Google Drive.</p></form>`);
    $('#dlg form').onsubmit=async e=>{e.preventDefault();if($('#mf-c2'))ich.code=$('#mf-c2').value.trim();
      if(!ich.code)return blattCode();
      if(await sende('speichern',{name:$('#mf-n').value.trim(),status:'dabei',termine:'',heim:'egal',rolle:'offen',plaetze:0,fahrer:'',verbrauch:0,preis:0,notiz:''},'Du bist dabei'))anfahrt();else if(!ich.code)blattCode()}}
  const blattCode=()=>{const n=$('#mf-n')?.value||'';anmelden();$('#mf-n').value=n;$('#mf-c2')?.focus()};
  function anfahrt(){
    if(mein()?.rolle!=='offen')return;
    blatt('Wie kommst du hin?',`<div class="form"><button class="pille voll" id="mf-a1">${ic('auto')}Ich fahre</button><button class="pille flach" id="mf-a2">${ic('leute')}Ich fahre mit</button><button class="pille flach" data-zu>Weiß noch nicht</button></div>`);
    $('#mf-a1').onclick=()=>formular('','faehrt');$('#mf-a2').onclick=()=>formular('','mit')}

  function html(){
    if(!SPEICHER)return'';
    if(!ich.code)return`<form class="liste" id="mf-code"><h3>Gruppencode</h3><p class="k matt">Steht in der WhatsApp-Gruppe.</p><div class="reihe"><input id="mf-c" aria-label="Gruppencode" required maxlength="30" autocapitalize="none" autocomplete="off" style="text-align:left;width:100%"><button class="pille voll">Öffnen</button></div></form>`;
    if(!leute)return`<p class="matt">${stand?esc(stand):'Lädt die Liste'}</p>${stand?'<button class="pille" style="background:var(--flaeche)" id="mf-neu">Nochmal laden</button>':''}`;
    const m=mein(),F=leute.filter(p=>p.rolle==='faehrt'&&p.status!=='raus'),S=leute.filter(p=>p.status!=='raus'&&p.rolle!=='faehrt'&&!p.fahrer),da=leute.filter(p=>p.status==='dabei').length,vl=leute.filter(p=>p.status==='vielleicht').length;
    const kr=(p,x='')=>`<span class="kreis" title="${esc(p.name)}" style="background:#fff;color:#1f4534${x}">${esc(p.name.slice(0,1).toUpperCase())}</span>`;
    return`${stand?`<p class="k" style="color:var(--gelb)">${esc(stand)} Du siehst den letzten Stand.</p>`:''}
    ${m?`<button class="zeile" id="mf-ich"><span class="kreis ${esc(m.status)}">${esc(m.name.slice(0,1).toUpperCase())}</span><span><b>${esc(m.name)}, du</b><small>${{dabei:'Dabei',vielleicht:'Vielleicht',raus:'Raus'}[m.status]+(m.status==='raus'?'':m.rolle==='faehrt'?', fährt selbst':m.fahrer?', Platz bei '+esc(leute.find(p=>p.id===m.fahrer)?.name||''):', ohne Platz')}</small></span><span class="k">Ändern</span></button>`
      :`<div class="zwei"><button class="pille voll" id="mf-f">${ic('auto')}Ich fahre</button><button class="pille" style="background:var(--flaeche2)" id="mf-s">${ic('leute')}Ich fahre mit</button></div>`}
    <div class="raster2"><div class="kachel"><span class="oben">Dabei ${ic('leute')}</span><div><b>${da}</b><div class="k matt">${vl?`plus ${vl} vielleicht`:'sicher'}</div></div></div><div class="kachel"><span class="oben">Freie Plätze ${ic('auto')}</span><div><b>${F.reduce((s,f)=>s+frei(f),0)}</b><div class="k matt">${S.length} ${S.length===1?'sucht':'suchen'} noch</div></div></div></div>
    ${F.map(f=>{const d=drin(f),n=frei(f),v=m?.fahrer===f.id;return`<div class="kachel gruen" style="gap:14px"><span class="oben"><b style="font-size:20px;font-weight:500;letter-spacing:0">${esc(f.name)} fährt</b><span>${n?`${n} frei`:'Voll'}</span></span><div style="display:flex;gap:8px;flex-wrap:wrap">${kr(f,';outline:2px solid var(--lime);outline-offset:2px')}${d.map(p=>kr(p)).join('')}${`<span class="kreis" style="background:none;border:2px dashed #ffffff80"></span>`.repeat(n)}</div>${d.length?`<div class="k">Mit ${d.map(p=>esc(p.name)).join(', ')}</div>`:''}${f.notiz?`<div class="k">${esc(f.notiz)}</div>`:''}<div class="reihe"><span>Sprit ca. ${eur(auto(f)/voll(f))} pro Kopf<small class="k" style="display:block">${n?`wenn alle ${voll(f)} Plätze belegt sind`:`zu ${['','','zweit','dritt','viert','fünft','sechst','siebt'][voll(f)]}`}, Auto gesamt ${eur(auto(f))}</small></span>${f.id===ich.id?'':v?`<button class="pille" style="background:#ffffff26" data-raus>Aussteigen</button>`:n&&m?.rolle!=='faehrt'?`<button class="pille voll" data-rein="${esc(f.id)}">Mitfahren</button>`:''}</div></div>`}).join('')||'<p class="matt">Noch fährt niemand. Trag dich als Fahrer ein und gib Plätze frei.</p>'}
    ${S.length?`<div class="liste"><h3>Noch ohne Platz</h3>${S.map(p=>`<div class="zeile"><span class="kreis ${esc(p.status)}">${esc(p.name.slice(0,1).toUpperCase())}</span><span><b>${esc(p.name)}</b><small>${p.status==='dabei'?'Dabei':'Vielleicht'}</small></span><i></i></div>`).join('')}</div>`:''}
    <p class="k matt">${regel()}</p><div class="liste"><h3>Welches Wochenende passt?</h3>${WE.map(([k,n])=>{const z=leute.filter(p=>p.status!=='raus'&&p.termine.split(',').includes(k)),q=leute.filter(p=>p.status!=='raus').length;return`<div class="k"><div class="reihe"><span>${n==='29.1.'?'29. bis 31. Januar':n==='5.2.'?'5. bis 7. Februar':'12. bis 14. Februar'}</span><b>${z.length}</b></div><div style="height:8px;border-radius:4px;background:var(--flaeche2);margin-top:5px"><div style="height:100%;border-radius:4px;background:var(--lime);width:${q?z.length/q*100:0}%"></div></div></div>`}).join('')}</div>
    <p class="k matt">Gerechnet mit ${KM.toLocaleString('de-DE')} km: Gießen zum Hotel 530, zum Parkplatz 23, direkt heim 530. Solange der Fahrer nichts einträgt, nehmen wir 7,5 l auf 100 km und 2,00 € pro Liter an.</p>`}

  function formular(rein,rolleNeu){
    const m=mein()||{name:'',status:'dabei',termine:'',heim:'egal',rolle:'offen',plaetze:3,fahrer:'',verbrauch:0,preis:0,notiz:''},w={...alles(m)};let T=new Set(m.termine.split(',').filter(Boolean));if(rein){w.rolle='mit';w.fahrer=rein}else if(rolleNeu)w.rolle=rolleNeu;
    const autos=()=>leute.filter(p=>p.rolle==='faehrt'&&p.status!=='raus'&&p.id!==ich.id&&(frei(p)||p.id===m.fahrer));
    blatt(m.name?'Dein Eintrag':'Anmelden',`<form class="form"><label>Dein Name<input id="mf-n" value="${esc(m.name)}" required maxlength="30" autocomplete="given-name"></label>
     <div class="form" id="mf-mehr"><div class="feld">Wie fährst du?${wahl('mr',[['faehrt','Ich fahre'],['mit','Ich fahre mit'],['offen','Weiß noch nicht']],w.rolle)}</div><div id="mf-r"></div></div>
     <details id="mf-d"${m.name?' open':''}><summary>Mehr angeben, freiwillig</summary><div class="form">
     ${fest()&&m.status==='dabei'?`<p class="k matt">${regel()} Kannst du doch nicht, schreib Nico direkt.</p>`:`<div class="feld">Kommst du sicher?${wahl('ms',[['dabei','Dabei'],['vielleicht','Vielleicht'],['raus','Raus']],w.status)}</div>`}
     <div class="feld">Welche Wochenenden gehen?<div class="wahl" role="group">${WE.map(([k,n])=>`<button type="button" data-mt="${k}" aria-pressed="${T.has(k)}">${n}</button>`).join('')}</div></div>
     <div class="feld">Wann heim?${wahl('mh',[['samstag','Samstag'],['sonntag','Sonntag'],['egal','Egal']],w.heim)}</div>
     <div class="zwei" id="mf-sprit"><label class="feld">Verbrauch, l/100 km<input id="mf-v" inputmode="decimal" placeholder="7,5" value="${+m.verbrauch?String(m.verbrauch).replace('.',','):''}"></label><label class="feld">Spritpreis, €/l<input id="mf-p" inputmode="decimal" placeholder="2,00" value="${+m.preis?String(m.preis).replace('.',','):''}"></label></div>
     </div></details>
     <button class="pille voll">Speichern</button>${m.name&&!(fest()&&m.status==='dabei')?`<button type="button" class="pille" id="mf-w">${ic('weg')}Mich löschen</button>`:''}<p class="k matt">Alle mit dem Gruppencode sehen deinen Namen und deine Angaben. Gespeichert wird in Nicos Google Drive.</p></form>`);
    const druck=(q,b)=>$$(`[data-${q}]`).forEach(x=>x.ariaPressed=x===b);
    const rolle=()=>{$('#mf-mehr').hidden=w.status==='raus';$('#mf-sprit').hidden=w.rolle!=='faehrt';const r=$('#mf-r');
      if(w.rolle==='faehrt'){r.innerHTML=`<div class="form"><div class="feld">Plätze für andere, ohne dich${wahl('mp',[1,2,3,4,5,6].map(n=>[n,n]),w.plaetze||3)}</div><label class="feld">Hinweis, freiwillig<input id="mf-h" maxlength="60" value="${esc(m.notiz)}" placeholder="Zum Beispiel: hinten eng"></label></div>`;w.plaetze=w.plaetze||3;
        $$('[data-mp]').forEach(b=>b.onclick=()=>{w.plaetze=+b.dataset.mp;druck('mp',b)})}
      else if(w.rolle==='mit'){const A=autos();if(!A.some(f=>f.id===w.fahrer))w.fahrer='';r.innerHTML=A.length?`<div class="liste">${A.map(f=>`<button type="button" class="zeile${f.id===w.fahrer?' an':''}" data-mf="${esc(f.id)}" aria-pressed="${f.id===w.fahrer}"><span class="hak">${ic('haken')}</span><span><b>${esc(f.name)}</b><small>${frei(f)} frei${f.notiz?', '+esc(f.notiz):''}</small></span><i></i></button>`).join('')}</div>`:'<p class="matt">Gerade ist kein Platz frei. Speicher mit „Weiß noch nicht“, dann stehst du unter „Noch ohne Platz“.</p>';
        $$('[data-mf]').forEach(b=>b.onclick=()=>{w.fahrer=b.dataset.mf;$$('[data-mf]').forEach(x=>{x.classList.toggle('an',x===b);x.ariaPressed=x===b})})}
      else r.innerHTML=''};rolle();
    $$('[data-ms]').forEach(b=>b.onclick=()=>{w.status=b.dataset.ms;druck('ms',b);rolle()});$$('[data-mh]').forEach(b=>b.onclick=()=>{w.heim=b.dataset.mh;druck('mh',b)});
    $$('[data-mt]').forEach(b=>b.onclick=()=>{const k=b.dataset.mt;T.has(k)?T.delete(k):T.add(k);b.ariaPressed=T.has(k)});$$('[data-mr]').forEach(b=>b.onclick=()=>{w.rolle=b.dataset.mr;druck('mr',b);rolle()});
    $('#dlg form').onsubmit=e=>{e.preventDefault();w.name=$('#mf-n').value.trim();w.termine=[...T].join(',');if(w.status!=='raus'&&w.rolle==='mit'&&!w.fahrer)return toast('Bitte ein Auto auswählen');
      if(w.rolle==='faehrt'){w.verbrauch=zahl($('#mf-v').value);w.preis=zahl($('#mf-p').value);w.notiz=$('#mf-h').value.trim()}sende('speichern',w,'Gespeichert')};
    if($('#mf-w')){let sicher=false;$('#mf-w').onclick=e=>{if(!sicher){sicher=true;e.currentTarget.innerHTML=ic('weg')+'Wirklich löschen?';return}sende('weg',{},'Du bist ausgetragen')}}}

  function binde(){
    if(!SPEICHER)return;
    if($('#mf-code'))$('#mf-code').onsubmit=async e=>{e.preventDefault();ich.code=$('#mf-c').value.trim();const b=$('#mf-code button');b.disabled=true;b.textContent='Lädt';try{await ruf('liste');stand='';merke();zeige()}catch(x){const s=netz(x);ich.code='';toast(s);b.disabled=false;b.textContent='Öffnen'}};
    if($('#mf-neu'))$('#mf-neu').onclick=()=>laden();
    if($('#mf-f')){$('#mf-f').onclick=()=>formular('','faehrt');$('#mf-s').onclick=()=>formular('','mit')}
    if($('#mf-ich'))$('#mf-ich').onclick=()=>formular();
    $$('[data-rein]').forEach(b=>b.onclick=()=>{const m=mein();if(!m)return formular(b.dataset.rein);b.disabled=true;sende('speichern',{...alles(m),status:m.status==='raus'?'dabei':m.status,rolle:'mit',fahrer:b.dataset.rein},'Du fährst mit')});
    $$('[data-raus]').forEach(b=>b.onclick=()=>{b.disabled=true;sende('speichern',{...alles(mein()),rolle:'offen',fahrer:''},'Du bist ausgestiegen')});
    if(Date.now()-uhr>8000){uhr=Date.now();laden(true)}}
  setInterval(()=>{if(sichtbar()&&!document.hidden&&!$('#dlg').open)laden(true)},25000);
  return{html,binde,knopf,bindeKnopf,knopfNeu}}

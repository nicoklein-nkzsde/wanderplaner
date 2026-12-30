// Offline: einmal geöffnet, danach auch ohne Netz am Berg
const V='wp-8',D=['./','index.html','style.css','app.js','mitfahrt.js','anleitung.js','kern.js','daten.js','icons.js','scene.js','lib/three.module.js','lib/three.core.js','lib/OrbitControls.js','fonts/onest.woff2','geo/rund-winter-m.webp','geo/rund-relief-m.webp','geo/kern-winter-m.webp','geo/kern-relief-m.webp','geo/rund-sommer-m.webp','geo/kern-sommer-m.webp','geo/hoehe.png','geo/route.json','icon.png','manifest.webmanifest'];
addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(D)).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('wp-')&&x!==V).map(x=>caches.delete(x)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
  e.respondWith((async()=>{const c=await caches.open(V);try{const r=await fetch(e.request,{signal:AbortSignal.timeout(4000)});if(r.ok)c.put(e.request,r.clone());return r}catch{return await c.match(e.request,{ignoreSearch:true})||Response.error()}})())});

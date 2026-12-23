// Guarda la app en el dispositivo para que abra al momento y funcione sin conexión.
// La app se sirve de la copia guardada; cuando hay versión nueva, se descarga en segundo plano y la página avisa.
const V='0.1.69',CORE='temario-'+V,IMG='temario-img',EXT='temario-ext';
const LISTA=["./","./index.html","./app.js?v=0.1.69","./datos.js?v=0.1.69","./manifest.webmanifest","./icon-192.png","./icon-512.png","./estatico/fuentes/barlow-latin-400-normal.woff2","./estatico/fuentes/barlow-latin-500-normal.woff2","./estatico/fuentes/barlow-latin-600-normal.woff2","./estatico/fuentes/barlow-latin-700-normal.woff2","./estatico/fuentes/barlow-semi-condensed-latin-500-normal.woff2","./estatico/fuentes/barlow-semi-condensed-latin-600-normal.woff2","./estatico/fuentes/barlow-semi-condensed-latin-700-normal.woff2","./estatico/supabase-2.45.4.js"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CORE).then(c=>c.addAll(LISTA.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('temario')&&![CORE,IMG,EXT].includes(x)).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
const guarda=(caja,req)=>caches.open(caja).then(c=>c.match(req).then(h=>h||fetch(req).then(r=>{if(r.ok||r.type==='opaque')c.put(req,r.clone());return r})));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
  if(u.origin!==location.origin){if(u.host==='cdnjs.cloudflare.com')e.respondWith(guarda(EXT,r));return} // pdf.js; lo demás (tu cuenta) va siempre directo
  if(u.pathname.includes('/pdf/'))return; // los PDF los guarda la propia app
  if(u.pathname.includes('/img/')){e.respondWith(guarda(IMG,r));return}
  if(r.mode==='navigate'){e.respondWith(caches.open(CORE).then(c=>c.match('./index.html')).then(h=>h||fetch(r)));return}
  e.respondWith(caches.open(CORE).then(c=>c.match(r)).then(h=>h||fetch(r)))});

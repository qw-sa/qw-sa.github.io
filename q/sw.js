// عقار Q: تخزين الملفات الثابتة للعمل بسرعة وبدون اتصال جزئياً
const V='aqarq-v1';
const CORE=['./','index.html','app.js','leaflet.js','leaflet.css','q3d.js','three.module.min.js','OrbitControls.js','prices.json','icon-192.png','manifest.webmanifest'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin)return;
  // الشبكة أولاً ثم المخزن، عشان التحديثات توصل مباشرة
  e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open(V).then(x=>x.put(e.request,c));return r}).catch(()=>caches.match(e.request)));
});

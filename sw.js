const C='guru-catur-v14',SF='guru-sf';
const FILES=['./','index.html','manifest.webmanifest','icon.svg','icon-192.png','icon-512.png','icon-maskable-512.png','apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C&&k!==SF).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const u=new URL(e.request.url);
  if(u.origin!==location.origin){
    // berkas mesin Stockfish: simpan sekali, lalu pakai dari cache (jalan offline setelah termuat sekali)
    if(/stockfish/i.test(u.pathname)&&/(jsdelivr|unpkg)/.test(u.host)){
      e.respondWith(caches.open(SF).then(c=>c.match(e.request).then(h=>h||fetch(e.request).then(n=>{if(n&&(n.ok||n.type==='opaque'))c.put(e.request,n.clone());return n}))));
    }
    return;
  }
  // utamakan versi terbaru dari jaringan, cadangan dari cache (agar update langsung terlihat)
  e.respondWith(fetch(e.request).then(n=>{const cp=n.clone();caches.open(C).then(c=>c.put(e.request,cp));return n}).catch(()=>caches.match(e.request)));
});
